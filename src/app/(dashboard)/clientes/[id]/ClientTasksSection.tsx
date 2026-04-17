"use client"

import { useRouter } from "next/navigation"
import { CalendarDays, User, ListTodo } from "lucide-react"
import type { TaskWithRelations, Client } from "@/types"
import { TaskDialog } from "@/components/shared/TaskDialog"
import { TaskStatusDropdown } from "@/components/shared/TaskStatusDropdown"
import { PriorityBadge } from "@/components/shared/TaskBadges"
import { cn } from "@/lib/utils"

function formatDate(iso: string | null) {
  if (!iso) return null
  return new Date(iso + "T00:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

interface ClientTasksSectionProps {
  tasks: TaskWithRelations[]
  clientId: string
  clients: Pick<Client, "id" | "name">[]
  members: Array<{ id: string; full_name: string }>
}

export function ClientTasksSection({
  tasks,
  clientId,
  clients,
  members,
}: ClientTasksSectionProps) {
  const router = useRouter()

  function handleSuccess() {
    router.refresh()
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-[#6B7280]">
          {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}
        </p>
        <TaskDialog
          defaultClientId={clientId}
          clients={clients}
          members={members}
          onSuccess={handleSuccess}
        />
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <ListTodo className="h-8 w-8 text-[#D8DAE5] mb-2" />
          <p className="text-sm text-[#6B7280]">
            Nenhuma tarefa vinculada a este cliente.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E4EF] -mx-6">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col sm:flex-row sm:items-center gap-3 px-6 py-3 hover:bg-[#F4F5F9]/60 transition-colors"
            >
              {/* Status dropdown */}
              <div className="flex-shrink-0">
                <TaskStatusDropdown
                  taskId={task.id}
                  clientId={task.client_id}
                  currentStatus={task.status}
                  onUpdate={() => router.refresh()}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1B2165] truncate">
                  {task.title}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  {task.assignee && (
                    <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                      <User className="h-3 w-3" />
                      {task.assignee.full_name}
                    </span>
                  )}
                  {task.due_date && (
                    <span
                      className={cn(
                        "flex items-center gap-1 text-xs",
                        task.status === "atrasado"
                          ? "text-[#DC2626]"
                          : "text-[#6B7280]"
                      )}
                    >
                      <CalendarDays className="h-3 w-3" />
                      {formatDate(task.due_date)}
                    </span>
                  )}
                </div>
              </div>

              {/* Prioridade + Editar */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <PriorityBadge priority={task.priority} />
                <TaskDialog
                  task={task}
                  clients={clients}
                  members={members}
                  onSuccess={handleSuccess}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
