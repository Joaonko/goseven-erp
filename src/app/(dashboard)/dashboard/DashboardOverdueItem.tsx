"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, User } from "lucide-react"
import { toast } from "sonner"
import type { TaskWithRelations, TaskStatus } from "@/types"
import { updateTaskStatusAction } from "@/lib/actions/tasks"
import { PriorityBadge } from "@/components/shared/TaskBadges"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "pendente", label: "Pendente" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "concluido", label: "Concluído" },
  { value: "atrasado", label: "Atrasado" },
]

interface DashboardOverdueItemProps {
  task: TaskWithRelations
}

export function DashboardOverdueItem({ task }: DashboardOverdueItemProps) {
  const router = useRouter()
  const [status, setStatus] = useState<TaskStatus>(task.status)
  const [isPending, startTransition] = useTransition()

  function handleStatusChange(value: string) {
    const newStatus = value as TaskStatus
    const prev = status
    setStatus(newStatus)
    startTransition(async () => {
      const result = await updateTaskStatusAction(task.id, newStatus, task.client_id)
      if (!result.success) {
        setStatus(prev)
        toast.error(result.error ?? "Erro ao atualizar status.")
      } else {
        router.refresh()
      }
    })
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-[#DC2626]/5 border-l-4 border-[#DC2626] rounded-r-lg">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[#1B2165] truncate">{task.title}</p>
        <div className="flex flex-wrap items-center gap-2 mt-0.5">
          <Link
            href={`/clientes/${task.client_id}`}
            className="text-xs text-[#1B2165] hover:underline font-medium"
          >
            {task.client.name}
          </Link>
          {task.assignee && (
            <span className="flex items-center gap-1 text-xs text-[#6B7280]">
              <User className="h-3 w-3" />
              {task.assignee.full_name}
            </span>
          )}
          {task.due_date && (
            <span className="flex items-center gap-1 text-xs text-[#DC2626]">
              <CalendarDays className="h-3 w-3" />
              {new Date(task.due_date + "T00:00:00").toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
              })}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <PriorityBadge priority={task.priority} />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                disabled={isPending}
                className="rounded border border-[#1B2165]/30 bg-transparent px-2 py-0.5 text-xs text-[#1B2165] hover:bg-[#1B2165]/5 transition-colors disabled:opacity-50"
              />
            }
          >
            Mover →
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuRadioGroup value={status} onValueChange={handleStatusChange}>
              {STATUS_OPTIONS.map((opt) => (
                <DropdownMenuRadioItem key={opt.value} value={opt.value}>
                  {opt.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
