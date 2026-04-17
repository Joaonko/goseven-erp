import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, Building2, FileText, CheckSquare, Briefcase } from "lucide-react"
import { createClient as createSupabaseClient } from "@/lib/supabase/server"
import { getClientAction, listClientsAction } from "@/lib/actions/clients"
import { listTasksAction } from "@/lib/actions/tasks"
import { listJobsAction } from "@/lib/actions/jobs"
import { listTeamMembersForSelectAction } from "@/lib/actions/users"
import { Badge } from "@/components/ui/badge"
import { ClientDetailClient } from "./ClientDetailClient"
import { ClientTasksSection } from "./ClientTasksSection"
import { ClientJobsSection } from "./ClientJobsSection"

const SIZE_LABELS: Record<string, string> = {
  micro: "Micro",
  pequena: "Pequena",
  media: "Média",
  grande: "Grande",
}

interface ClientDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { id } = await params

  const [client, supabase] = await Promise.all([
    getClientAction(id),
    createSupabaseClient(),
  ])

  if (!client) redirect("/clientes")

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [profileResult, tasks, jobs, allClients, members] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user.id).single(),
    listTasksAction({ clientId: id }),
    listJobsAction({ clientId: id }),
    listClientsAction(),
    listTeamMembersForSelectAction(),
  ])

  const isMaster = profileResult.data?.role === "master"

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Voltar */}
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1.5 text-sm text-[#6B7280] hover:text-[#1B2165] mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para clientes
        </Link>

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-[#1B2165]/10 flex items-center justify-center flex-shrink-0">
              <Building2 className="h-6 w-6 text-[#1B2165]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1B2165]">
                {client.name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant="outline"
                  className={
                    client.status === "ativo"
                      ? "border-[#16A34A]/30 bg-[#16A34A]/10 text-[#16A34A]"
                      : "border-[#1B2165]/20 bg-[#E2E4EF] text-[#1B2165]"
                  }
                >
                  {client.status === "ativo" ? "Ativo" : "Inativo"}
                </Badge>
                {client.size && (
                  <span className="text-xs text-[#6B7280]">
                    {SIZE_LABELS[client.size]}
                  </span>
                )}
              </div>
            </div>
          </div>

          <ClientDetailClient client={client} isMaster={isMaster} />
        </div>

        <div className="grid gap-6">
          {/* Informações */}
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <h2 className="text-base font-bold text-[#1B2165] mb-4">
              Informações
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                  Segmento
                </dt>
                <dd className="text-sm text-[#1B2165]">
                  {client.segment ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                  Porte
                </dt>
                <dd className="text-sm text-[#1B2165]">
                  {client.size ? SIZE_LABELS[client.size] : "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-2">
                  Serviços contratados
                </dt>
                <dd>
                  {client.services.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {client.services.map((s) => (
                        <Badge
                          key={s}
                          variant="secondary"
                          className="bg-[#E2E4EF] text-[#1B2165]"
                        >
                          {s}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-[#6B7280]">—</span>
                  )}
                </dd>
              </div>
              {client.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#6B7280] font-medium uppercase tracking-wide mb-1">
                    Observações
                  </dt>
                  <dd className="text-sm text-[#1B2165] whitespace-pre-wrap">
                    {client.notes}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Tarefas */}
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckSquare className="h-4 w-4 text-[#6B7280]" />
              <h2 className="text-base font-bold text-[#1B2165]">Tarefas</h2>
            </div>
            <ClientTasksSection
              tasks={tasks}
              clientId={id}
              clients={allClients}
              members={members}
            />
          </section>

          {/* Vagas */}
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="h-4 w-4 text-[#6B7280]" />
              <h2 className="text-base font-bold text-[#1B2165]">Vagas</h2>
            </div>
            <ClientJobsSection
              jobs={jobs}
              clientId={id}
              clients={allClients.filter((c) => c.status === "ativo")}
            />
          </section>

          {/* Processos — placeholder */}
          <section className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-6">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-[#6B7280]" />
              <h2 className="text-base font-bold text-[#1B2165]">Processos</h2>
            </div>
            <p className="text-sm text-[#6B7280]">
              Em breve — Fase 6
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
