import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getCandidateAction } from "@/lib/actions/candidates"
import { listDiscAssessmentsAction } from "@/lib/actions/disc"
import { listJobsAction } from "@/lib/actions/jobs"
import { CandidateDetailClient } from "./CandidateDetailClient"

interface CandidateDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function CandidateDetailPage({ params }: CandidateDetailPageProps) {
  const { id } = await params

  const [candidate, supabase, discAssessments] = await Promise.all([
    getCandidateAction(id),
    createClient(),
    listDiscAssessmentsAction({ candidate_id: id }),
  ])

  if (!candidate) redirect("/candidatos")

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const allJobs = await listJobsAction()
  return <CandidateDetailClient candidate={candidate} allJobs={allJobs} discAssessments={discAssessments} />
}
