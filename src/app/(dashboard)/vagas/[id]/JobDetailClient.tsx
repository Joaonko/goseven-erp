"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Briefcase, User2, DollarSign } from "lucide-react"
import type {
  JobWithClient,
  Client,
  JobCandidate,
  Candidate,
  CandidateWithStats,
  DiscAssessmentWithRelations,
} from "@/types"
import { Badge } from "@/components/ui/badge"
import { JobDialog } from "@/components/shared/JobDialog"
import { JobStatusDropdown } from "./JobStatusDropdown"
import { CandidatePipeline } from "./CandidatePipeline"
import { AddCandidateToJobDialog } from "./AddCandidateToJobDialog"

const LEADERSHIP_LABELS: Record<string, string> = {
  gerente: "Gerente",
  diretor: "Diretor",
  ceo: "CEO",
  outro: "Outro",
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
      <h2 className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest mb-4">
        {title}
      </h2>
      {children}
    </section>
  )
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null
  return (
    <div>
      <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
        {label}
      </dt>
      <dd className="text-sm text-[#1B2165] whitespace-pre-wrap">{value}</dd>
    </div>
  )
}

interface JobDetailClientProps {
  job: JobWithClient
  isMaster: boolean
  activeClients: Pick<Client, "id" | "name">[]
  jobCandidates: (JobCandidate & { candidate: Candidate })[]
  allCandidates: CandidateWithStats[]
  discAssessments: DiscAssessmentWithRelations[]
  noteStagesByJobCandidate: Record<string, string[]>
}

const STAGE_SUMMARY_LABELS: Record<string, string> = {
  curriculo: "em currículo",
  entrevista: "em entrevista",
  teste: "em teste",
  parecer: "em parecer",
  finalista: "finalistas",
  contratado: "contratados",
  reprovado: "reprovados",
}

export function JobDetailClient({
  job,
  isMaster,
  activeClients,
  jobCandidates,
  allCandidates,
  discAssessments,
  noteStagesByJobCandidate,
}: JobDetailClientProps) {
  const router = useRouter()

  function handleJobEditSuccess() {
    router.refresh()
  }

  const linkedCandidateIds = jobCandidates.map((jc) => jc.candidate_id)

  const hasBriefing =
    job.salary_range ||
    job.benefits ||
    job.expectations ||
    job.mission_vision_values ||
    job.job_description

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Voltar */}
        <Link
          href="/vagas"
          className="inline-flex items-center gap-1.5 text-sm text-[#6B7280] hover:text-[#1B2165] mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para vagas
        </Link>

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
          <div className="flex items-start gap-3">
            <div className="h-12 w-12 rounded-xl bg-[#1B2165]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Briefcase className="h-6 w-6 text-[#1B2165]" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-[#1B2165] leading-tight">
                {job.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge
                  variant="outline"
                  className={
                    job.type === "nova"
                      ? "bg-[#1B2165]/10 text-[#1B2165] border-[#1B2165]/20"
                      : "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20"
                  }
                >
                  {job.type === "nova" ? "Nova" : "Reposição"}
                </Badge>
                {job.is_strategic && (
                  <Badge
                    variant="outline"
                    className="bg-purple-50 text-purple-700 border-purple-200"
                  >
                    Estratégica
                    {job.leadership_level && ` · ${LEADERSHIP_LABELS[job.leadership_level]}`}
                  </Badge>
                )}
                <Link
                  href={`/clientes/${job.client_id}`}
                  className="text-sm text-[#1B2165] hover:underline font-medium"
                >
                  {job.client.name}
                </Link>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <JobStatusDropdown
              jobId={job.id}
              clientId={job.client_id}
              currentStatus={job.status}
            />
            {isMaster && (
              <JobDialog
                job={job}
                clients={activeClients}
                onSuccess={handleJobEditSuccess}
              />
            )}
          </div>
        </div>

        <div className="grid gap-6">
          {/* Informações gerais */}
          <Section title="Informações gerais">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                  Cliente
                </dt>
                <dd>
                  <Link
                    href={`/clientes/${job.client_id}`}
                    className="text-sm text-[#1B2165] hover:underline font-medium"
                  >
                    {job.client.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                  Tipo
                </dt>
                <dd className="text-sm text-[#1B2165]">
                  {job.type === "nova" ? "Nova" : "Reposição"}
                  {job.type === "reposicao" && (
                    <span className="ml-2 text-xs text-[#16A34A]">sem custo</span>
                  )}
                </dd>
              </div>
              {(job.responsible_name || job.responsible_role) && (
                <div>
                  <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                    Responsável
                  </dt>
                  <dd className="text-sm text-[#1B2165]">
                    <div className="flex items-center gap-1.5">
                      <User2 className="h-3.5 w-3.5 text-[#6B7280]" />
                      {job.responsible_name}
                      {job.responsible_role && (
                        <span className="text-[#6B7280]">· {job.responsible_role}</span>
                      )}
                    </div>
                  </dd>
                </div>
              )}
              {job.is_strategic && (
                <div>
                  <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                    Avaliação de perfil
                  </dt>
                  <dd className="text-sm text-[#1B2165]">
                    {job.leadership_level === "diretor" ||
                    job.leadership_level === "ceo" ||
                    job.leadership_level === "outro"
                      ? "DISC + Big Five + MBTI + Temperamento"
                      : "DISC"}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                  Cadastrada em
                </dt>
                <dd className="text-sm text-[#1B2165]">
                  {new Date(job.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </dd>
              </div>
            </dl>
          </Section>

          {/* Briefing */}
          {hasBriefing && (
            <Section title="Briefing">
              <dl className="space-y-4">
                {job.salary_range && (
                  <div>
                    <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1 flex items-center gap-1.5">
                      <DollarSign className="h-3 w-3" />
                      Faixa salarial
                    </dt>
                    <dd className="text-sm text-[#1B2165] font-medium">{job.salary_range}</dd>
                  </div>
                )}
                <InfoRow label="Benefícios" value={job.benefits} />
                <InfoRow label="O que espera do candidato" value={job.expectations} />
                <InfoRow label="Missão, Visão e Valores" value={job.mission_vision_values} />
                {job.job_description && (
                  <div>
                    <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                      Descritivo da vaga
                    </dt>
                    <dd className="text-sm text-[#1B2165] whitespace-pre-wrap bg-[#F4F5F9] rounded-lg p-4 border border-[#E2E4EF]">
                      {job.job_description}
                    </dd>
                  </div>
                )}
              </dl>
            </Section>
          )}

          {/* Pipeline de candidatos */}
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest">
                  Candidatos no pipeline
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  {jobCandidates.length}{" "}
                  {jobCandidates.length === 1 ? "candidato" : "candidatos"}
                </p>
                {(() => {
                  const summaryParts: string[] = []
                  for (const [stage, label] of Object.entries(STAGE_SUMMARY_LABELS)) {
                    const count = jobCandidates.filter((jc) => jc.stage === stage).length
                    if (count > 0) {
                      summaryParts.push(`${count} ${label}`)
                    }
                  }
                  if (summaryParts.length === 0) return null
                  return (
                    <p className="text-xs text-[#6B7280] mt-1.5">
                      {summaryParts.join(" · ")}
                    </p>
                  )
                })()}
              </div>
              <AddCandidateToJobDialog
                jobId={job.id}
                candidates={allCandidates}
                linkedCandidateIds={linkedCandidateIds}
              />
            </div>
            <CandidatePipeline
              jobCandidates={jobCandidates}
              jobId={job.id}
              jobTitle={job.title}
              discAssessments={discAssessments}
              noteStagesByJobCandidate={noteStagesByJobCandidate}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
