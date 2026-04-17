"use server"

import { createClient } from "@/lib/supabase/server"
import type { TaskStatus, TaskWithRelations, Client, ProfileType } from "@/types"

interface TasksByStatus {
  pendente: number
  em_andamento: number
  concluido: number
  atrasado: number
}

interface MemberStats {
  id: string
  name: string
  pendente: number
  em_andamento: number
  atrasado: number
  concluido: number
}

export interface DashboardData {
  activeClientsCount: number
  tasksByStatus: TasksByStatus
  upcomingTasks: TaskWithRelations[]
  overdueTasks: TaskWithRelations[]
  memberStats: MemberStats[]
  recentClients: Client[]
  openJobsCount: number
  inProgressJobsCount: number
}

function applyAutoAtrasado(tasks: TaskWithRelations[]): TaskWithRelations[] {
  const today = new Date().toISOString().split("T")[0]
  return tasks.map((t) => ({
    ...t,
    status:
      t.status !== "concluido" && t.due_date && t.due_date < today
        ? ("atrasado" as TaskStatus)
        : t.status,
  }))
}

export async function getDashboardDataAction(
  isMaster: boolean
): Promise<DashboardData> {
  const supabase = await createClient()
  const today = new Date().toISOString().split("T")[0]
  const in7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0]

  const [
    { count: activeClientsCount },
    { data: allTasksRaw },
    { data: recentClientsRaw },
    { data: profilesRaw },
    { count: openJobsCount },
    { count: inProgressJobsCount },
  ] = await Promise.all([
    supabase
      .from("clients")
      .select("*", { count: "exact", head: true })
      .eq("status", "ativo"),
    supabase
      .from("tasks")
      .select(
        `*, client:clients!client_id(id, name), assignee:profiles!assigned_to(id, full_name)`
      )
      .order("due_date", { ascending: true, nullsFirst: false }),
    supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
    isMaster
      ? supabase.from("profiles").select("id, full_name")
      : Promise.resolve({ data: [] as Array<{ id: string; full_name: string }> }),
    supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("status", "aberta"),
    supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("status", "em_andamento"),
  ])

  // Mapeia e aplica auto-atrasado
  const allTasks = applyAutoAtrasado(
    (allTasksRaw ?? []).map((row) => ({
      ...(row as TaskWithRelations),
      client: row.client as Pick<Client, "id" | "name">,
      assignee: row.assignee as Pick<ProfileType, "id" | "full_name"> | null,
    }))
  )

  // Agrega por status
  const tasksByStatus: TasksByStatus = { pendente: 0, em_andamento: 0, concluido: 0, atrasado: 0 }
  for (const t of allTasks) {
    tasksByStatus[t.status] = (tasksByStatus[t.status] ?? 0) + 1
  }

  // Tasks vencendo nos próximos 7 dias (não concluídas, não atrasadas ainda)
  const upcomingTasks = allTasks.filter(
    (t) =>
      t.status !== "concluido" &&
      t.status !== "atrasado" &&
      t.due_date &&
      t.due_date >= today &&
      t.due_date <= in7Days
  )

  // Tasks atrasadas
  const overdueTasks = allTasks.filter((t) => t.status === "atrasado")

  // Distribuição por colaborador (só master)
  const memberStats: MemberStats[] = []
  if (isMaster && profilesRaw && profilesRaw.length > 0) {
    for (const profile of profilesRaw as Array<{ id: string; full_name: string }>) {
      const memberTasks = allTasks.filter((t) => t.assigned_to === profile.id)
      if (memberTasks.length === 0) continue
      memberStats.push({
        id: profile.id,
        name: profile.full_name,
        pendente: memberTasks.filter((t) => t.status === "pendente").length,
        em_andamento: memberTasks.filter((t) => t.status === "em_andamento").length,
        atrasado: memberTasks.filter((t) => t.status === "atrasado").length,
        concluido: memberTasks.filter((t) => t.status === "concluido").length,
      })
    }
    // Ordena por tasks abertas desc
    memberStats.sort(
      (a, b) =>
        b.pendente + b.em_andamento + b.atrasado -
        (a.pendente + a.em_andamento + a.atrasado)
    )
  }

  return {
    activeClientsCount: activeClientsCount ?? 0,
    tasksByStatus,
    upcomingTasks,
    overdueTasks,
    memberStats,
    recentClients: (recentClientsRaw ?? []) as Client[],
    openJobsCount: openJobsCount ?? 0,
    inProgressJobsCount: inProgressJobsCount ?? 0,
  }
}
