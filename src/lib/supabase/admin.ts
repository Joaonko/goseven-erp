import { createClient } from "@supabase/supabase-js"

// Este cliente usa a service_role key — NUNCA expor ao client-side.
// Usar somente em Server Actions e Route Handlers.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
