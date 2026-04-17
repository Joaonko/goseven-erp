import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AppNav } from "@/components/shared/AppNav"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const today = new Date().toISOString().split("T")[0]

  const [profileResult, overdueResult] = await Promise.all([
    supabase.from("profiles").select("full_name, role").eq("id", user.id).single(),
    // Conta tasks atrasadas: due_date < hoje e não concluídas
    supabase
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .lt("due_date", today)
      .neq("status", "concluido"),
  ])

  const isMaster = profileResult.data?.role === "master"
  const userName = profileResult.data?.full_name ?? user.email ?? "Usuário"
  const overdueCount = overdueResult.count ?? 0

  return (
    <div className="flex min-h-screen bg-[#F4F5F9]">
      <AppNav isMaster={isMaster} userName={userName} overdueCount={overdueCount} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
