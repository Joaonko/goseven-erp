import { redirect } from "next/navigation"
import { Users } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { listCandidatesAction } from "@/lib/actions/candidates"
import { CandidatosClient } from "./CandidatosClient"

export default async function CandidatosPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const candidates = await listCandidatesAction()

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-[#1B2165]/10 flex items-center justify-center flex-shrink-0">
            <Users className="h-5 w-5 text-[#1B2165]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1B2165]">Candidatos</h1>
            <p className="text-sm text-[#6B7280] font-light">
              {candidates.length}{" "}
              {candidates.length === 1 ? "candidato no banco de talentos" : "candidatos no banco de talentos"}
            </p>
          </div>
        </div>

        <CandidatosClient candidates={candidates} />
      </div>
    </div>
  )
}
