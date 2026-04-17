import Link from "next/link"
import { redirect } from "next/navigation"
import {
  Building2,
  CheckSquare,
  Clock,
  AlertTriangle,
  CalendarDays,
  User,
  Check,
  Briefcase,
  TrendingUp,
} from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getDashboardDataAction } from "@/lib/actions/dashboard"
import { Badge } from "@/components/ui/badge"
import { PriorityBadge } from "@/components/shared/TaskBadges"
import { DashboardOverdueItem } from "./DashboardOverdueItem"
import type { TaskWithRelations } from "@/types"

// — Helpers —

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest mb-3">
      {children}
    </h2>
  )
}

function daysFromNow(dateStr: string): string {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr + "T00:00:00")
  const diff = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (diff === 0) return "hoje"
  if (diff === 1) return "amanhã"
  return `em ${diff} dias`
}

function UpcomingTaskRow({ task }: { task: TaskWithRelations }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[#E2E4EF] last:border-0">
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
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <PriorityBadge priority={task.priority} />
        {task.due_date && (
          <span className="flex items-center gap-1 text-xs font-medium text-[#6B7280] whitespace-nowrap">
            <CalendarDays className="h-3 w-3" />
            {daysFromNow(task.due_date)}
          </span>
        )}
      </div>
    </div>
  )
}

// — Page —

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single()

  const isMaster = profile?.role === "master"
  const displayName = profile?.full_name ?? user.email

  const data = await getDashboardDataAction(isMaster)
  const { activeClientsCount, tasksByStatus, upcomingTasks, overdueTasks, memberStats, recentClients, openJobsCount, inProgressJobsCount } = data

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Saudação */}
        <div>
          <h1 className="text-2xl font-bold text-[#1B2165]">
            Olá, {displayName}
          </h1>
          <p className="text-sm text-[#6B7280] font-light mt-0.5">
            {isMaster ? "Visão completa da operação" : "Suas tarefas e clientes"}
          </p>
        </div>

        {/* ── Seção 1: Cards de métricas ── */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* Clientes ativos */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
                Clientes ativos
              </p>
              <Building2 className="h-4 w-4 text-[#6B7280]" />
            </div>
            <p className="text-3xl font-bold text-[#1B2165]">{activeClientsCount}</p>
            <Link href="/clientes" className="text-xs text-[#1B2165] hover:underline mt-1 inline-block">
              Ver todos →
            </Link>
          </div>

          {/* Pendentes */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
                Pendentes
              </p>
              <Clock className="h-4 w-4 text-[#6B7280]" />
            </div>
            <p className="text-3xl font-bold text-[#1B2165]">{tasksByStatus.pendente}</p>
            <span className="text-xs text-[#6B7280]">tarefas</span>
          </div>

          {/* Em andamento */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
                Em andamento
              </p>
              <CheckSquare className="h-4 w-4 text-[#1B2165]" />
            </div>
            <p className="text-3xl font-bold text-[#1B2165]">{tasksByStatus.em_andamento}</p>
            <span className="text-xs text-[#6B7280]">tarefas</span>
          </div>

          {/* Atrasadas — destaque vermelho se > 0 */}
          <div
            className={`bg-[#FFFFFF] rounded-xl border shadow-sm p-5 ${
              tasksByStatus.atrasado > 0
                ? "border-l-4 border-l-[#DC2626] border-[#DC2626]/20"
                : "border-[#E2E4EF]"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <p
                className={`text-xs font-semibold uppercase tracking-wide ${
                  tasksByStatus.atrasado > 0 ? "text-[#DC2626]" : "text-[#6B7280]"
                }`}
              >
                Atrasadas
              </p>
              <AlertTriangle
                className={`h-4 w-4 ${
                  tasksByStatus.atrasado > 0 ? "text-[#DC2626]" : "text-[#6B7280]"
                }`}
              />
            </div>
            <p
              className={`text-3xl font-bold ${
                tasksByStatus.atrasado > 0 ? "text-[#DC2626]" : "text-[#1B2165]"
              }`}
            >
              {tasksByStatus.atrasado}
            </p>
            <span className="text-xs text-[#6B7280]">tarefas</span>
          </div>

          {/* Vagas abertas */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
                Vagas abertas
              </p>
              <Briefcase className="h-4 w-4 text-[#6B7280]" />
            </div>
            <p className="text-3xl font-bold text-[#1B2165]">{openJobsCount}</p>
            <Link href="/vagas" className="text-xs text-[#1B2165] hover:underline mt-1 inline-block">
              Ver vagas →
            </Link>
          </div>

          {/* Vagas em andamento */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
                Em andamento
              </p>
              <TrendingUp className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-3xl font-bold text-[#1B2165]">{inProgressJobsCount}</p>
            <span className="text-xs text-[#6B7280]">vagas</span>
          </div>
        </div>

        {/* ── Seção 3: Tasks atrasadas (só aparece se houver) ── */}
        {overdueTasks.length > 0 && (
          <section className="bg-[#FFFFFF] rounded-xl border border-[#DC2626]/20 shadow-sm p-6">
            <SectionTitle>Tasks atrasadas ({overdueTasks.length})</SectionTitle>
            <div className="space-y-2">
              {overdueTasks.map((task) => (
                <DashboardOverdueItem key={task.id} task={task} />
              ))}
            </div>
          </section>
        )}

        {/* ── Seção 2: Vencendo em 7 dias ── */}
        <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
          <SectionTitle>Vencendo nos próximos 7 dias</SectionTitle>
          {upcomingTasks.length === 0 ? (
            <div className="flex items-center gap-2 py-4 text-[#16A34A]">
              <Check className="h-4 w-4" />
              <p className="text-sm">Nenhuma tarefa vencendo nos próximos 7 dias</p>
            </div>
          ) : (
            <div>
              {upcomingTasks.map((task) => (
                <UpcomingTaskRow key={task.id} task={task} />
              ))}
            </div>
          )}
        </section>

        {/* ── Seção 4: Distribuição por colaborador (só master) ── */}
        {isMaster && memberStats.length > 0 && (
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <SectionTitle>Distribuição por colaborador</SectionTitle>
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2E4EF]">
                    <th className="text-left py-2 px-2 text-xs text-[#6B7280] font-medium">
                      Colaborador
                    </th>
                    <th className="text-center py-2 px-2 text-xs text-[#6B7280] font-medium">
                      Pendentes
                    </th>
                    <th className="text-center py-2 px-2 text-xs text-[#6B7280] font-medium">
                      Em andamento
                    </th>
                    <th className="text-center py-2 px-2 text-xs text-[#6B7280] font-medium">
                      Atrasadas
                    </th>
                    <th className="text-center py-2 px-2 text-xs text-[#6B7280] font-medium">
                      Concluídas
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {memberStats.map((m) => (
                    <tr
                      key={m.id}
                      className="border-b border-[#E2E4EF] last:border-0 hover:bg-[#F4F5F9]/50"
                    >
                      <td className="py-2.5 px-2 font-medium text-[#1B2165]">
                        {m.name}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className="text-[#6B7280]">{m.pendente}</span>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className="font-medium text-[#1B2165]">{m.em_andamento}</span>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {m.atrasado > 0 ? (
                          <span className="font-bold text-[#DC2626]">{m.atrasado}</span>
                        ) : (
                          <span className="text-[#6B7280]">0</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className="text-[#16A34A]">{m.concluido}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ── Seção 5: Últimos clientes cadastrados ── */}
        {recentClients.length > 0 && (
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <div className="flex items-center justify-between mb-3">
              <SectionTitle>Últimos clientes cadastrados</SectionTitle>
              <Link
                href="/clientes"
                className="text-xs text-[#1B2165] hover:underline"
              >
                Ver todos →
              </Link>
            </div>
            <div className="divide-y divide-[#E2E4EF]">
              {recentClients.map((client) => (
                <div key={client.id} className="flex items-center gap-3 py-3">
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/clientes/${client.id}`}
                      className="text-sm font-medium text-[#1B2165] hover:text-[#1B2165] transition-colors truncate block"
                    >
                      {client.name}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      {client.segment && (
                        <span className="text-xs text-[#6B7280]">
                          {client.segment}
                        </span>
                      )}
                      {client.services.slice(0, 2).map((s) => (
                        <Badge
                          key={s}
                          variant="secondary"
                          className="h-4 bg-[#E2E4EF] text-[#1B2165] text-[10px]"
                        >
                          {s}
                        </Badge>
                      ))}
                      {client.services.length > 2 && (
                        <span className="text-[10px] text-[#6B7280]">
                          +{client.services.length - 2}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-[#6B7280] flex-shrink-0">
                    {new Date(client.created_at).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
