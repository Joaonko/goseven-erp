"use server"

import { createClient } from "@/lib/supabase/server"
import type { CandidateNote, NoteStage } from "@/types"

export async function listNotesAction(params: {
  job_candidate_id: string
}): Promise<CandidateNote[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("candidate_notes")
      .select("*, author:profiles(id, full_name)")
      .eq("job_candidate_id", params.job_candidate_id)
      .order("created_at", { ascending: true })

    if (error) {
      console.error("listNotesAction error:", error)
      return []
    }

    return (data ?? []) as CandidateNote[]
  } catch (error) {
    console.error("listNotesAction unexpected error:", error)
    return []
  }
}

/**
 * Batch fetch de todas as notas para múltiplos job_candidates.
 * Uma query só para evitar N+1 quando renderiza o pipeline da vaga.
 */
export async function listNotesByJobCandidateIdsAction(
  jobCandidateIds: string[]
): Promise<CandidateNote[]> {
  if (jobCandidateIds.length === 0) return []

  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("candidate_notes")
      .select("*, author:profiles(id, full_name)")
      .in("job_candidate_id", jobCandidateIds)
      .order("created_at", { ascending: true })

    if (error) {
      console.error("listNotesByJobCandidateIdsAction error:", error)
      return []
    }

    return (data ?? []) as CandidateNote[]
  } catch (error) {
    console.error("listNotesByJobCandidateIdsAction unexpected error:", error)
    return []
  }
}

export async function addNoteAction(params: {
  job_candidate_id: string
  stage: NoteStage
  content: string
}): Promise<{ success: boolean; error?: string; note?: CandidateNote }> {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return { success: false, error: "Não autenticado." }

    const trimmed = params.content.trim()
    if (!trimmed) {
      return { success: false, error: "A nota não pode estar vazia." }
    }

    const { data, error } = await supabase
      .from("candidate_notes")
      .insert({
        job_candidate_id: params.job_candidate_id,
        stage: params.stage,
        content: trimmed,
        author_id: user.id,
      })
      .select("*, author:profiles(id, full_name)")
      .single()

    if (error) return { success: false, error: error.message }

    return { success: true, note: data as CandidateNote }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao adicionar nota."
    return { success: false, error: message }
  }
}
