"use client"

import { useState, useTransition } from "react"
import { ChevronDown } from "lucide-react"
import { toast } from "sonner"
import { updateTaskStatusAction } from "@/lib/actions/tasks"
import type { TaskStatus } from "@/types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusBadge } from "@/components/shared/TaskBadges"

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "pendente", label: "Pendente" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "concluido", label: "Concluído" },
  { value: "atrasado", label: "Atrasado" },
]

interface TaskStatusDropdownProps {
  taskId: string
  clientId: string
  currentStatus: TaskStatus
  onUpdate?: () => void
}

export function TaskStatusDropdown({
  taskId,
  clientId,
  currentStatus,
  onUpdate,
}: TaskStatusDropdownProps) {
  const [status, setStatus] = useState<TaskStatus>(currentStatus)
  const [isPending, startTransition] = useTransition()

  function handleChange(value: string) {
    const newStatus = value as TaskStatus
    const prev = status
    setStatus(newStatus) // optimistic

    startTransition(async () => {
      const result = await updateTaskStatusAction(taskId, newStatus, clientId)
      if (!result.success) {
        setStatus(prev) // rollback
        toast.error(result.error ?? "Erro ao atualizar status.")
      } else {
        onUpdate?.()
      }
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            disabled={isPending}
            className="flex items-center gap-1 rounded transition-opacity disabled:opacity-60"
          />
        }
      >
        <StatusBadge status={status} />
        <ChevronDown className="h-3 w-3 text-[#6B7280]" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-40">
        <DropdownMenuRadioGroup value={status} onValueChange={handleChange}>
          {STATUS_OPTIONS.map((opt) => (
            <DropdownMenuRadioItem key={opt.value} value={opt.value}>
              {opt.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
