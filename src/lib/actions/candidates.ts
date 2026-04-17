"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type {
  Candidate,
  CandidateStage,
  CandidateWithStats,
  JobCandidate,
  JobCandidateWithRelations,
  Job,
  Client,
} from "@/types"

function revalidateCandidatePaths(candidateId?: string) {
  revalidatePath("/candidatos")
  if (candidateId) revalidatePath(`/candidatos/${candidateId}`)
}

// — Candidatos —

export async function listCandidatesAction(options?: {
  search?: string
}): Promise<CandidateWithStats[]> {
  const supabase = await createClient()

  const query = supabase
    .from("candidates")
    .select("*, job_candidates(count)")
    .order("created_at", { ascending: false })

  const { data, error } = await query
  if (error) {
    console.error("listCandidatesAction error:", error)
    return []
  }

  const rows = (data ?? []) as (Candidate & { job_candidates: { count: number }[] })[]

  const filtered = options?.search
    ? rows.filter(
        (c) =>
          c.full_name.toLowerCase().includes(options.search!.toLowerCase()) ||
          (c.email?.toLowerCase().includes(options.search!.toLowerCase()) ?? false)
      )
    : rows

  return filtered.map((row) => ({
    ...row,
    job_count: row.job_candidates?.[0]?.count ?? 0,
  }))
}

export async function getCandidateAction(id: string): Promise<
  | (Candidate & { job_history: JobCandidateWithRelations[] })
  | null
> {
  const supabase = await createClient()

  const [{ data: candidate, error: candidateError }, { data: jobCandidates }] =
    await Promise.all([
      supabase.from("candidates").select("*").eq("id", id).single(),
      supabase
        .from("job_candidates")
        .select(
          `*, job:jobs!job_id(id, title, client:clients!client_id(id, name))`
        )
        .eq("candidate_id", id)
        .order("created_at", { ascending: false }),
    ])

  if (candidateError || !candidate) return null

  return {
    ...(candidate as Candidate),
    job_history: (jobCandidates ?? []).map((jc) => ({
      ...(jc as JobCandidate),
      candidate: candidate as Candidate,
      job: jc.job as Pick<Job, "id" | "title"> & { client: Pick<Client, "id" | "name"> },
    })),
  }
}

export async function createCandidateAction(
  data: Omit<Candidate, "id" | "created_by" | "created_at" | "updated_at">
): Promise<{ success: boolean; error?: string; id?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { data: inserted, error } = await supabase
    .from("candidates")
    .insert({ ...data, created_by: user.id })
    .select("id")
    .single()

  if (error) return { success: false, error: error.message }

  revalidateCandidatePaths()
  return { success: true, id: inserted.id }
}

export async function updateCandidateAction(
  id: string,
  data: Partial<Omit<Candidate, "id" | "created_by" | "created_at" | "updated_at">>
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase.from("candidates").update(data).eq("id", id)
  if (error) return { success: false, error: error.message }

  revalidateCandidatePaths(id)
  return { success: true }
}

// — Pipeline (job_candidates) —

export async function addCandidateToJobAction(params: {
  job_id: string
  candidate_id: string
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { error } = await supabase.from("job_candidates").insert({
    job_id: params.job_id,
    candidate_id: params.candidate_id,
    stage: "curriculo",
    created_by: user.id,
  })

  if (error) {
    if (error.code === "23505") return { success: false, error: "Candidato já vinculado a esta vaga." }
    return { success: false, error: error.message }
  }

  revalidatePath(`/vagas/${params.job_id}`)
  revalidateCandidatePaths(params.candidate_id)
  return { success: true }
}

export async function updateJobCandidateAction(
  id: string,
  data: Partial<
    Pick<
      JobCandidate,
      | "stage"
      | "is_approved"
      | "rejection_reason"
      | "interview_notes"
      | "test_result"
      | "final_opinion"
    >
  >,
  jobId: string,
  candidateId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase.from("job_candidates").update(data).eq("id", id)
  if (error) return { success: false, error: error.message }

  revalidatePath(`/vagas/${jobId}`)
  revalidateCandidatePaths(candidateId)
  return { success: true }
}

export async function updateCandidateStageAction(params: {
  id: string
  stage: CandidateStage
  jobId: string
  candidateId: string
}): Promise<{ success: boolean; error?: string }> {
  return updateJobCandidateAction(
    params.id,
    { stage: params.stage },
    params.jobId,
    params.candidateId
  )
}

export async function listJobCandidatesAction(jobId: string): Promise<
  (JobCandidate & { candidate: Candidate })[]
> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("job_candidates")
    .select("*, candidate:candidates(*)")
    .eq("job_id", jobId)
    .order("created_at", { ascending: true })

  if (error) return []

  return (data ?? []).map((row) => ({
    ...(row as JobCandidate),
    candidate: row.candidate as Candidate,
  }))
}
