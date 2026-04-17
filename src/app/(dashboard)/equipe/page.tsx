import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { listProfilesAction } from "@/lib/actions/users"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EquipeActions } from "./EquipeClient"

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export default async function EquipePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: callerProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (callerProfile?.role !== "master") redirect("/dashboard")

  const profiles = await listProfilesAction()

  return (
    <div className="min-h-screen bg-[#F4F5F9] p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1B2165]">Equipe</h1>
            <p className="text-sm text-[#6B7280] font-light mt-0.5">
              {profiles.length} {profiles.length === 1 ? "usuário" : "usuários"} cadastrados
            </p>
          </div>
          <EquipeActions />
        </div>

        {/* Tabela */}
        <div className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-[#E2E4EF] hover:bg-transparent">
                <TableHead className="text-[#6B7280] font-medium">Nome</TableHead>
                <TableHead className="text-[#6B7280] font-medium">E-mail</TableHead>
                <TableHead className="text-[#6B7280] font-medium">Perfil</TableHead>
                <TableHead className="text-[#6B7280] font-medium">Desde</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-[#6B7280] py-10"
                  >
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                profiles.map((profile) => (
                  <TableRow
                    key={profile.id}
                    className="border-[#E2E4EF]"
                  >
                    <TableCell className="font-medium text-[#1B2165]">
                      {profile.full_name}
                    </TableCell>
                    <TableCell className="text-[#6B7280]">
                      {profile.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          profile.role === "master"
                            ? "bg-[#1B2165] text-white hover:bg-[#151A52]"
                            : "bg-[#D8DAE5] text-[#1B2165] hover:bg-[#D8DAE5]"
                        }
                      >
                        {profile.role === "master" ? "Master" : "Colaborador"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[#6B7280]">
                      {formatDate(profile.created_at)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
