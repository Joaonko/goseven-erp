"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import type { UserRole } from "@/types"

interface InviteUserParams {
  email: string
  full_name: string
  role: UserRole
}

interface ActionResult {
  success: boolean
  error?: string
}

export async function inviteUserAction(
  params: InviteUserParams
): Promise<ActionResult> {
  // Valida que o chamador é master
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Não autenticado." }
  }

  const { data: callerProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (callerProfile?.role !== "master") {
    return { success: false, error: "Apenas o master pode convidar usuários." }
  }

  // Envia convite com service role
  const adminClient = createAdminClient()
  const { error } = await adminClient.auth.admin.inviteUserByEmail(
    params.email,
    {
      data: {
        full_name: params.full_name,
        role: params.role,
      },
    }
  )

  if (error) {
    if (error.message.includes("already been registered")) {
      return { success: false, error: "Este e-mail já está cadastrado." }
    }
    return { success: false, error: "Erro ao enviar convite. Tente novamente." }
  }

  // Após o convite, o trigger cria o perfil automaticamente.
  // Atualizamos o role manualmente se for 'master', já que o default é 'colaborador'.
  if (params.role === "master") {
    const { data: newUser } = await adminClient.auth.admin.listUsers()
    const invited = newUser?.users.find((u) => u.email === params.email)
    if (invited) {
      await adminClient
        .from("profiles")
        .update({ role: "master", full_name: params.full_name })
        .eq("id", invited.id)
    }
  }

  return { success: true }
}

// Acessível por qualquer autenticado — necessário para o select de responsável nas tasks
export async function listTeamMembersForSelectAction(): Promise<
  Array<{ id: string; full_name: string }>
> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const adminClient = createAdminClient()
  const { data } = await adminClient
    .from("profiles")
    .select("id, full_name")
    .order("full_name", { ascending: true })

  return (data ?? []) as Array<{ id: string; full_name: string }>
}

export async function listProfilesAction(): Promise<
  Array<{ id: string; full_name: string; role: UserRole; created_at: string; email: string }>
> {
  // Usa admin para buscar emails do auth.users junto com profiles
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data: callerProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (callerProfile?.role !== "master") return []

  const adminClient = createAdminClient()

  const [{ data: profiles }, { data: authData }] = await Promise.all([
    adminClient.from("profiles").select("*").order("created_at", { ascending: true }),
    adminClient.auth.admin.listUsers({ perPage: 1000 }),
  ])

  if (!profiles) return []

  const emailMap = new Map(authData?.users.map((u) => [u.id, u.email ?? ""]))

  return profiles.map((p) => ({
    id: p.id as string,
    full_name: p.full_name as string,
    role: p.role as UserRole,
    created_at: p.created_at as string,
    email: emailMap.get(p.id as string) ?? "",
  }))
}
