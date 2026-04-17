"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, UserPlus, Search } from "lucide-react"
import { toast } from "sonner"
import type { Candidate } from "@/types"
import { addCandidateToJobAction } from "@/lib/actions/candidates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface AddCandidateToJobDialogProps {
  jobId: string
  candidates: Candidate[]
  linkedCandidateIds: string[]
}

export function AddCandidateToJobDialog({
  jobId,
  candidates,
  linkedCandidateIds,
}: AddCandidateToJobDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [pending, setPending] = useState<string | null>(null)

  const filtered = candidates.filter(
    (c) =>
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email?.toLowerCase().includes(search.toLowerCase()) ?? false)
  )

  async function handleAdd(candidateId: string) {
    setPending(candidateId)
    try {
      const result = await addCandidateToJobAction({ job_id: jobId, candidate_id: candidateId })
      if (result.success) {
        toast.success("Candidato adicionado ao pipeline.")
        router.refresh()
        setOpen(false)
      } else {
        toast.error(result.error ?? "Erro ao adicionar candidato.")
      }
    } finally {
      setPending(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setSearch("") }}>
      <DialogTrigger
        render={<Button variant="outline" />}
      >
        <UserPlus className="mr-2 h-4 w-4" />
        Adicionar candidato
      </DialogTrigger>

      <DialogContent className="sm:max-w-md p-0">
        <DialogHeader className="bg-[#1B2165] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-bold">Adicionar candidato à vaga</DialogTitle>
        </DialogHeader>

        <div className="px-6 pt-4 pb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
            <Input
              placeholder="Buscar no banco de talentos…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="max-h-72 overflow-y-auto space-y-1">
            {candidates.length === 0 ? (
              <p className="text-sm text-[#6B7280] text-center py-6">
                Nenhum candidato no banco de talentos.{" "}
                <Link href="/candidatos" className="text-[#1B2165] hover:underline">
                  Cadastrar candidato
                </Link>
              </p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-[#6B7280] text-center py-6">
                Nenhum candidato encontrado
              </p>
            ) : (
              filtered.map((c) => {
                const isLinked = linkedCandidateIds.includes(c.id)
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-[#F4F5F9] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <div className="h-8 w-8 flex-shrink-0 rounded-full bg-[#1B2165]/10 flex items-center justify-center text-xs font-bold text-[#1B2165]">
                        {c.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1B2165] truncate">{c.full_name}</p>
                        {c.role_current && (
                          <p className="text-xs text-[#6B7280] truncate">{c.role_current}</p>
                        )}
                      </div>
                    </div>
                    {isLinked ? (
                      <span className="text-xs text-[#6B7280] flex-shrink-0">No pipeline</span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-shrink-0 h-7 px-2 text-xs"
                        disabled={pending === c.id}
                        onClick={() => handleAdd(c.id)}
                      >
                        {pending === c.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          "Adicionar"
                        )}
                      </Button>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
