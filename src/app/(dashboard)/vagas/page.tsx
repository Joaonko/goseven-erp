import { redirect } from "next/navigation"
import { Briefcase } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { listJobsAction } from "@/lib/actions/jobs"
import { listClientsAction } from "@/lib/actions/clients"
import { VagasClient } from "./VagasClient"

export default async function VagasPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [jobs, clients] = await Promise.all([
    listJobsAction(),
    listClientsAction(),
  ])

  const activeClients = clients.filter((c) => c.status === "ativo")

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-[#1B2165]/10 flex items-center justify-center flex-shrink-0">
            <Briefcase className="h-5 w-5 text-[#1B2165]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1B2165]">Vagas</h1>
            <p className="text-sm text-[#6B7280] font-light">
              {jobs.length} {jobs.length === 1 ? "vaga cadastrada" : "vagas cadastradas"}
            </p>
          </div>
        </div>

        <VagasClient jobs={jobs} clients={activeClients} />
      </div>
    </div>
  )
}
