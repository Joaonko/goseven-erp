import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getJobAction } from "@/lib/actions/jobs"
import { listClientsAction } from "@/lib/actions/clients"
import { listJobCandidatesAction, listCandidatesAction } from "@/lib/actions/candidates"
import { listDiscAssessmentsAction } from "@/lib/actions/disc"
import { listNotesByJobCandidateIdsAction } from "@/lib/actions/notes"
import { JobDetailClient } from "./JobDetailClient"

interface JobDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params

  const [job, supabase] = await Promise.all([
    getJobAction(id),
    createClient(),
  ])

  if (!job) redirect("/vagas")

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [profileResult, allClients, jobCandidates, allCandidates, discAssessments] =
    await Promise.all([
      supabase.from("profiles").select("role").eq("id", user.id).single(),
      listClientsAction(),
      listJobCandidatesAction(id),
      listCandidatesAction(),
      listDiscAssessmentsAction({ job_id: id }),
    ])

  const isMaster = profileResult.data?.role === "master"
  const activeClients = allClients
    .filter((c) => c.status === "ativo")
    .map((c) => ({ id: c.id, name: c.name }))

  // Batch fetch de notas para evitar N+1 na listagem do pipeline
  const jobCandidateIds = jobCandidates.map((jc) => jc.id)
  const allNotes = await listNotesByJobCandidateIdsAction(jobCandidateIds)

  // Agrega por job_candidate_id → set de stages que têm pelo menos 1 nota
  const noteStagesByJobCandidate: Record<string, string[]> = {}
  for (const note of allNotes) {
    const current = noteStagesByJobCandidate[note.job_candidate_id] ?? []
    if (!current.includes(note.stage)) {
      current.push(note.stage)
    }
    noteStagesByJobCandidate[note.job_candidate_id] = current
  }

  return (
    <JobDetailClient
      job={job}
      isMaster={isMaster}
      activeClients={activeClients}
      jobCandidates={jobCandidates}
      allCandidates={allCandidates}
      discAssessments={discAssessments}
      noteStagesByJobCandidate={noteStagesByJobCandidate}
    />
  )
}
