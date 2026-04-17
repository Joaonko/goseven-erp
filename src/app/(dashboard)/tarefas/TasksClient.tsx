"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, User, ListTodo } from "lucide-react"
import type { TaskWithRelations, TaskStatus, Client } from "@/types"
import { TaskDialog } from "@/components/shared/TaskDialog"
import { TaskStatusDropdown } from "@/components/shared/TaskStatusDropdown"
import { PriorityBadge } from "@/components/shared/TaskBadges"
import { cn } from "@/lib/utils"

const STATUS_FILTERS: { value: TaskStatus | "todas"; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "pendente", label: "Pendente" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "concluido", label: "Concluído" },
  { value: "atrasado", label: "Atrasado" },
]

interface TasksClientProps {
  tasks: TaskWithRelations[]
  clients: Pick<Client, "id" | "name">[]
  members: Array<{ id: string; full_name: string }>
  isMaster: boolean
}

function formatDate(iso: string | null) {
  if (!iso) return null
  return new Date(iso + "T00:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  })
}

export function TasksClient({
  tasks,
  clients,
  members,
  isMaster,
}: TasksClientProps) {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "todas">("todas")
  const [assigneeFilter, setAssigneeFilter] = useState<string>("todas")

  const filtered = tasks.filter((t) => {
    if (statusFilter !== "todas" && t.status !== statusFilter) return false
    if (assigneeFilter !== "todas" && t.assigned_to !== assigneeFilter) return false
    return true
  })

  function handleSuccess() {
    router.refresh()
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                statusFilter === f.value
                  ? "border-[#1B2165] bg-[#1B2165] text-white"
                  : "border-[#1B2165]/30 bg-[#E2E4EF] text-[#1B2165] hover:bg-[#D8DAE5] hover:text-[#1B2165]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {isMaster && (
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="h-8 rounded-lg border border-[#1B2165]/30 bg-[#E2E4EF] px-2 text-xs text-[#1B2165] focus:outline-none focus:ring-2 focus:ring-[#1B2165]/30 hover:bg-[#D8DAE5]"
            >
              <option value="todas">Todos responsáveis</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name}
                </option>
              ))}
            </select>
          )}

          <TaskDialog
            clients={clients}
            members={members}
            onSuccess={handleSuccess}
          />
        </div>
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ListTodo className="h-10 w-10 text-[#D8DAE5] mb-3" />
          <p className="text-[#1B2165] font-medium">
            Nenhuma tarefa encontrada
          </p>
          <p className="text-sm text-[#6B7280] mt-1">
            {statusFilter !== "todas"
              ? "Tente um filtro diferente."
              : 'Clique em "Nova tarefa" para começar.'}
          </p>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm overflow-hidden">
          <div className="divide-y divide-[#E2E4EF]">
            {filtered.map((task) => (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 hover:bg-[#F4F5F9]/60 transition-colors"
              >
                {/* Status (dropdown) */}
                <div className="flex-shrink-0">
                  <TaskStatusDropdown
                    taskId={task.id}
                    clientId={task.client_id}
                    currentStatus={task.status}
                    onUpdate={() => router.refresh()}
                  />
                </div>

                {/* Conteúdo principal */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1B2165] truncate">
                    {task.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="text-xs text-[#1B2165] font-medium">
                      {task.client.name}
                    </span>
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
        </div>
      )}

      {filtered.length > 0 && (
        <p className="text-xs text-[#6B7280] mt-3 text-right">
          {filtered.length} {filtered.length === 1 ? "tarefa" : "tarefas"}
        </p>
      )}
    </div>
  )
}
