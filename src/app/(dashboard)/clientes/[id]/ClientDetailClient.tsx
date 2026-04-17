"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import type { Client } from "@/types"
import { ClientDialog } from "@/components/shared/ClientDialog"
import { toggleClientStatusAction } from "@/lib/actions/clients"
import { Button } from "@/components/ui/button"

interface ClientDetailClientProps {
  client: Client
  isMaster: boolean
}

export function ClientDetailClient({ client, isMaster }: ClientDetailClientProps) {
  const router = useRouter()

  async function handleToggleStatus() {
    const result = await toggleClientStatusAction(client.id, client.status)
    if (result.success) {
      toast.success(
        client.status === "ativo"
          ? "Cliente desativado."
          : "Cliente reativado."
      )
      router.refresh()
    } else {
      toast.error(result.error ?? "Erro ao alterar status.")
    }
  }

  if (!isMaster) return null

  return (
    <div className="flex items-center gap-2">
      <ClientDialog client={client} onSuccess={() => router.refresh()} />
      <Button
        variant="outline"
        onClick={handleToggleStatus}
      >
        {client.status === "ativo" ? "Desativar" : "Reativar"}
      </Button>
    </div>
  )
}
