"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, Users } from "lucide-react"
import type { CandidateWithStats } from "@/types"
import { CandidateDialog } from "@/components/shared/CandidateDialog"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

interface CandidatosClientProps {
  candidates: CandidateWithStats[]
}

export function CandidatosClient({ candidates }: CandidatosClientProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")

  const filtered = candidates.filter(
    (c) =>
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email?.toLowerCase().includes(search.toLowerCase()) ?? false)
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
            placeholder="Buscar por nome ou e-mail…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 border-[#E2E4EF]"
          />
        </div>
        <CandidateDialog onSuccess={handleSuccess} />
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Users className="h-10 w-10 text-[#D8DAE5] mb-3" />
          <p className="text-[#1B2165] font-medium">
            {search
              ? `Nenhum candidato encontrado para "${search}"`
              : "Nenhum candidato cadastrado ainda"}
          </p>
          {!search && (
            <p className="text-sm text-[#6B7280] mt-1">
              Clique em &quot;Novo candidato&quot; para começar.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((candidate) => (
            <Link
              key={candidate.id}
              href={`/candidatos/${candidate.id}`}
              className="bg-[#FFFFFF] rounded-xl border border-[#E2E4EF] shadow-sm p-5 flex flex-col gap-3 hover:border-[#1B2165]/30 transition-colors"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="h-9 w-9 flex-shrink-0 rounded-full bg-[#1B2165]/10 flex items-center justify-center text-sm font-bold text-[#1B2165]">
                    {candidate.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[#1B2165] truncate">{candidate.full_name}</p>
                    {(candidate.role_current || candidate.company_current) && (
                      <p className="text-xs text-[#6B7280] truncate">
                        {[candidate.role_current, candidate.company_current]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
                {candidate.job_count > 0 && (
                  <span className="flex-shrink-0 rounded-full bg-[#E2E4EF] px-2 py-0.5 text-xs font-medium text-[#1B2165] whitespace-nowrap">
                    {candidate.job_count} {candidate.job_count === 1 ? "vaga" : "vagas"}
                  </span>
                )}
              </div>

              {/* Tags */}
              {candidate.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {candidate.tags.slice(0, 4).map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-xs bg-[#1B2165]/10 text-[#1B2165]"
                    >
                      {tag}
                    </Badge>
                  ))}
                  {candidate.tags.length > 4 && (
                    <span className="text-xs text-[#6B7280]">
                      +{candidate.tags.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Email */}
              {candidate.email && (
                <p className="text-xs text-[#6B7280] truncate">{candidate.email}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
