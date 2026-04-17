import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { listTasksAction } from "@/lib/actions/tasks"
import { listClientsAction } from "@/lib/actions/clients"
import { listTeamMembersForSelectAction } from "@/lib/actions/users"
import { TasksClient } from "./TasksClient"

export default async function TarefasPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  const isMaster = profile?.role === "master"

  const [tasks, clients, members] = await Promise.all([
    listTasksAction(),
    listClientsAction(),
    listTeamMembersForSelectAction(),
  ])

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1B2165]">Tarefas</h1>
          <p className="text-sm text-[#6B7280] font-light mt-0.5">
            {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"} no total
          </p>
        </div>

        <TasksClient
          tasks={tasks}
          clients={clients}
          members={members}
          isMaster={isMaster}
        />
      </div>
    </div>
  )
}
