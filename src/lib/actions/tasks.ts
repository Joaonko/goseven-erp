"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type { Task, TaskStatus, TaskPriority, TaskWithRelations, Client, ProfileType } from "@/types"

interface TaskFormData {
  title: string
  description?: string
  client_id: string
  assigned_to?: string | null
  due_date?: string | null
  priority: TaskPriority
  status: TaskStatus
}

interface ActionResult {
  success: boolean
  error?: string
}

function applyAutoAtrasado(tasks: TaskWithRelations[]): TaskWithRelations[] {
  const today = new Date().toISOString().split("T")[0]
  return tasks.map((task) => ({
    ...task,
    status:
      task.status !== "concluido" && task.due_date && task.due_date < today
        ? ("atrasado" as TaskStatus)
        : task.status,
  }))
}

export async function listTasksAction(options?: {
  clientId?: string
}): Promise<TaskWithRelations[]> {
  const supabase = await createClient()

  let query = supabase
    .from("tasks")
    .select(
      `*, client:clients!client_id(id, name), assignee:profiles!assigned_to(id, full_name)`
    )
    .order("created_at", { ascending: false })

  if (options?.clientId) {
    query = query.eq("client_id", options.clientId)
  }

  const { data } = await query

  const typed = (data ?? []).map((row) => ({
    ...(row as Task),
    client: row.client as Pick<Client, "id" | "name">,
    assignee: row.assignee as Pick<ProfileType, "id" | "full_name"> | null,
  })) as TaskWithRelations[]

  return applyAutoAtrasado(typed)
}

export async function createTaskAction(
  formData: TaskFormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { error } = await supabase.from("tasks").insert({
    title: formData.title,
    description: formData.description || null,
    client_id: formData.client_id,
    assigned_to: formData.assigned_to || null,
    due_date: formData.due_date || null,
    priority: formData.priority,
    status: formData.status,
    created_by: user.id,
  })

  if (error) return { success: false, error: "Erro ao criar tarefa." }

  revalidatePath("/tarefas")
  revalidatePath(`/clientes/${formData.client_id}`)
  revalidatePath("/dashboard")
  return { success: true }
}

export async function updateTaskAction(
  id: string,
  formData: TaskFormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { error } = await supabase
    .from("tasks")
    .update({
      title: formData.title,
      description: formData.description || null,
      client_id: formData.client_id,
      assigned_to: formData.assigned_to || null,
      due_date: formData.due_date || null,
      priority: formData.priority,
      status: formData.status,
    })
    .eq("id", id)

  if (error) return { success: false, error: "Erro ao atualizar tarefa." }

  revalidatePath("/tarefas")
  revalidatePath(`/clientes/${formData.client_id}`)
  revalidatePath("/dashboard")
  return { success: true }
}

export async function updateTaskStatusAction(
  id: string,
  status: TaskStatus,
  clientId: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", id)

  if (error) return { success: false, error: "Erro ao atualizar status." }

  revalidatePath("/tarefas")
  revalidatePath(`/clientes/${clientId}`)
  revalidatePath("/dashboard")
  return { success: true }
}

export async function deleteTaskAction(id: string, clientId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "master") {
    return { success: false, error: "Apenas o master pode excluir tarefas." }
  }

  const { error } = await supabase.from("tasks").delete().eq("id", id)

  if (error) return { success: false, error: "Erro ao excluir tarefa." }

  revalidatePath("/tarefas")
  revalidatePath(`/clientes/${clientId}`)
  return { success: true }
}
