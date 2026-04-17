"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2, Plus, Pencil } from "lucide-react"

import { createTaskAction, updateTaskAction } from "@/lib/actions/tasks"
import type { TaskWithRelations, TaskStatus, TaskPriority, Client } from "@/types"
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

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "pendente", label: "Pendente" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "concluido", label: "Concluído" },
  { value: "atrasado", label: "Atrasado" },
]

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: "baixa", label: "Baixa" },
  { value: "media", label: "Média" },
  { value: "alta", label: "Alta" },
]

const taskSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().optional(),
  client_id: z.string().min(1, "Cliente é obrigatório"),
  assigned_to: z.string().optional(),
  due_date: z.string().optional(),
  priority: z.enum(["baixa", "media", "alta"]),
  status: z.enum(["pendente", "em_andamento", "concluido", "atrasado"]),
})

type TaskFormValues = z.infer<typeof taskSchema>

interface TaskDialogProps {
  task?: TaskWithRelations
  defaultClientId?: string
  clients: Pick<Client, "id" | "name">[]
  members: Array<{ id: string; full_name: string }>
  onSuccess: () => void
  triggerLabel?: string
}

export function TaskDialog({
  task,
  defaultClientId,
  clients,
  members,
  onSuccess,
  triggerLabel,
}: TaskDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const isEditing = !!task

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      client_id: task?.client_id ?? defaultClientId ?? "",
      assigned_to: task?.assigned_to ?? "",
      due_date: task?.due_date ?? "",
      priority: task?.priority ?? "media",
      status: task?.status ?? "pendente",
    },
  })

  function handleOpenChange(next: boolean) {
    if (!next) {
      form.reset({
        title: task?.title ?? "",
        description: task?.description ?? "",
        client_id: task?.client_id ?? defaultClientId ?? "",
        assigned_to: task?.assigned_to ?? "",
        due_date: task?.due_date ?? "",
        priority: task?.priority ?? "media",
        status: task?.status ?? "pendente",
      })
    }
    setOpen(next)
  }

  async function onSubmit(values: TaskFormValues) {
    setIsPending(true)
    try {
      const payload = {
        title: values.title,
        description: values.description,
        client_id: values.client_id,
        assigned_to: values.assigned_to || null,
        due_date: values.due_date || null,
        priority: values.priority,
        status: values.status,
      }

      const result = isEditing
        ? await updateTaskAction(task.id, payload)
        : await createTaskAction(payload)

      if (result.success) {
        toast.success(isEditing ? "Tarefa atualizada." : "Tarefa criada.")
        setOpen(false)
        onSuccess()
      } else {
        toast.error(result.error ?? "Erro ao salvar tarefa.")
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
            {triggerLabel ?? "Nova tarefa"}
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="bg-[#1B2165] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-bold">
            {isEditing ? "Editar tarefa" : "Nova tarefa"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-6 pt-5 pb-6">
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
                    <Input placeholder="Descreva a tarefa…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Descrição */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Detalhes adicionais…"
                      className="resize-none"
                      rows={2}
                      {...field}
                    />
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

            {/* Responsável */}
            <FormField
              control={form.control}
              name="assigned_to"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Responsável</FormLabel>
                  <Select
                    defaultValue={field.value || undefined}
                    onValueChange={(v) => field.onChange(v ?? "")}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Sem responsável" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {members.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Prazo + Prioridade em linha */}
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="due_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prazo</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        className="border-[#E2E4EF]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prioridade</FormLabel>
                    <Select
                      defaultValue={field.value}
                      onValueChange={(v) =>
                        field.onChange(v as TaskPriority)
                      }
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRIORITY_OPTIONS.map((o) => (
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
            </div>

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    defaultValue={field.value}
                    onValueChange={(v) => field.onChange(v as TaskStatus)}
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
