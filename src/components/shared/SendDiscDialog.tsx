"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, Send } from "lucide-react"
import { toast } from "sonner"
import { sendDiscAction } from "@/lib/actions/disc"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Input } from "@/components/ui/input"

const sendDiscSchema = z.object({
  candidate_email: z
    .string()
    .trim()
    .min(1, "Informe o e-mail do candidato.")
    .email("E-mail inválido."),
})

type SendDiscFormValues = z.infer<typeof sendDiscSchema>

interface SendDiscDialogProps {
  candidateId: string
  candidateName: string
  candidateEmail: string | null
  jobId?: string | null
  jobCandidateId?: string | null
  jobTitle?: string | null
  triggerLabel?: string
  triggerVariant?: "default" | "outline"
  triggerSize?: "default" | "sm"
  className?: string
  onSuccess?: () => void
}

export function SendDiscDialog({
  candidateId,
  candidateName,
  candidateEmail,
  jobId,
  jobCandidateId,
  jobTitle,
  triggerLabel = "Enviar DISC",
  triggerVariant = "outline",
  triggerSize = "sm",
  className,
  onSuccess,
}: SendDiscDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const form = useForm<SendDiscFormValues>({
    resolver: zodResolver(sendDiscSchema),
    defaultValues: {
      candidate_email: candidateEmail ?? "",
    },
  })

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      form.reset({ candidate_email: candidateEmail ?? "" })
    }

    setOpen(nextOpen)
  }

  async function onSubmit(values: SendDiscFormValues) {
    setIsPending(true)

    try {
      const result = await sendDiscAction({
        candidate_id: candidateId,
        job_id: jobId,
        job_candidate_id: jobCandidateId,
        candidate_email: values.candidate_email,
        candidate_name: candidateName,
      })

      if (!result.success) {
        toast.error(result.error ?? "Erro ao enviar DISC.")
        return
      }

      toast.success(`DISC enviado para ${values.candidate_email}`)
      setOpen(false)
      router.refresh()
      onSuccess?.()
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant={triggerVariant}
            size={triggerSize}
            className={className}
          />
        }
      >
        <Send className="h-3.5 w-3.5" />
        {triggerLabel}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md p-0">
        <DialogHeader className="bg-[#1B2165] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-bold">
            Enviar avaliação DISC
          </DialogTitle>
          <DialogDescription className="text-white/70">
            Confirme os dados do candidato antes do envio.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="px-6 pt-5 pb-6 space-y-4">
            <div className="rounded-xl border border-[#E2E4EF] bg-[#F4F5F9] px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#1B2165]">
                Candidato
              </p>
              <p className="mt-1 text-sm font-medium text-[#1B2165]">
                {candidateName}
              </p>
              {jobTitle && (
                <p className="mt-1 text-xs text-[#6B7280]">
                  Vaga vinculada: {jobTitle}
                </p>
              )}
            </div>

            <FormField
              control={form.control}
              name="candidate_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail de envio</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="candidato@email.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="rounded-xl border border-[#E2E4EF] bg-[#FFFFFF] px-4 py-3 text-sm text-[#6B7280]">
              O link fica disponível por 7 dias e salva o resultado automaticamente no histórico.
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                "Enviar DISC"
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
