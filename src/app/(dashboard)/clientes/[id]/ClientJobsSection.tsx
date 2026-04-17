"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Briefcase } from "lucide-react"
import type { JobWithClient, Client } from "@/types"
import { JobDialog } from "@/components/shared/JobDialog"
import { Badge } from "@/components/ui/badge"

const STATUS_BADGE: Record<string, string> = {
  aberta: "bg-blue-50 text-blue-700 border-blue-200",
  em_andamento: "bg-amber-50 text-amber-700 border-amber-200",
  pausada: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
  concluida: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20",
  cancelada: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
}

const STATUS_LABELS: Record<string, string> = {
  aberta: "Aberta",
  em_andamento: "Em andamento",
  pausada: "Pausada",
  concluida: "Concluída",
  cancelada: "Cancelada",
}

interface ClientJobsSectionProps {
  jobs: JobWithClient[]
  clientId: string
  clients: Pick<Client, "id" | "name">[]
}

export function ClientJobsSection({ jobs, clientId, clients }: ClientJobsSectionProps) {
  const router = useRouter()

  function handleSuccess() {
    router.refresh()
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-[#6B7280]">
          {jobs.length} {jobs.length === 1 ? "vaga" : "vagas"}
        </p>
        <JobDialog
          defaultClientId={clientId}
          clients={clients}
          onSuccess={handleSuccess}
        />
      </div>

      {jobs.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <Briefcase className="h-8 w-8 text-[#D8DAE5] mb-2" />
          <p className="text-sm text-[#6B7280]">
            Nenhuma vaga vinculada a este cliente.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E4EF] -mx-6">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex items-center gap-3 px-6 py-3 hover:bg-[#F4F5F9]/60 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1B2165] truncate">{job.title}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <Badge
                    variant="secondary"
                    className={
                      job.type === "nova"
                        ? "text-[10px] bg-[#1B2165]/10 text-[#1B2165]"
                        : "text-[10px] bg-[#16A34A]/10 text-[#16A34A]"
                    }
                  >
                    {job.type === "nova" ? "Nova" : "Reposição"}
                  </Badge>
                  {job.is_strategic && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] bg-purple-50 text-purple-700"
                    >
                      Estratégica
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge
                  variant="outline"
                  className={`text-xs ${STATUS_BADGE[job.status]}`}
                >
                  {STATUS_LABELS[job.status]}
                </Badge>
                <Link
                  href={`/vagas/${job.id}`}
                  className="text-xs font-medium text-[#1B2165] hover:underline whitespace-nowrap"
                >
                  Ver vaga →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
