"use server"

import { revalidatePath } from "next/cache"
import { Resend } from "resend"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { calculateDisc } from "@/lib/disc/calculator"
import { DiscInviteEmail } from "@/lib/email/DiscInviteEmail"
import type {
  Candidate,
  DiscAssessment,
  DiscAssessmentWithRelations,
  DiscAnswers,
  DiscStatus,
  Job,
} from "@/types"

type ActionResult = {
  success: boolean
  error?: string
}

type SendDiscParams = {
  candidate_id: string
  job_id?: string | null
  job_candidate_id?: string | null
  candidate_email: string
  candidate_name: string
}

type SubmitDiscParams = {
  token: string
  answers: DiscAnswers
}

type DiscAssessmentRow = DiscAssessment & {
  job: Pick<Job, "id" | "title"> | null
}

type SupabaseErrorLike = {
  code?: string | null
  message?: string | null
}

function isExpired(expiresAt: string) {
  return new Date(expiresAt).getTime() < Date.now()
}

function normalizeStatus(assessment: DiscAssessment): DiscStatus {
  if (assessment.status === "concluido") return "concluido"
  if (isExpired(assessment.expires_at)) return "expirado"
  return assessment.status
}

async function expireIfNeeded(assessment: DiscAssessment) {
  const computedStatus = normalizeStatus(assessment)

  if (computedStatus === "expirado" && assessment.status !== "expirado") {
    const adminClient = createAdminClient()
    await adminClient
      .from("disc_assessments")
      .update({ status: "expirado" })
      .eq("id", assessment.id)
  }

  return {
    ...assessment,
    status: computedStatus,
  }
}

function mapAssessmentRow(row: DiscAssessmentRow): DiscAssessmentWithRelations {
  return {
    ...(row as DiscAssessment),
    status: normalizeStatus(row),
    candidate: null,
    job: row.job as Pick<Job, "id" | "title"> | null,
  }
}

function isMissingDiscAssessmentsTable(error: SupabaseErrorLike | null | undefined) {
  return (
    error?.code === "42P01" ||
    error?.message?.toLowerCase().includes("disc_assessments") === true
  )
}

export async function getDiscAssessmentByTokenAction(
  token: string
): Promise<DiscAssessmentWithRelations | null> {
  try {
    const adminClient = createAdminClient()

    const { data: assessment, error } = await adminClient
      .from("disc_assessments")
      .select("*, job:jobs(id, title)")
      .eq("token", token)
      .maybeSingle()

    if (error) {
      if (!isMissingDiscAssessmentsTable(error)) {
        console.error("getDiscAssessmentByTokenAction error:", error)
      }
      return null
    }

    if (!assessment) {
      return null
    }

    const normalized = await expireIfNeeded(assessment as DiscAssessment)

    const { data: candidate } = await adminClient
      .from("candidates")
      .select("id, full_name, email")
      .eq("id", normalized.candidate_id)
      .maybeSingle()

    return {
      ...normalized,
      job: (assessment as DiscAssessmentRow).job as Pick<Job, "id" | "title"> | null,
      candidate: (candidate ?? null) as Pick<Candidate, "id" | "full_name" | "email"> | null,
    }
  } catch (error) {
    console.error("getDiscAssessmentByTokenAction unexpected error:", error)
    return null
  }
}

export async function sendDiscAction(params: SendDiscParams): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Não autenticado." }
  }

  if (!params.candidate_email.trim()) {
    return { success: false, error: "Informe um e-mail válido para enviar o DISC." }
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL
  const resendKey = process.env.RESEND_API_KEY

  if (!appUrl) {
    return { success: false, error: "NEXT_PUBLIC_APP_URL não configurado." }
  }

  if (!resendKey) {
    return { success: false, error: "RESEND_API_KEY não configurada." }
  }

  const { data: inserted, error: insertError } = await supabase
    .from("disc_assessments")
    .insert({
      candidate_id: params.candidate_id,
      job_id: params.job_id ?? null,
      job_candidate_id: params.job_candidate_id ?? null,
      created_by: user.id,
    })
    .select("id, token")
    .single()

  if (insertError || !inserted) {
    return { success: false, error: insertError?.message ?? "Erro ao criar avaliação DISC." }
  }

  const assessmentUrl = `${appUrl.replace(/\/$/, "")}/disc/${inserted.token}`
  const resend = new Resend(resendKey)

  try {
    const emailResult = await resend.emails.send({
      from: "GoSeven <onboarding@resend.dev>",
      to: [params.candidate_email],
      subject: "Sua avaliação DISC da GoSeven",
      react: DiscInviteEmail({
        candidateName: params.candidate_name,
        assessmentUrl,
      }),
    })

    if (emailResult.error) {
      throw new Error(emailResult.error.message)
    }
  } catch (error) {
    await supabase
      .from("disc_assessments")
      .delete()
      .eq("id", inserted.id)

    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao enviar e-mail DISC.",
    }
  }

  revalidatePath(`/candidatos/${params.candidate_id}`)
  if (params.job_id) {
    revalidatePath(`/vagas/${params.job_id}`)
  }

  return { success: true }
}

export async function submitDiscAction(
  params: SubmitDiscParams
): Promise<ActionResult> {
  const assessment = await getDiscAssessmentByTokenAction(params.token)

  if (!assessment) {
    return { success: false, error: "Avaliação DISC não encontrada." }
  }

  if (assessment.status === "concluido") {
    return { success: false, error: "Esta avaliação já foi concluída." }
  }

  if (assessment.status === "expirado") {
    return { success: false, error: "Esta avaliação expirou." }
  }

  let scores

  try {
    scores = calculateDisc(params.answers)
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Respostas DISC inválidas.",
    }
  }

  const adminClient = createAdminClient()
  const { error } = await adminClient
    .from("disc_assessments")
    .update({
      ...scores,
      answers: params.answers,
      status: "concluido",
      completed_at: new Date().toISOString(),
    })
    .eq("id", assessment.id)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath(`/candidatos/${assessment.candidate_id}`)
  if (assessment.job_id) {
    revalidatePath(`/vagas/${assessment.job_id}`)
  }

  return { success: true }
}

export async function listDiscAssessmentsAction(params: {
  candidate_id?: string
  job_id?: string
}): Promise<DiscAssessmentWithRelations[]> {
  try {
    if (!params.candidate_id && !params.job_id) {
      return []
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return []
    }

    let query = supabase
      .from("disc_assessments")
      .select("*, job:jobs(id, title)")
      .order("sent_at", { ascending: false })

    if (params.candidate_id) {
      query = query.eq("candidate_id", params.candidate_id)
    }

    if (params.job_id) {
      query = query.eq("job_id", params.job_id)
    }

    const { data, error } = await query

    if (error) {
      if (!isMissingDiscAssessmentsTable(error)) {
        console.error("listDiscAssessmentsAction error:", error)
      }
      return []
    }

    return (data ?? []).map((row) => mapAssessmentRow(row as DiscAssessmentRow))
  } catch (error) {
    console.error("listDiscAssessmentsAction unexpected error:", error)
    return []
  }
}
