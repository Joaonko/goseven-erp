"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import type { JobWithClient } from "@/types"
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

interface AddToJobDialogProps {
  candidateId: string
  jobs: JobWithClient[]
  linkedJobIds: string[]
}

export function AddToJobDialog({ candidateId, jobs, linkedJobIds }: AddToJobDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [pending, setPending] = useState<string | null>(null)

  const activeJobs = jobs.filter(
    (j) => j.status !== "cancelada" && j.status !== "concluida"
  )

  const filtered = activeJobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.client.name.toLowerCase().includes(search.toLowerCase())
  )

  async function handleAdd(jobId: string) {
    setPending(jobId)
    try {
      const result = await addCandidateToJobAction({ job_id: jobId, candidate_id: candidateId })
      if (result.success) {
        toast.success("Candidato adicionado à vaga.")
        router.refresh()
        setOpen(false)
      } else {
        toast.error(result.error ?? "Erro ao vincular candidato.")
      }
    } finally {
      setPending(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setSearch("") }}>
      <DialogTrigger
        render={<Button />}
      >
        <Plus className="mr-2 h-4 w-4" />
        Adicionar a uma vaga
      </DialogTrigger>

      <DialogContent className="sm:max-w-md p-0">
        <DialogHeader className="bg-[#1B2165] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-bold">Adicionar a uma vaga</DialogTitle>
        </DialogHeader>

        <div className="px-6 pt-4 pb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
            <Input
              placeholder="Buscar vaga ou empresa…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="max-h-72 overflow-y-auto space-y-1">
            {filtered.length === 0 ? (
              <p className="text-sm text-[#6B7280] text-center py-6">
                Nenhuma vaga encontrada
              </p>
            ) : (
              filtered.map((job) => {
                const isLinked = linkedJobIds.includes(job.id)
                return (
                  <div
                    key={job.id}
                    className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-[#F4F5F9] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1B2165] truncate">{job.title}</p>
                      <p className="text-xs text-[#6B7280]">{job.client.name}</p>
                    </div>
                    {isLinked ? (
                      <span className="text-xs text-[#6B7280] flex-shrink-0">
                        Já vinculado
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-shrink-0 h-7 px-2 text-xs"
                        disabled={pending === job.id}
                        onClick={() => handleAdd(job.id)}
                      >
                        {pending === job.id ? (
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
