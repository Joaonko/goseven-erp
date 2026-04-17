"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight, MessageSquare, ClipboardCheck, FileCheck2 } from "lucide-react"
import type { JobCandidate, Candidate, CandidateStage, DiscAssessmentWithRelations } from "@/types"
import { Badge } from "@/components/ui/badge"
import { CandidateStageSheet } from "./CandidateStageSheet"
import { SendDiscDialog } from "@/components/shared/SendDiscDialog"

const STAGE_CONFIG: {
  value: CandidateStage
  label: string
  badgeClass: string
  dotClass: string
}[] = [
  {
    value: "curriculo",
    label: "Currículo",
    badgeClass: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
    dotClass: "bg-[#6B7280]",
  },
  {
    value: "entrevista",
    label: "Entrevista",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-500",
  },
  {
    value: "teste",
    label: "Teste",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
  },
  {
    value: "parecer",
    label: "Parecer",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    dotClass: "bg-purple-500",
  },
  {
    value: "finalista",
    label: "Finalista",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    dotClass: "bg-orange-500",
  },
  {
    value: "contratado",
    label: "Contratado",
    badgeClass: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20",
    dotClass: "bg-[#16A34A]",
  },
  {
    value: "reprovado",
    label: "Reprovado",
    badgeClass: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
    dotClass: "bg-[#DC2626]",
  },
]

interface DiscPipelineBadgeProps {
  jc: JobCandidate & { candidate: Candidate }
  latestAssessment: DiscAssessmentWithRelations | null
  jobId: string
  jobTitle: string
}

function DiscPipelineBadge({ jc, latestAssessment, jobId, jobTitle }: DiscPipelineBadgeProps) {
  // No assessment yet — show primary "Enviar DISC" button
  if (!latestAssessment) {
    return (
      <SendDiscDialog
        candidateId={jc.candidate_id}
        candidateName={jc.candidate.full_name}
        candidateEmail={jc.candidate.email}
        jobId={jobId}
        jobCandidateId={jc.id}
        jobTitle={jobTitle}
        triggerLabel="Enviar DISC"
        triggerVariant="outline"
        triggerSize="sm"
        className="border-[#1B2165]/30 text-[#1B2165] hover:bg-[#1B2165]/5"
      />
    )
  }

  // Completed — green badge only
  if (latestAssessment.status === "concluido") {
    return (
      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
        DISC ✓
      </Badge>
    )
  }

  // Expired — red badge + Reenviar
  if (latestAssessment.status === "expirado") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
          DISC Expirado
        </Badge>
        <SendDiscDialog
          candidateId={jc.candidate_id}
          candidateName={jc.candidate.full_name}
          candidateEmail={jc.candidate.email}
          jobId={jobId}
          jobCandidateId={jc.id}
          jobTitle={jobTitle}
          triggerLabel="Reenviar"
          triggerVariant="outline"
          triggerSize="sm"
          className="border-[#1B2165]/30 text-[#1B2165] hover:bg-[#1B2165]/5 h-6 text-xs px-2"
        />
      </div>
    )
  }

  // Pending — amber badge + Reenviar
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
        Aguardando DISC
      </Badge>
      <SendDiscDialog
        candidateId={jc.candidate_id}
        candidateName={jc.candidate.full_name}
        candidateEmail={jc.candidate.email}
        jobId={jobId}
        jobCandidateId={jc.id}
        jobTitle={jobTitle}
        triggerLabel="Reenviar"
        triggerVariant="outline"
        triggerSize="sm"
        className="border-[#1B2165]/30 text-[#1B2165] hover:bg-[#1B2165]/5 h-6 text-xs px-2"
      />
    </div>
  )
}

interface NoteIndicatorProps {
  stages: string[]
}

function NoteIndicators({ stages }: NoteIndicatorProps) {
  const items: Array<{ key: string; Icon: typeof MessageSquare; title: string }> = [
    { key: "entrevista", Icon: MessageSquare, title: "Nota de entrevista" },
    { key: "teste", Icon: ClipboardCheck, title: "Nota de teste" },
    { key: "parecer", Icon: FileCheck2, title: "Parecer final" },
  ]

  return (
    <div className="flex items-center gap-1.5">
      {items.map(({ key, Icon, title }) => {
        const hasNote = stages.includes(key)
        return (
          <span
            key={key}
            title={`${title}${hasNote ? "" : " (vazio)"}`}
            className={
              hasNote
                ? "inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1B2165]/10 text-[#1B2165]"
                : "inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E2E4EF]/60 text-[#6B7280]/50"
            }
          >
            <Icon className="h-3 w-3" />
          </span>
        )
      })}
    </div>
  )
}

interface CandidatePipelineProps {
  jobCandidates: (JobCandidate & { candidate: Candidate })[]
  jobId: string
  jobTitle: string
  discAssessments: DiscAssessmentWithRelations[]
  noteStagesByJobCandidate: Record<string, string[]>
}

export function CandidatePipeline({
  jobCandidates,
  jobId,
  jobTitle,
  discAssessments,
  noteStagesByJobCandidate,
}: CandidatePipelineProps) {
  const [collapsedStages, setCollapsedStages] = useState<Set<CandidateStage>>(new Set())

  if (jobCandidates.length === 0) {
    return (
      <p className="text-sm text-[#6B7280] py-2">
        Nenhum candidato no pipeline.
      </p>
    )
  }

  // Group by stage
  const byStage = STAGE_CONFIG.map((sc) => ({
    ...sc,
    candidates: jobCandidates.filter((jc) => jc.stage === sc.value),
  })).filter((group) => group.candidates.length > 0)

  function toggleStage(stage: CandidateStage) {
    setCollapsedStages((prev) => {
      const next = new Set(prev)
      if (next.has(stage)) {
        next.delete(stage)
      } else {
        next.add(stage)
      }
      return next
    })
  }

  return (
    <div className="space-y-4">
      {byStage.map((group) => {
        const isCollapsed = collapsedStages.has(group.value)
        return (
          <div key={group.value}>
            {/* Stage header (collapsible) */}
            <button
              type="button"
              onClick={() => toggleStage(group.value)}
              className="flex w-full items-center gap-2 mb-2 rounded-md px-1 py-1 text-left hover:bg-[#F4F5F9] transition-colors"
              aria-expanded={!isCollapsed}
            >
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5 text-[#6B7280]" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
              )}
              <span className={`h-2 w-2 rounded-full flex-shrink-0 ${group.dotClass}`} />
              <Badge variant="outline" className={`text-xs ${group.badgeClass}`}>
                {group.label}
              </Badge>
              <span className="text-xs text-[#6B7280]">
                {group.candidates.length}
              </span>
            </button>

            {/* Candidates in this stage */}
            {!isCollapsed && (
              <div className="space-y-1.5 pl-4 border-l-2 border-[#E2E4EF] ml-1">
                {group.candidates.map((jc) => {
                  // Batch-filtered: discAssessments is already scoped to this job_id
                  // Further filter by candidate to get their assessments (latest first)
                  const candidateAssessments = discAssessments.filter(
                    (a) => a.candidate_id === jc.candidate_id
                  )
                  const latestAssessment = candidateAssessments[0] ?? null
                  const noteStages = noteStagesByJobCandidate[jc.id] ?? []

                  return (
                    <div
                      key={jc.id}
                      className="flex flex-col gap-2.5 rounded-lg border border-[#E2E4EF] bg-[#FFFFFF] px-3 py-3 transition-all hover:border-[#1B2165]/30 hover:bg-[#F4F5F9]/40 hover:shadow-md sm:flex-row sm:items-center"
                    >
                      <CandidateStageSheet
                        jc={jc}
                        jobId={jobId}
                        jobTitle={jobTitle}
                        discAssessments={candidateAssessments}
                      />
                      <div className="flex flex-wrap items-center gap-2 sm:ml-auto sm:flex-shrink-0">
                        <NoteIndicators stages={noteStages} />
                        <DiscPipelineBadge
                          jc={jc}
                          latestAssessment={latestAssessment}
                          jobId={jobId}
                          jobTitle={jobTitle}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
