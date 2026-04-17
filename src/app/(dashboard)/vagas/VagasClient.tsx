"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Briefcase, User2 } from "lucide-react"
import type { JobWithClient, JobStatus, Client } from "@/types"
import { JobDialog } from "@/components/shared/JobDialog"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const STATUS_PILLS: { value: JobStatus | "todas"; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "aberta", label: "Aberta" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "pausada", label: "Pausada" },
  { value: "concluida", label: "Concluída" },
  { value: "cancelada", label: "Cancelada" },
]

const STATUS_COLORS: Record<JobStatus, string> = {
  aberta: "bg-blue-50 text-blue-700 border-blue-200",
  em_andamento: "bg-amber-50 text-amber-700 border-amber-200",
  pausada: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
  concluida: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20",
  cancelada: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
}

const STATUS_LABELS: Record<JobStatus, string> = {
  aberta: "Aberta",
  em_andamento: "Em andamento",
  pausada: "Pausada",
  concluida: "Concluída",
  cancelada: "Cancelada",
}

interface VagasClientProps {
  jobs: JobWithClient[]
  clients: Pick<Client, "id" | "name">[]
}

export function VagasClient({ jobs, clients }: VagasClientProps) {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<JobStatus | "todas">("todas")
  const [clientFilter, setClientFilter] = useState<string>("todos")

  function handleSuccess() {
    router.refresh()
  }

  const filtered = jobs.filter((j) => {
    const matchStatus = statusFilter === "todas" || j.status === statusFilter
    const matchClient = clientFilter === "todos" || j.client_id === clientFilter
    return matchStatus && matchClient
  })

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-2 flex-wrap">
          {STATUS_PILLS.map((pill) => (
            <button
              key={pill.value}
              onClick={() => setStatusFilter(pill.value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                statusFilter === pill.value
                  ? "border-[#1B2165] bg-[#1B2165] text-white"
                  : "border-[#1B2165]/30 bg-[#E2E4EF] text-[#1B2165] hover:bg-[#D8DAE5]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
        <JobDialog clients={clients} onSuccess={handleSuccess} />
      </div>

      {/* Filtro por cliente */}
      <div className="mb-5 w-full sm:max-w-xs">
        <Select
          defaultValue="todos"
          onValueChange={(v) => setClientFilter(v ?? "todos")}
        >
          <SelectTrigger className="border-[#1B2165]/30 bg-[#E2E4EF] text-sm text-[#1B2165] hover:bg-[#D8DAE5]">
            <SelectValue placeholder="Filtrar por cliente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os clientes</SelectItem>
            {clients.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Briefcase className="h-10 w-10 text-[#D8DAE5] mb-3" />
          <p className="text-[#1B2165] font-medium">
            {jobs.length === 0
              ? "Nenhuma vaga cadastrada"
              : "Nenhuma vaga encontrada para os filtros selecionados"}
          </p>
          {jobs.length === 0 && (
            <p className="text-sm text-[#6B7280] mt-1">
              Clique em &quot;Nova vaga&quot; para começar.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((job) => (
            <div
              key={job.id}
              className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5 flex flex-col gap-3 hover:border-[#1B2165]/30 transition-colors"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#1B2165] truncate">{job.title}</h3>
                  <Link
                    href={`/clientes/${job.client_id}`}
                    className="text-xs text-[#1B2165] hover:underline font-medium"
                  >
                    {job.client.name}
                  </Link>
                </div>
                <Badge
                  variant="outline"
                  className={`flex-shrink-0 text-xs ${STATUS_COLORS[job.status]}`}
                >
                  {STATUS_LABELS[job.status]}
                </Badge>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5">
                <Badge
                  variant="secondary"
                  className={
                    job.type === "nova"
                      ? "bg-[#1B2165]/10 text-[#1B2165] text-xs"
                      : "bg-[#16A34A]/10 text-[#16A34A] text-xs"
                  }
                >
                  {job.type === "nova" ? "Nova" : "Reposição"}
                </Badge>
                {job.is_strategic && (
                  <Badge
                    variant="secondary"
                    className="bg-purple-50 text-purple-700 text-xs"
                  >
                    Estratégica
                    {job.leadership_level && ` · ${job.leadership_level}`}
                  </Badge>
                )}
              </div>

              {/* Responsável */}
              {job.responsible_name && (
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                  <User2 className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">
                    {job.responsible_name}
                    {job.responsible_role && ` · ${job.responsible_role}`}
                  </span>
                </div>
              )}

              {/* Footer */}
              <div className="mt-auto pt-2 border-t border-[#E2E4EF]">
                <Link
                  href={`/vagas/${job.id}`}
                  className="text-sm font-medium text-[#1B2165] hover:underline"
                >
                  Ver detalhes →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
