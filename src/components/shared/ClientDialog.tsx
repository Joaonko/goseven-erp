"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2, Plus, Pencil } from "lucide-react"

import { createClientAction, updateClientAction } from "@/lib/actions/clients"
import type { Client, ClientSize } from "@/types"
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

const SERVICES_OPTIONS = [
  "Recrutamento e Seleção",
  "Consultoria em RH",
  "Treinamento",
  "Outros",
]

const SIZE_LABELS: Record<ClientSize, string> = {
  micro: "Micro",
  pequena: "Pequena",
  media: "Média",
  grande: "Grande",
}

const clientSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  segment: z.string().optional(),
  size: z.enum(["micro", "pequena", "media", "grande"]).optional(),
  services: z.array(z.string()),
  notes: z.string().optional(),
})

type ClientFormValues = z.infer<typeof clientSchema>

interface ClientDialogProps {
  client?: Client
  onSuccess: () => void
}

export function ClientDialog({ client, onSuccess }: ClientDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const isEditing = !!client

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: client?.name ?? "",
      segment: client?.segment ?? "",
      size: client?.size ?? undefined,
      services: client?.services ?? [],
      notes: client?.notes ?? "",
    },
  })

  function handleOpenChange(next: boolean) {
    if (!next) {
      form.reset({
        name: client?.name ?? "",
        segment: client?.segment ?? "",
        size: client?.size ?? undefined,
        services: client?.services ?? [],
        notes: client?.notes ?? "",
      })
    }
    setOpen(next)
  }

  async function onSubmit(values: ClientFormValues) {
    setIsPending(true)
    try {
      const payload = {
        name: values.name,
        segment: values.segment,
        size: values.size,
        services: values.services,
        notes: values.notes,
      }

      const result = isEditing
        ? await updateClientAction(client.id, payload)
        : await createClientAction(payload)

      if (result.success) {
        toast.success(isEditing ? "Cliente atualizado." : "Cliente criado.")
        setOpen(false)
        onSuccess()
      } else {
        toast.error(result.error ?? "Erro ao salvar cliente.")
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
            <Button variant="outline" />
          ) : (
            <Button />
          )
        }
      >
        {isEditing ? (
          <>
            <Pencil className="mr-2 h-4 w-4" />
            Editar
          </>
        ) : (
          <>
            <Plus className="mr-2 h-4 w-4" />
            Novo cliente
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="bg-[#1B2165] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-bold">
            {isEditing ? "Editar cliente" : "Novo cliente"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-6 pt-5 pb-6">
            {/* Nome */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Nome <span className="text-[#DC2626]">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Empresa ABC Ltda." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Segmento */}
            <FormField
              control={form.control}
              name="segment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Segmento</FormLabel>
                  <FormControl>
                    <Input placeholder="Tecnologia, Saúde, Varejo…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Porte */}
            <FormField
              control={form.control}
              name="size"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Porte</FormLabel>
                  <Select
                    defaultValue={field.value}
                    onValueChange={(value) =>
                      field.onChange(value as ClientSize)
                    }
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o porte" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(Object.entries(SIZE_LABELS) as [ClientSize, string][]).map(
                        ([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Serviços */}
            <FormField
              control={form.control}
              name="services"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Serviços contratados</FormLabel>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {SERVICES_OPTIONS.map((service) => {
                      const checked = field.value.includes(service)
                      return (
                        <label
                          key={service}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                            checked
                              ? "border-[#1B2165] bg-[#1B2165] text-white font-medium"
                              : "border-[#1B2165]/30 bg-[#E2E4EF] text-[#1B2165] hover:bg-[#D8DAE5] hover:text-[#1B2165]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? field.value.filter((s) => s !== service)
                                : [...field.value, service]
                              field.onChange(next)
                            }}
                          />
                          <span
                            className={`h-3.5 w-3.5 flex-shrink-0 rounded border ${
                              checked
                                ? "border-[#1B2165] bg-[#1B2165]"
                                : "border-[#E2E4EF]"
                            }`}
                          />
                          {service}
                        </label>
                      )
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Observações */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Informações relevantes sobre o cliente…"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-2">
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
