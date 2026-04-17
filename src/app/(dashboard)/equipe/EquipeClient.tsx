"use client"

import { useRouter } from "next/navigation"
import { InviteUserDialog } from "@/components/shared/InviteUserDialog"

export function EquipeActions() {
  const router = useRouter()

  function handleInviteSuccess() {
    router.refresh()
  }

  return <InviteUserDialog onSuccess={handleInviteSuccess} />
}
