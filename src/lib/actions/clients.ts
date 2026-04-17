"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type { Client, ClientStatus, ClientSize } from "@/types"

interface ClientFormData {
  name: string
  segment?: string
  size?: ClientSize
  services: string[]
  notes?: string
}

interface ActionResult {
  success: boolean
  error?: string
}

async function getMasterOrError() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase: null, user: null, error: "Não autenticado." }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "master") {
    return { supabase: null, user: null, error: "Apenas o master pode executar esta ação." }
  }

  return { supabase, user, error: null }
}

export async function listClientsAction(): Promise<Client[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("clients")
    .select("*")
    .order("name", { ascending: true })
  return (data ?? []) as Client[]
}

export async function getClientAction(id: string): Promise<Client | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single()
  return data as Client | null
}

export async function createClientAction(
  formData: ClientFormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Não autenticado." }

  const { error } = await supabase.from("clients").insert({
    name: formData.name,
    segment: formData.segment || null,
    size: formData.size || null,
    services: formData.services,
    notes: formData.notes || null,
    created_by: user.id,
  })

  if (error) return { success: false, error: "Erro ao criar cliente." }

  revalidatePath("/clientes")
  revalidatePath("/dashboard")
  return { success: true }
}

export async function updateClientAction(
  id: string,
  formData: ClientFormData
): Promise<ActionResult> {
  const { supabase, error: authError } = await getMasterOrError()
  if (authError || !supabase) return { success: false, error: authError ?? "Erro." }

  const { error } = await supabase
    .from("clients")
    .update({
      name: formData.name,
      segment: formData.segment || null,
      size: formData.size || null,
      services: formData.services,
      notes: formData.notes || null,
    })
    .eq("id", id)

  if (error) return { success: false, error: "Erro ao atualizar cliente." }

  revalidatePath("/clientes")
  revalidatePath(`/clientes/${id}`)
  revalidatePath("/dashboard")
  return { success: true }
}

export async function toggleClientStatusAction(
  id: string,
  currentStatus: ClientStatus
): Promise<ActionResult> {
  const { supabase, error: authError } = await getMasterOrError()
  if (authError || !supabase) return { success: false, error: authError ?? "Erro." }

  const newStatus: ClientStatus = currentStatus === "ativo" ? "inativo" : "ativo"

  const { error } = await supabase
    .from("clients")
    .update({ status: newStatus })
    .eq("id", id)

  if (error) return { success: false, error: "Erro ao alterar status." }

  revalidatePath("/clientes")
  revalidatePath(`/clientes/${id}`)
  revalidatePath("/dashboard")
  return { success: true }
}
