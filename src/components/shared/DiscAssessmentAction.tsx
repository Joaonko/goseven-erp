"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { SendDiscDialog } from "@/components/shared/SendDiscDialog"
import type { DiscAssessmentWithRelations } from "@/types"

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function getAssessmentStatusMeta(assessment: DiscAssessmentWithRelations) {
  if (assessment.status === "concluido") {
    return {
      badgeLabel: "DISC Concluído",
      badgeClass: "bg-green-50 text-green-700 border-green-200",
      dateLabel: "Concluído em",
      dateValue: assessment.completed_at ?? assessment.sent_at,
      triggerVariant: "outline" as const,
      triggerClassName: "border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-700",
      triggerLabel: "Reenviar DISC",
    }
  }

  if (assessment.status === "expirado") {
    return {
      badgeLabel: "DISC Expirado",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      dateLabel: "Enviado em",
      dateValue: assessment.sent_at,
      triggerVariant: "outline" as const,
      triggerClassName: "border-[#1B2165]/30 text-[#1B2165] hover:bg-[#1B2165]/5",
      triggerLabel: "Reenviar DISC",
    }
  }

  return {
    badgeLabel: "Aguardando resposta",
    badgeClass: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
    dateLabel: "Enviado em",
    dateValue: assessment.sent_at,
    triggerVariant: "outline" as const,
    triggerClassName: "border-[#1B2165]/30 text-[#1B2165] hover:bg-[#1B2165]/5",
    triggerLabel: "Reenviar DISC",
  }
}

interface DiscAssessmentActionProps {
  candidateId: string
  candidateName: string
  candidateEmail: string | null
  latestAssessment?: DiscAssessmentWithRelations | null
  jobId?: string | null
  jobCandidateId?: string | null
  jobTitle?: string | null
  triggerSize?: "default" | "sm"
  align?: "start" | "end"
  className?: string
}

export function DiscAssessmentAction({
  candidateId,
  candidateName,
  candidateEmail,
  latestAssessment,
  jobId,
  jobCandidateId,
  jobTitle,
  triggerSize = "sm",
  align = "start",
  className,
}: DiscAssessmentActionProps) {
  const meta = latestAssessment ? getAssessmentStatusMeta(latestAssessment) : null

  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "end" ? "items-start sm:items-end" : "items-start",
        className
      )}
    >
      {meta && (
        <div className={cn("flex flex-wrap items-center gap-2", align === "end" && "sm:justify-end")}>
          <Badge variant="outline" className={meta.badgeClass}>
            {meta.badgeLabel}
          </Badge>
          <span className="text-xs text-[#6B7280]">
            {meta.dateLabel} {formatDate(meta.dateValue)}
          </span>
        </div>
      )}

      <SendDiscDialog
        candidateId={candidateId}
        candidateName={candidateName}
        candidateEmail={candidateEmail}
        jobId={jobId}
        jobCandidateId={jobCandidateId}
        jobTitle={jobTitle}
        triggerLabel={meta?.triggerLabel ?? "Enviar DISC"}
        triggerVariant={meta?.triggerVariant ?? "default"}
        triggerSize={triggerSize}
        className={meta?.triggerClassName}
      />
    </div>
  )
}
