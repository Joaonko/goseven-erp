import { Badge } from "@/components/ui/badge"
import type { TaskStatus, TaskPriority } from "@/types"

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; className: string }
> = {
  pendente: {
    label: "Pendente",
    className: "bg-[#E2E4EF] text-[#1B2165]",
  },
  em_andamento: {
    label: "Em andamento",
    className: "bg-[#1B2165]/10 text-[#1B2165]",
  },
  concluido: {
    label: "Concluído",
    className: "bg-[#16A34A]/10 text-[#16A34A]",
  },
  atrasado: {
    label: "Atrasado",
    className: "bg-[#DC2626]/10 text-[#DC2626]",
  },
}

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; className: string }
> = {
  alta: {
    label: "Alta",
    className: "bg-[#DC2626]/10 text-[#DC2626]",
  },
  media: {
    label: "Média",
    className: "bg-yellow-50 text-yellow-700",
  },
  baixa: {
    label: "Baixa",
    className: "bg-[#E2E4EF] text-[#1B2165]",
  },
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const config = STATUS_CONFIG[status]
  return (
    <Badge variant="outline" className={`border-0 ${config.className}`}>
      {config.label}
    </Badge>
  )
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const config = PRIORITY_CONFIG[priority]
  return (
    <Badge variant="outline" className={`border-0 ${config.className}`}>
      {config.label}
    </Badge>
  )
}
