"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2, Plus, Pencil } from "lucide-react"

import { createJobAction, updateJobAction } from "@/lib/actions/jobs"
import type { JobWithClient, JobStatus, JobType, LeadershipLevel, Client } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const STATUS_OPTIONS: { value: JobStatus; label: string }[] = [
  { value: "aberta", label: "Aberta" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "pausada", label: "Pausada" },
  { value: "concluida", label: "Concluída" },
  { value: "cancelada", label: "Cancelada" },
]

const LEADERSHIP_OPTIONS: { value: LeadershipLevel; label: string }[] = [
  { value: "gerente", label: "Gerente" },
  { value: "diretor", label: "Diretor" },
  { value: "ceo", label: "CEO" },
  { value: "outro", label: "Outro" },
]

const jobSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  client_id: z.string().min(1, "Cliente é obrigatório"),
  type: z.enum(["nova", "reposicao"]),
  status: z.enum(["aberta", "em_andamento", "pausada", "concluida", "cancelada"]),
  is_strategic: z.boolean(),
  leadership_level: z.enum(["gerente", "diretor", "ceo", "outro"]).optional(),
  responsible_name: z.string().optional(),
  responsible_role: z.string().optional(),
  // Briefing
  salary_range: z.string().optional(),
  benefits: z.string().optional(),
  expectations: z.string().optional(),
  mission_vision_values: z.string().optional(),
  job_description: z.string().optional(),
})

type JobFormValues = z.infer<typeof jobSchema>

interface JobDialogProps {
  job?: JobWithClient
  defaultClientId?: string
  clients: Pick<Client, "id" | "name">[]
  onSuccess: () => void
  triggerLabel?: string
}

export function JobDialog({
  job,
  defaultClientId,
  clients,
  onSuccess,
  triggerLabel,
}: JobDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const isEditing = !!job

  const defaultValues: JobFormValues = {
    title: job?.title ?? "",
    client_id: job?.client_id ?? defaultClientId ?? "",
    type: job?.type ?? "nova",
    status: job?.status ?? "aberta",
    is_strategic: job?.is_strategic ?? false,
    leadership_level: job?.leadership_level ?? undefined,
    responsible_name: job?.responsible_name ?? "",
    responsible_role: job?.responsible_role ?? "",
    salary_range: job?.salary_range ?? "",
    benefits: job?.benefits ?? "",
    expectations: job?.expectations ?? "",
    mission_vision_values: job?.mission_vision_values ?? "",
    job_description: job?.job_description ?? "",
  }

  const form = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues,
  })

  const isStrategic = form.watch("is_strategic")

  function handleOpenChange(next: boolean) {
    if (!next) form.reset(defaultValues)
    setOpen(next)
  }

  async function onSubmit(values: JobFormValues) {
    setIsPending(true)
    try {
      const payload = {
        ...values,
        leadership_level: values.is_strategic ? (values.leadership_level ?? null) : null,
        responsible_name: values.responsible_name || null,
        responsible_role: values.responsible_role || null,
        salary_range: values.salary_range || null,
        benefits: values.benefits || null,
        expectations: values.expectations || null,
        mission_vision_values: values.mission_vision_values || null,
        job_description: values.job_description || null,
      }

      const result = isEditing
        ? await updateJobAction(job.id, payload)
        : await createJobAction(payload as Parameters<typeof createJobAction>[0])

      if (result.success) {
        toast.success(isEditing ? "Vaga atualizada." : "Vaga criada.")
        setOpen(false)
        onSuccess()
      } else {
        toast.error(result.error ?? "Erro ao salvar vaga.")
      }
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          isEditing ? (
            <Button variant="outline" size="sm" className="h-7 px-2 text-xs" />
          ) : (
            <Button />
          )
        }
      >
        {isEditing ? (
          <>
            <Pencil className="mr-1 h-3 w-3" />
            {triggerLabel ?? "Editar"}
          </>
        ) : (
          <>
            <Plus className="mr-2 h-4 w-4" />
            {triggerLabel ?? "Nova vaga"}
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="bg-[#1B2165] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-bold">
            {isEditing ? "Editar vaga" : "Nova vaga"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="px-6 pt-5 pb-6 space-y-6">

            {/* ── Seção 1: Dados da vaga ── */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest">
                Dados da vaga
              </p>

              {/* Título */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Título <span className="text-[#DC2626]">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Analista de RH Sênior" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Cliente */}
              <FormField
                control={form.control}
                name="client_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Cliente <span className="text-[#DC2626]">*</span>
                    </FormLabel>
                    <Select
                      defaultValue={field.value || undefined}
                      onValueChange={(v) => field.onChange(v ?? "")}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecione o cliente" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clients.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Tipo */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de vaga</FormLabel>
                    <div className="flex gap-3 pt-1">
                      {(["nova", "reposicao"] as JobType[]).map((t) => (
                        <label
                          key={t}
                          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                            field.value === t
                              ? "border-[#1B2165] bg-[#1B2165] text-white"
                              : "border-[#1B2165]/30 bg-[#E2E4EF] text-[#1B2165] hover:bg-[#D8DAE5] hover:text-[#1B2165]"
                          }`}
                        >
                          <input
                            type="radio"
                            className="sr-only"
                            value={t}
                            checked={field.value === t}
                            onChange={() => field.onChange(t)}
                          />
                          {t === "nova" ? "Nova" : "Reposição"}
                          {t === "reposicao" && field.value === "reposicao" && (
                            <span className="ml-1 rounded-full bg-[#16A34A]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#16A34A]">
                              sem custo
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Estratégica */}
              <FormField
                control={form.control}
                name="is_strategic"
                render={({ field }) => (
                  <FormItem>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#E2E4EF] px-4 py-3 hover:border-[#1B2165]/40 transition-colors">
                      <div
                        className={`h-4 w-4 flex-shrink-0 rounded border-2 flex items-center justify-center transition-colors ${
                          field.value
                            ? "border-[#1B2165] bg-[#1B2165]"
                            : "border-[#E2E4EF]"
                        }`}
                      >
                        {field.value && (
                          <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 12 12">
                            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                      <div>
                        <p className="text-sm font-medium text-[#1B2165]">Vaga estratégica</p>
                        <p className="text-xs text-[#6B7280]">
                          Requer avaliação de perfil (DISC, Big Five, etc.)
                        </p>
                      </div>
                    </label>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Nível de liderança (condicional) */}
              {isStrategic && (
                <FormField
                  control={form.control}
                  name="leadership_level"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nível de liderança</FormLabel>
                      <Select
                        defaultValue={field.value ?? undefined}
                        onValueChange={(v) => field.onChange((v as LeadershipLevel) ?? undefined)}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecione o nível" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LEADERSHIP_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      defaultValue={field.value}
                      onValueChange={(v) => field.onChange(v as JobStatus)}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STATUS_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Responsável */}
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="responsible_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do responsável</FormLabel>
                      <FormControl>
                        <Input placeholder="João Silva" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="responsible_role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cargo do responsável</FormLabel>
                      <FormControl>
                        <Input placeholder="Gerente de RH" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-[#E2E4EF]" />

            {/* ── Seção 2: Briefing ── */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#1B2165] uppercase tracking-widest">
                Briefing
              </p>

              {/* Faixa salarial */}
              <FormField
                control={form.control}
                name="salary_range"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Faixa salarial</FormLabel>
                    <FormControl>
                      <Input placeholder="R$ 5.000 – R$ 7.000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Benefícios */}
              <FormField
                control={form.control}
                name="benefits"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Benefícios</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="VR, VT, plano de saúde, home office…"
                        className="resize-none"
                        rows={2}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Expectativas */}
              <FormField
                control={form.control}
                name="expectations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O que espera do candidato</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Experiência mínima, habilidades técnicas, soft skills…"
                        className="resize-none"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* MVV */}
              <FormField
                control={form.control}
                name="mission_vision_values"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Missão, Visão e Valores</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Cultura da empresa para fit cultural…"
                        className="resize-none"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Descritivo da vaga */}
              <FormField
                control={form.control}
                name="job_description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descritivo da vaga</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descrição completa da vaga gerada a partir do briefing…"
                        className="resize-none"
                        rows={5}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-[#E2E4EF]">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
