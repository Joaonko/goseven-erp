"use client"

import Link from "next/link"
import { useEffect, useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  ChartColumn,
  Mail,
  Phone,
  Link2,
  MapPin,
  DollarSign,
  MessageSquare,
} from "lucide-react"
import { toast } from "sonner"
import type {
  JobCandidate,
  Candidate,
  CandidateStage,
  DiscAssessmentWithRelations,
  CandidateNote,
  NoteStage,
} from "@/types"
import {
  updateCandidateStageAction,
  updateJobCandidateAction,
} from "@/lib/actions/candidates"
import { listNotesAction, addNoteAction } from "@/lib/actions/notes"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { DiscResultCard } from "@/components/shared/DiscResultCard"
import { SendDiscDialog } from "@/components/shared/SendDiscDialog"
import { Skeleton } from "@/components/ui/skeleton"

const STAGE_OPTIONS: Array<{
  value: CandidateStage
  label: string
  dotClass: string
  badgeClass: string
}> = [
  {
    value: "curriculo",
    label: "Currículo",
    dotClass: "bg-[#6B7280]",
    badgeClass: "bg-[#E2E4EF] text-[#1B2165] border-[#1B2165]/20",
  },
  {
    value: "entrevista",
    label: "Entrevista",
    dotClass: "bg-blue-500",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    value: "teste",
    label: "Teste",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    value: "parecer",
    label: "Parecer",
    dotClass: "bg-purple-500",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    value: "finalista",
    label: "Finalista",
    dotClass: "bg-orange-500",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  {
    value: "contratado",
    label: "Contratado",
    dotClass: "bg-[#16A34A]",
    badgeClass: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20",
  },
  {
    value: "reprovado",
    label: "Reprovado",
    dotClass: "bg-[#DC2626]",
    badgeClass: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
  },
]

const NOTE_TABS: Array<{
  key: NoteStage
  label: string
  placeholder: string
}> = [
  {
    key: "entrevista",
    label: "Entrevista",
    placeholder: "Registre impressões, perguntas relevantes e pontos observados na entrevista.",
  },
  {
    key: "teste",
    label: "Teste",
    placeholder: "Anote resultado, critérios avaliados e interpretação do teste.",
  },
  {
    key: "parecer",
    label: "Parecer Final",
    placeholder: "Consolide o parecer final com recomendação e próximos passos.",
  },
]

interface CandidateStageSheetProps {
  jc: JobCandidate & { candidate: Candidate }
  jobId: string
  jobTitle: string
  discAssessments: DiscAssessmentWithRelations[]
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function formatDateTime(date: string) {
  return new Date(date).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function CandidateStageSheet({
  jc,
  jobId,
  jobTitle,
  discAssessments,
}: CandidateStageSheetProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [stage, setStage] = useState<CandidateStage>(jc.stage)
  const [activeTab, setActiveTab] = useState<NoteStage>("entrevista")

  // Notes feed
  const [notesList, setNotesList] = useState<CandidateNote[]>([])
  const [notesLoading, setNotesLoading] = useState(false)
  const [notesLoaded, setNotesLoaded] = useState(false)
  const [newNoteContent, setNewNoteContent] = useState("")
  const [isAddingNote, startAddingNote] = useTransition()

  // Rejection reason
  const [rejectionReason, setRejectionReason] = useState(jc.rejection_reason ?? "")
  const [savedRejectionReason, setSavedRejectionReason] = useState(jc.rejection_reason ?? "")
  const [isRejectionSaving, setIsRejectionSaving] = useState(false)

  const [infoOpen, setInfoOpen] = useState(false)
  const [stagePending, setStagePending] = useState(false)

  // DISC: only the most recent assessment for this candidate+job combo
  const latestDiscAssessment = discAssessments[0] ?? null

  const stageMeta = useMemo(
    () => STAGE_OPTIONS.find((option) => option.value === stage) ?? STAGE_OPTIONS[0],
    [stage]
  )

  const isRejectionDirty = rejectionReason !== savedRejectionReason

  // Lazy-load notes when sheet opens
  useEffect(() => {
    if (open && !notesLoaded) {
      setNotesLoading(true)
      listNotesAction({ job_candidate_id: jc.id }).then((data) => {
        setNotesList(data)
        setNotesLoaded(true)
        setNotesLoading(false)
      })
    }
  }, [open, notesLoaded, jc.id])

  const activeTabNotes = notesList.filter((n) => n.stage === activeTab)

  async function handleStageChange(nextStage: string | null) {
    if (!nextStage || nextStage === stage) return

    const previousStage = stage
    const castStage = nextStage as CandidateStage
    setStage(castStage)
    setStagePending(true)

    const result = await updateCandidateStageAction({
      id: jc.id,
      stage: castStage,
      jobId,
      candidateId: jc.candidate_id,
    })

    if (result.success) {
      toast.success("Etapa atualizada.")
      router.refresh()
    } else {
      setStage(previousStage)
      toast.error(result.error ?? "Erro ao atualizar etapa.")
    }

    setStagePending(false)
  }

  async function handleReprove() {
    if (stage === "reprovado") return
    await handleStageChange("reprovado")
  }

  function handleAddNote() {
    if (!newNoteContent.trim()) return
    startAddingNote(async () => {
      const result = await addNoteAction({
        job_candidate_id: jc.id,
        stage: activeTab,
        content: newNoteContent.trim(),
      })

      if (result.success && result.note) {
        setNotesList((prev) => [...prev, result.note!])
        setNewNoteContent("")
        router.refresh()
      } else {
        toast.error(result.error ?? "Erro ao adicionar nota.")
      }
    })
  }

  async function handleSaveRejectionReason() {
    setIsRejectionSaving(true)

    const result = await updateJobCandidateAction(
      jc.id,
      { rejection_reason: rejectionReason || null },
      jobId,
      jc.candidate_id
    )

    if (result.success) {
      setSavedRejectionReason(rejectionReason)
      toast.success("Motivo de reprovação salvo.")
      router.refresh()
    } else {
      toast.error(result.error ?? "Erro ao salvar motivo.")
    }

    setIsRejectionSaving(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button className="flex-1 text-left" />
        }
      >
        <div className="flex items-center gap-2.5 w-full">
          <div className="h-7 w-7 flex-shrink-0 rounded-full bg-[#1B2165]/10 flex items-center justify-center text-xs font-bold text-[#1B2165]">
            {jc.candidate.full_name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#1B2165] truncate">
              {jc.candidate.full_name}
            </p>
            {jc.candidate.role_current && (
              <p className="text-xs text-[#6B7280] truncate">
                {jc.candidate.role_current}
              </p>
            )}
          </div>
        </div>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full sm:w-[420px] sm:max-w-[420px] overflow-y-auto p-0 bg-white text-[#1B2165] border-l border-[#E2E4EF]"
      >
        {/* Dark header */}
        <div className="bg-[#1B2165] p-5 pr-14">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 flex-shrink-0 rounded-full bg-white/15 flex items-center justify-center text-base font-bold text-white">
                {jc.candidate.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <SheetTitle className="text-white font-bold text-base truncate">
                  {jc.candidate.full_name}
                </SheetTitle>
                <p className="mt-0.5 text-sm text-white/70 truncate">
                  {jc.candidate.role_current ?? "Cargo atual não informado"}
                </p>
              </div>
            </div>

            <Link
              href={`/candidatos/${jc.candidate_id}`}
              className="text-xs font-medium text-white/60 hover:text-white whitespace-nowrap"
            >
              Ver perfil →
            </Link>
          </div>
        </div>

        <div className="bg-white">
          {/* Stage section */}
          <section className="p-5 space-y-4">
            <p className="text-xs uppercase tracking-wider text-[#6B7280]">
              Etapa Atual
            </p>

            <Select value={stage} onValueChange={handleStageChange}>
              <SelectTrigger
                className="w-full h-10 border-[#E2E4EF] bg-white text-[#1B2165] hover:bg-[#F4F5F9]"
                disabled={stagePending}
              >
                <span className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${stageMeta.dotClass}`} />
                  <span>{stageMeta.label}</span>
                  {stagePending && <Loader2 className="h-4 w-4 animate-spin text-[#6B7280]" />}
                </span>
              </SelectTrigger>
              <SelectContent className="bg-white text-[#1B2165]">
                {STAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${option.dotClass}`} />
                      <span>{option.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex justify-end">
              <Button
                size="sm"
                variant="outline"
                className="border-[#DC2626]/30 text-[#DC2626] hover:bg-[#DC2626]/5"
                onClick={handleReprove}
                disabled={stagePending || stage === "reprovado"}
              >
                Reprovar
              </Button>
            </div>

            {stage === "reprovado" && (
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-[#6B7280]">
                  Motivo da Reprovação
                </p>
                <Textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Descreva o motivo da reprovação."
                  className="min-h-24 border-[#E2E4EF] bg-[#F4F5F9] text-[#1B2165] placeholder:text-[#6B7280]/70"
                />
                {isRejectionDirty && (
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      onClick={handleSaveRejectionReason}
                      disabled={isRejectionSaving}
                    >
                      {isRejectionSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Salvando...
                        </>
                      ) : (
                        "Salvar"
                      )}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>

          <Separator className="bg-[#E2E4EF]" />

          {/* DISC section */}
          <section className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ChartColumn className="h-4 w-4 text-[#1B2165]" />
              <p className="text-xs uppercase tracking-wider text-[#6B7280]">
                DISC
              </p>
            </div>

            {!latestDiscAssessment ? (
              <div className="flex justify-center">
                <SendDiscDialog
                  candidateId={jc.candidate_id}
                  candidateName={jc.candidate.full_name}
                  candidateEmail={jc.candidate.email}
                  jobId={jobId}
                  jobCandidateId={jc.id}
                  jobTitle={jobTitle}
                  triggerLabel="Enviar DISC"
                  triggerVariant="outline"
                  triggerSize="default"
                />
              </div>
            ) : latestDiscAssessment.status === "concluido" ? (
              <div className="space-y-3">
                <DiscResultCard assessment={latestDiscAssessment} className="bg-[#F4F5F9]" />
                <div className="flex justify-end">
                  <SendDiscDialog
                    candidateId={jc.candidate_id}
                    candidateName={jc.candidate.full_name}
                    candidateEmail={jc.candidate.email}
                    jobId={jobId}
                    jobCandidateId={jc.id}
                    jobTitle={jobTitle}
                    triggerLabel="Reaplicar DISC"
                    triggerVariant="outline"
                    triggerSize="sm"
                    className="border-slate-300 text-slate-500 hover:bg-slate-50"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E2E4EF] bg-[#F4F5F9] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={
                      latestDiscAssessment.status === "expirado"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }
                  >
                    {latestDiscAssessment.status === "expirado"
                      ? "DISC Expirado"
                      : "Aguardando resposta"}
                  </Badge>
                  <span className="text-xs text-[#6B7280]">
                    Enviado em {formatDate(latestDiscAssessment.sent_at)}
                  </span>
                </div>

                <div className="mt-3">
                  <SendDiscDialog
                    candidateId={jc.candidate_id}
                    candidateName={jc.candidate.full_name}
                    candidateEmail={jc.candidate.email}
                    jobId={jobId}
                    jobCandidateId={jc.id}
                    jobTitle={jobTitle}
                    triggerLabel="Reenviar"
                    triggerVariant="outline"
                    triggerSize="sm"
                  />
                </div>
              </div>
            )}
          </section>

          <Separator className="bg-[#E2E4EF]" />

          {/* Notes feed section */}
          <section className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#1B2165]" />
              <p className="text-xs uppercase tracking-wider text-[#6B7280]">
                Notas
              </p>
            </div>

            {/* Tab pills */}
            <div className="grid grid-cols-3 gap-2">
              {NOTE_TABS.map((tab) => {
                const isActive = activeTab === tab.key
                const hasNotes = notesList.some((n) => n.stage === tab.key)

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={
                      isActive
                        ? "relative rounded-full border border-[#1B2165] bg-[#1B2165] px-3 py-2 text-xs font-medium text-white transition-colors"
                        : "relative rounded-full border border-[#1B2165]/30 bg-[#E2E4EF] px-3 py-2 text-xs font-medium text-[#1B2165] transition-colors hover:bg-[#D8DAE5]"
                    }
                  >
                    {tab.label}
                    {hasNotes && (
                      <span
                        aria-label="Possui notas"
                        className={
                          isActive
                            ? "absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-white"
                            : "absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#1B2165]"
                        }
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Notes list */}
            <div className="space-y-2">
              {notesLoading ? (
                <div className="space-y-2" aria-label="Carregando notas">
                  <Skeleton className="h-16 w-full rounded-lg bg-[#E2E4EF]" />
                  <Skeleton className="h-16 w-full rounded-lg bg-[#E2E4EF]" />
                </div>
              ) : activeTabNotes.length === 0 ? (
                <p className="text-xs text-[#6B7280] text-center py-3">
                  Nenhuma nota nesta etapa ainda.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {activeTabNotes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-lg border border-[#E2E4EF] bg-[#F4F5F9] p-3"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-medium text-[#1B2165]">
                          {note.author?.full_name ?? "Usuário"}
                        </span>
                        <span className="text-xs text-[#6B7280] whitespace-nowrap">
                          {formatDateTime(note.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-[#1B2165] whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* New note input */}
            <div className="space-y-2">
              <Textarea
                value={newNoteContent}
                onChange={(event) => setNewNoteContent(event.target.value)}
                placeholder={NOTE_TABS.find((t) => t.key === activeTab)?.placeholder}
                className="min-h-24 border-[#E2E4EF] bg-[#F4F5F9] text-[#1B2165] placeholder:text-[#6B7280]/70"
                disabled={isAddingNote}
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={handleAddNote}
                  disabled={!newNoteContent.trim() || isAddingNote}
                >
                  {isAddingNote ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Adicionando...
                    </>
                  ) : (
                    "Adicionar nota"
                  )}
                </Button>
              </div>
            </div>
          </section>

          <Separator className="bg-[#E2E4EF]" />

          {/* Candidate info accordion */}
          <section className="p-5 space-y-4">
            <button
              type="button"
              onClick={() => setInfoOpen((prev) => !prev)}
              className="flex w-full items-center justify-between text-left"
            >
              <p className="text-xs uppercase tracking-wider text-[#6B7280]">
                Informações do Candidato
              </p>
              {infoOpen ? (
                <ChevronUp className="h-4 w-4 text-[#6B7280]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#6B7280]" />
              )}
            </button>

            {infoOpen && (
              <div className="space-y-3 rounded-2xl border border-[#E2E4EF] bg-[#F4F5F9] p-4">
                {jc.candidate.email && (
                  <div className="flex items-start gap-2 text-sm text-[#1B2165]">
                    <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#6B7280]" />
                    <a href={`mailto:${jc.candidate.email}`} className="hover:underline">
                      {jc.candidate.email}
                    </a>
                  </div>
                )}
                {jc.candidate.phone && (
                  <div className="flex items-start gap-2 text-sm text-[#1B2165]">
                    <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#6B7280]" />
                    <span>{jc.candidate.phone}</span>
                  </div>
                )}
                {jc.candidate.linkedin_url && (
                  <div className="flex items-start gap-2 text-sm text-[#1B2165]">
                    <Link2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#6B7280]" />
                    <a
                      href={
                        jc.candidate.linkedin_url.startsWith("http")
                          ? jc.candidate.linkedin_url
                          : `https://${jc.candidate.linkedin_url}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all hover:underline"
                    >
                      {jc.candidate.linkedin_url}
                    </a>
                  </div>
                )}
                {jc.candidate.salary_expectation && (
                  <div className="flex items-start gap-2 text-sm text-[#1B2165]">
                    <DollarSign className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#6B7280]" />
                    <span>{jc.candidate.salary_expectation}</span>
                  </div>
                )}
                {jc.candidate.location && (
                  <div className="flex items-start gap-2 text-sm text-[#1B2165]">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#6B7280]" />
                    <span>{jc.candidate.location}</span>
                  </div>
                )}
                {!jc.candidate.email &&
                  !jc.candidate.phone &&
                  !jc.candidate.linkedin_url &&
                  !jc.candidate.salary_expectation &&
                  !jc.candidate.location && (
                    <p className="text-sm text-[#6B7280]">
                      Nenhuma informação adicional cadastrada.
                    </p>
                  )}
              </div>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  )
}
