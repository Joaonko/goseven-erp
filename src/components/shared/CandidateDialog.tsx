"use client"

import { useState, useRef, KeyboardEvent } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2, Plus, Pencil, X } from "lucide-react"

import { createCandidateAction, updateCandidateAction } from "@/lib/actions/candidates"
import type { Candidate } from "@/types"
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

const candidateSchema = z.object({
  full_name: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email("E-mail inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  linkedin_url: z.string().optional(),
  role_current: z.string().optional(),
  company_current: z.string().optional(),
  salary_expectation: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
})

type CandidateFormValues = z.infer<typeof candidateSchema>

interface CandidateDialogProps {
  candidate?: Candidate
  onSuccess: () => void
  triggerLabel?: string
}

export function CandidateDialog({ candidate, onSuccess, triggerLabel }: CandidateDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [tags, setTags] = useState<string[]>(candidate?.tags ?? [])
  const [tagInput, setTagInput] = useState("")
  const tagInputRef = useRef<HTMLInputElement>(null)
  const isEditing = !!candidate

  const defaultValues: CandidateFormValues = {
    full_name: candidate?.full_name ?? "",
    email: candidate?.email ?? "",
    phone: candidate?.phone ?? "",
    linkedin_url: candidate?.linkedin_url ?? "",
    role_current: candidate?.role_current ?? "",
    company_current: candidate?.company_current ?? "",
    salary_expectation: candidate?.salary_expectation ?? "",
    location: candidate?.location ?? "",
    notes: candidate?.notes ?? "",
  }

  const form = useForm<CandidateFormValues>({
    resolver: zodResolver(candidateSchema),
    defaultValues,
  })

  function handleOpenChange(next: boolean) {
    if (!next) {
      form.reset(defaultValues)
      setTags(candidate?.tags ?? [])
      setTagInput("")
    }
    setOpen(next)
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      const tag = tagInput.trim()
      if (tag && !tags.includes(tag)) {
        setTags((prev) => [...prev, tag])
      }
      setTagInput("")
    } else if (e.key === "Backspace" && tagInput === "" && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1))
    }
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag))
  }

  async function onSubmit(values: CandidateFormValues) {
    setIsPending(true)
    try {
      const payload = {
        full_name: values.full_name,
        email: values.email || null,
        phone: values.phone || null,
        linkedin_url: values.linkedin_url || null,
        role_current: values.role_current || null,
        company_current: values.company_current || null,
        salary_expectation: values.salary_expectation || null,
        location: values.location || null,
        resume_url: null,
        notes: values.notes || null,
        tags,
      }

      const result = isEditing
        ? await updateCandidateAction(candidate.id, payload)
        : await createCandidateAction(payload)

      if (result.success) {
        toast.success(isEditing ? "Candidato atualizado." : "Candidato cadastrado.")
        setOpen(false)
        onSuccess()
      } else {
        toast.error(result.error ?? "Erro ao salvar candidato.")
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
            {triggerLabel ?? "Novo candidato"}
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="bg-[#1B2165] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-bold">
            {isEditing ? "Editar candidato" : "Novo candidato"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="px-6 pt-5 pb-6 space-y-4">

            {/* Nome */}
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Nome completo <span className="text-[#DC2626]">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Maria da Silva" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email + Telefone */}
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="maria@email.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      <Input placeholder="(11) 99999-9999" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* LinkedIn */}
            <FormField
              control={form.control}
              name="linkedin_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>LinkedIn</FormLabel>
                  <FormControl>
                    <Input placeholder="linkedin.com/in/mariasilva" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Cargo + Empresa */}
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="role_current"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cargo atual</FormLabel>
                    <FormControl>
                      <Input placeholder="Analista de RH" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company_current"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Empresa atual</FormLabel>
                    <FormControl>
                      <Input placeholder="Empresa XYZ" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Pretensão + Localização */}
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="salary_expectation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pretensão salarial</FormLabel>
                    <FormControl>
                      <Input placeholder="R$ 6.000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Localização</FormLabel>
                    <FormControl>
                      <Input placeholder="São Paulo, SP" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Tags */}
            <div>
              <label className="text-sm font-medium text-[#1B2165] block mb-1.5">
                Tags
              </label>
              <div
                className="flex flex-wrap gap-1.5 min-h-[38px] rounded-lg border border-[#E2E4EF] px-3 py-2 focus-within:ring-1 focus-within:ring-[#1B2165]/40 cursor-text"
                onClick={() => tagInputRef.current?.focus()}
              >
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1B2165]/10 text-[#1B2165] px-2 py-0.5 text-xs font-medium"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeTag(tag) }}
                      className="hover:text-[#DC2626] transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  ref={tagInputRef}
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder={tags.length === 0 ? "Ex: sênior, tech, remoto… (Enter para adicionar)" : ""}
                  className="flex-1 min-w-[160px] bg-transparent text-sm outline-none placeholder:text-[#6B7280]/60"
                />
              </div>
              <p className="text-xs text-[#6B7280] mt-1">
                Pressione Enter para adicionar uma tag
              </p>
            </div>

            {/* Observações */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Perfil, pontos de atenção, contexto…"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
