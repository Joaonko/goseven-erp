"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { DiscAssessment, DiscAssessmentWithRelations, DiscProfile } from "@/types"

const PROFILE_META: Record<
  DiscProfile,
  {
    label: string
    description: string
    badgeClass: string
    barClass: string
  }
> = {
  D: {
    label: "Dominância",
    description: "Dominância — foco em resultados, direto e decisivo",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    barClass: "bg-red-500",
  },
  I: {
    label: "Influência",
    description: "Influência — comunicativo, entusiasta e persuasivo",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    barClass: "bg-amber-400",
  },
  S: {
    label: "Estabilidade",
    description: "Estabilidade — paciente, leal e colaborativo",
    badgeClass: "bg-green-50 text-green-700 border-green-200",
    barClass: "bg-green-500",
  },
  C: {
    label: "Conformidade",
    description: "Conformidade — analítico, preciso e sistemático",
    badgeClass: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
    barClass: "bg-[#1B2165]",
  },
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function ScoreBar({
  label,
  value,
  profile,
  max,
}: {
  label: string
  value: number
  profile: DiscProfile
  max: number
}) {
  const width = max > 0 ? Math.min((value / max) * 100, 100) : 0

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#1B2165]">{label}</span>
        <span className="text-sm font-semibold text-[#1B2165]">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#E2E4EF]">
        <div
          className={cn("h-full rounded-full", PROFILE_META[profile].barClass)}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  )
}

interface DiscResultCardProps {
  assessment: DiscAssessment | DiscAssessmentWithRelations
  className?: string
}

export function DiscResultCard({ assessment, className }: DiscResultCardProps) {
  if (
    !assessment.dominant_profile ||
    assessment.score_d === null ||
    assessment.score_i === null ||
    assessment.score_s === null ||
    assessment.score_c === null
  ) {
    return null
  }

  const dominantProfile = PROFILE_META[assessment.dominant_profile]
  const maxScore = Math.max(
    assessment.score_d,
    assessment.score_i,
    assessment.score_s,
    assessment.score_c
  )

  return (
    <article className={cn("rounded-2xl border border-[#E2E4EF] bg-[#F4F5F9] p-5", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#1B2165]">
            Resultado DISC
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Concluído em {formatDate(assessment.completed_at ?? assessment.sent_at)}
          </p>
        </div>

        <Badge variant="outline" className={cn("text-sm", dominantProfile.badgeClass)}>
          Perfil dominante: {assessment.dominant_profile}
        </Badge>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ScoreBar label="D" value={assessment.score_d} profile="D" max={maxScore} />
        <ScoreBar label="I" value={assessment.score_i} profile="I" max={maxScore} />
        <ScoreBar label="S" value={assessment.score_s} profile="S" max={maxScore} />
        <ScoreBar label="C" value={assessment.score_c} profile="C" max={maxScore} />
      </div>

      <p className="mt-4 text-sm text-[#6B7280]">
        {dominantProfile.description}
      </p>
    </article>
  )
}
