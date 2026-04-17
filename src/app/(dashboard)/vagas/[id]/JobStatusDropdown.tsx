"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown } from "lucide-react"
import { toast } from "sonner"
import type { JobStatus } from "@/types"
import { updateJobStatusAction } from "@/lib/actions/jobs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const STATUS_OPTIONS: { value: JobStatus; label: string; className: string }[] = [
  { value: "aberta", label: "Aberta", className: "text-blue-700" },
  { value: "em_andamento", label: "Em andamento", className: "text-amber-700" },
  { value: "pausada", label: "Pausada", className: "text-[#6B7280]" },
  { value: "concluida", label: "Concluída", className: "text-[#16A34A]" },
  { value: "cancelada", label: "Cancelada", className: "text-[#DC2626]" },
]

const STATUS_BADGE: Record<JobStatus, string> = {
  aberta: "bg-blue-50 text-blue-700 border-blue-200",
  em_andamento: "bg-amber-50 text-amber-700 border-amber-200",
  pausada: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
  concluida: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20",
  cancelada: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
}

interface JobStatusDropdownProps {
  jobId: string
  clientId: string
  currentStatus: JobStatus
}

export function JobStatusDropdown({ jobId, clientId, currentStatus }: JobStatusDropdownProps) {
  const router = useRouter()
  const [status, setStatus] = useState<JobStatus>(currentStatus)
  const [isPending, startTransition] = useTransition()

  const currentLabel = STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status

  function handleChange(value: string) {
    const newStatus = value as JobStatus
    const prev = status
    setStatus(newStatus)
    startTransition(async () => {
      const result = await updateJobStatusAction(jobId, newStatus, clientId)
      if (!result.success) {
        setStatus(prev)
        toast.error(result.error ?? "Erro ao atualizar status.")
      } else {
        toast.success("Status atualizado.")
        router.refresh()
      }
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            disabled={isPending}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${STATUS_BADGE[status]}`}
          />
        }
      >
        {currentLabel}
        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuRadioGroup value={status} onValueChange={handleChange}>
          {STATUS_OPTIONS.map((opt) => (
            <DropdownMenuRadioItem key={opt.value} value={opt.value} className={opt.className}>
              {opt.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
