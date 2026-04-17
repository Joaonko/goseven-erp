"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type { Job, JobStatus, JobWithClient } from "@/types"

// — Helpers —

function revalidateJobPaths(clientId?: string | null) {
  revalidatePath("/vagas")
  revalidatePath("/dashboard")
  if (clientId) revalidatePath(`/clientes/${clientId}`)
}

// — Queries —

export async function listJobsAction(options?: {
  clientId?: string
}): Promise<JobWithClient[]> {
  const supabase = await createClient()

  let query = supabase
    .from("jobs")
    .select(`*, client:clients!client_id(id, name)`)
    .order("created_at", { ascending: false })

  if (options?.clientId) {
    query = query.eq("client_id", options.clientId)
  }

  const { data, error } = await query
  if (error) {
    console.error("listJobsAction error:", error)
    return []
  }

  return (data ?? []).map((row) => ({
    ...(row as Job),
    client: row.client as Pick<{ id: string; name: string }, "id" | "name">,
  }))
}

export async function getJobAction(id: string): Promise<JobWithClient | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("jobs")
    .select(`*, client:clients!client_id(id, name)`)
    .eq("id", id)
    .single()

  if (error || !data) return null

  return {
    ...(data as Job),
    client: data.client as Pick<{ id: string; name: string }, "id" | "name">,
  }
}

// — Mutations —

type JobPayload = Omit<Job, "id" | "created_by" | "created_at" | "updated_at" | "client_id"> & {
  client_id: string
}

export async function createJobAction(
  data: Partial<JobPayload> & { client_id: string; title: string }
): Promise<{ success: boolean; error?: string; id?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { data: inserted, error } = await supabase
    .from("jobs")
    .insert({ ...data, created_by: user.id })
    .select("id")
    .single()

  if (error) return { success: false, error: error.message }

  revalidateJobPaths(data.client_id)
  return { success: true, id: inserted.id }
}

export async function updateJobAction(
  id: string,
  data: Partial<Omit<Job, "id" | "created_by" | "created_at" | "updated_at">>
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("jobs")
    .update(data)
    .eq("id", id)

  if (error) return { success: false, error: error.message }

  revalidateJobPaths(data.client_id ?? undefined)
  // Also revalidate the job detail page
  revalidatePath(`/vagas/${id}`)
  return { success: true }
}

export async function updateJobStatusAction(
  id: string,
  status: JobStatus,
  clientId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("jobs")
    .update({ status })
    .eq("id", id)

  if (error) return { success: false, error: error.message }

  revalidateJobPaths(clientId)
  revalidatePath(`/vagas/${id}`)
  return { success: true }
}
