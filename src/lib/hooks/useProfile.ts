"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Profile } from "@/types"

interface UseProfileResult {
  profile: Profile | null
  isMaster: boolean
  isLoading: boolean
}

export function useProfile(): UseProfileResult {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setIsLoading(false)
        return
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      setProfile(data ? { ...data, email: user.email } : null)
      setIsLoading(false)
    }

    loadProfile()
  }, [])

  return {
    profile,
    isMaster: profile?.role === "master",
    isLoading,
  }
}
