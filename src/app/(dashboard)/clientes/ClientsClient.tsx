"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, Building2 } from "lucide-react"
import type { Client } from "@/types"
import { ClientDialog } from "@/components/shared/ClientDialog"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

const SIZE_LABELS: Record<string, string> = {
  micro: "Micro",
  pequena: "Pequena",
  media: "Média",
  grande: "Grande",
}

interface ClientsClientProps {
  clients: Client[]
}

export function ClientsClient({ clients }: ClientsClientProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  function handleSuccess() {
    router.refresh()
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
          <Input
            placeholder="Buscar cliente…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 border-[#E2E4EF]"
          />
        </div>
        <ClientDialog onSuccess={handleSuccess} />
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Building2 className="h-10 w-10 text-[#D8DAE5] mb-3" />
          <p className="text-[#1B2165] font-medium">
            {search
              ? `Nenhum cliente encontrado para "${search}"`
              : "Nenhum cliente cadastrado ainda"}
          </p>
          {!search && (
            <p className="text-sm text-[#6B7280] mt-1">
              Clique em &quot;Novo cliente&quot; para começar.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client) => (
            <div
              key={client.id}
              className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5 flex flex-col gap-3 hover:border-[#1B2165]/30 transition-colors"
            >
              {/* Header do card */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#1B2165] truncate">
                    {client.name}
                  </h3>
                  {client.segment && (
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      {client.segment}
                      {client.size ? ` · ${SIZE_LABELS[client.size]}` : ""}
                    </p>
                  )}
                </div>
                <Badge
                  className={
                    client.status === "ativo"
                      ? "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20"
                      : "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20"
                  }
                  variant="outline"
                >
                  {client.status === "ativo" ? "Ativo" : "Inativo"}
                </Badge>
              </div>

              {/* Serviços */}
              {client.services.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {client.services.map((s) => (
                    <Badge
                      key={s}
                      variant="secondary"
                      className="text-xs bg-[#E2E4EF] text-[#1B2165]"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Footer */}
              <div className="mt-auto pt-2 border-t border-[#E2E4EF]">
                <Link
                  href={`/clientes/${client.id}`}
                  className="text-sm font-medium text-[#1B2165] hover:underline"
                >
                  Ver detalhes →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
