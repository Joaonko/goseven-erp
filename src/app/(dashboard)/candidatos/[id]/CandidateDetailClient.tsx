"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Mail, Phone, Link2, MapPin, DollarSign, Briefcase } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { CandidateDialog } from "@/components/shared/CandidateDialog"
import { DiscAssessmentAction } from "@/components/shared/DiscAssessmentAction"
import { DiscResultCard } from "@/components/shared/DiscResultCard"
import { AddToJobDialog } from "./AddToJobDialog"
import type {
  Candidate,
  DiscAssessmentWithRelations,
  JobWithClient,
  JobCandidateWithRelations,
} from "@/types"

const STAGE_LABELS: Record<string, string> = {
  curriculo: "Currículo",
  entrevista: "Entrevista",
  teste: "Teste",
  parecer: "Parecer",
  finalista: "Finalista",
  contratado: "Contratado",
  reprovado: "Reprovado",
}

const STAGE_BADGE: Record<string, string> = {
  curriculo: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
  entrevista: "bg-blue-50 text-blue-700 border-blue-200",
  teste: "bg-amber-50 text-amber-700 border-amber-200",
  parecer: "bg-purple-50 text-purple-700 border-purple-200",
  finalista: "bg-orange-50 text-orange-700 border-orange-200",
  contratado: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20",
  reprovado: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
}

type CandidateDetailData = Candidate & {
  job_history: JobCandidateWithRelations[]
}

interface CandidateDetailClientProps {
  candidate: CandidateDetailData
  allJobs: JobWithClient[]
  discAssessments: DiscAssessmentWithRelations[]
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function getAssessmentMeta(assessment: DiscAssessmentWithRelations) {
  if (assessment.status === "concluido") {
    return {
      badgeLabel: "DISC Concluído",
      badgeClass: "bg-green-50 text-green-700 border-green-200",
      dateLabel: "Concluído em",
      dateValue: assessment.completed_at ?? assessment.sent_at,
    }
  }

  if (assessment.status === "expirado") {
    return {
      badgeLabel: "DISC Expirado",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      dateLabel: "Enviado em",
      dateValue: assessment.sent_at,
    }
  }

  return {
    badgeLabel: "Aguardando resposta",
    badgeClass: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
    dateLabel: "Enviado em",
    dateValue: assessment.sent_at,
  }
}

export function CandidateDetailClient({
  candidate,
  allJobs,
  discAssessments,
}: CandidateDetailClientProps) {
  const router = useRouter()
  const linkedJobIds = candidate.job_history.map((jc) => jc.job_id)
  const latestAssessment = discAssessments[0] ?? null

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/candidatos"
          className="inline-flex items-center gap-1.5 text-sm text-[#6B7280] hover:text-[#1B2165] mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para candidatos
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-full bg-[#1B2165]/10 flex items-center justify-center text-xl font-bold text-[#1B2165] flex-shrink-0">
              {candidate.full_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1B2165]">{candidate.full_name}</h1>
              {(candidate.role_current || candidate.company_current) && (
                <p className="text-sm text-[#6B7280] mt-0.5">
                  {[candidate.role_current, candidate.company_current].filter(Boolean).join(" · ")}
                </p>
              )}
              {candidate.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {candidate.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-xs bg-[#1B2165]/10 text-[#1B2165]"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <DiscAssessmentAction
              candidateId={candidate.id}
              candidateName={candidate.full_name}
              candidateEmail={candidate.email}
              latestAssessment={latestAssessment}
              jobId={latestAssessment?.job_id}
              jobCandidateId={latestAssessment?.job_candidate_id}
              jobTitle={latestAssessment?.job?.title ?? null}
              triggerSize="default"
              align="end"
            />
            <CandidateDialog
              candidate={candidate}
              onSuccess={() => router.refresh()}
            />
          </div>
        </div>

        <div className="grid gap-6">
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <h2 className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest mb-4">
              Informações
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {candidate.email && (
                <div className="flex items-center gap-2 text-sm text-[#1B2165]">
                  <Mail className="h-4 w-4 text-[#6B7280] flex-shrink-0" />
                  <a href={`mailto:${candidate.email}`} className="hover:underline truncate">
                    {candidate.email}
                  </a>
                </div>
              )}
              {candidate.phone && (
                <div className="flex items-center gap-2 text-sm text-[#1B2165]">
                  <Phone className="h-4 w-4 text-[#6B7280] flex-shrink-0" />
                  <span>{candidate.phone}</span>
                </div>
              )}
              {candidate.linkedin_url && (
                <div className="flex items-center gap-2 text-sm text-[#1B2165]">
                  <Link2 className="h-4 w-4 text-[#6B7280] flex-shrink-0" />
                  <a
                    href={
                      candidate.linkedin_url.startsWith("http")
                        ? candidate.linkedin_url
                        : `https://${candidate.linkedin_url}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline truncate text-[#1B2165]"
                  >
                    LinkedIn
                  </a>
                </div>
              )}
              {candidate.location && (
                <div className="flex items-center gap-2 text-sm text-[#1B2165]">
                  <MapPin className="h-4 w-4 text-[#6B7280] flex-shrink-0" />
                  <span>{candidate.location}</span>
                </div>
              )}
              {candidate.salary_expectation && (
                <div className="flex items-center gap-2 text-sm text-[#1B2165]">
                  <DollarSign className="h-4 w-4 text-[#6B7280] flex-shrink-0" />
                  <span>{candidate.salary_expectation}</span>
                </div>
              )}
            </div>
          </section>

          {candidate.notes && (
            <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
              <h2 className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest mb-3">
                Observações
              </h2>
              <p className="text-sm text-[#1B2165] whitespace-pre-wrap">{candidate.notes}</p>
            </section>
          )}

          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest">
                Histórico de vagas ({candidate.job_history.length})
              </h2>
              <AddToJobDialog
                candidateId={candidate.id}
                jobs={allJobs}
                linkedJobIds={linkedJobIds}
              />
            </div>

            {candidate.job_history.length === 0 ? (
              <div className="flex items-center gap-3 py-6 text-[#6B7280]">
                <Briefcase className="h-5 w-5 text-[#D8DAE5]" />
                <p className="text-sm">Candidato ainda não vinculado a nenhuma vaga.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E4EF]">
                {candidate.job_history.map((jc) => (
                  <div key={jc.id} className="flex items-center gap-3 py-3">
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/vagas/${jc.job_id}`}
                        className="text-sm font-medium text-[#1B2165] hover:text-[#1B2165] transition-colors truncate block"
                      >
                        {jc.job.title}
                      </Link>
                      <Link
                        href={`/clientes/${jc.job.client.id}`}
                        className="text-xs text-[#1B2165] hover:underline"
                      >
                        {jc.job.client.name}
                      </Link>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge
                        variant="outline"
                        className={`text-xs ${STAGE_BADGE[jc.stage]}`}
                      >
                        {STAGE_LABELS[jc.stage]}
                      </Badge>
                      {jc.stage === "reprovado" && jc.rejection_reason && (
                        <span
                          title={jc.rejection_reason}
                          className="text-xs text-[#6B7280] max-w-[120px] truncate"
                        >
                          {jc.rejection_reason}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <div className="mb-4">
              <h2 className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest">
                Histórico DISC ({discAssessments.length})
              </h2>
              <p className="text-sm text-[#6B7280] mt-1">
                Todas as avaliações DISC do candidato, da mais recente para a mais antiga.
              </p>
            </div>

            {discAssessments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E2E4EF] bg-[#F4F5F9] px-4 py-6 text-sm text-[#6B7280]">
                Nenhuma avaliação DISC enviada para este candidato até agora.
              </div>
            ) : (
              <div className="space-y-4">
                {discAssessments.map((assessment) => {
                  const meta = getAssessmentMeta(assessment)

                  return (
                    <article
                      key={assessment.id}
                      className="rounded-2xl border border-[#E2E4EF] bg-[#FFFFFF] p-5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-widest text-[#1B2165]">
                            Avaliação DISC
                          </p>
                          {assessment.job ? (
                            <Link
                              href={`/vagas/${assessment.job.id}`}
                              className="mt-2 inline-block text-sm font-medium text-[#1B2165] hover:underline"
                            >
                              {assessment.job.title}
                            </Link>
                          ) : (
                            <p className="mt-2 text-sm text-[#1B2165]">Sem vaga vinculada</p>
                          )}
                        </div>

                        {assessment.status === "concluido" ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className={meta.badgeClass}>
                              {meta.badgeLabel}
                            </Badge>
                            <span className="text-xs text-[#6B7280]">
                              {meta.dateLabel} {formatDate(meta.dateValue)}
                            </span>
                          </div>
                        ) : (
                          <DiscAssessmentAction
                            candidateId={candidate.id}
                            candidateName={candidate.full_name}
                            candidateEmail={candidate.email}
                            latestAssessment={assessment}
                            jobId={assessment.job_id}
                            jobCandidateId={assessment.job_candidate_id}
                            jobTitle={assessment.job?.title ?? null}
                            triggerSize="sm"
                            align="end"
                          />
                        )}
                      </div>

                      {assessment.status === "concluido" && (
                        <DiscResultCard assessment={assessment} className="mt-4" />
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
