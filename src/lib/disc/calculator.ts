import { DISC_BLOCKS } from "@/lib/disc/questions"
import type { DiscAnswers, DiscProfile } from "@/types"

const PROFILE_ORDER: DiscProfile[] = ["D", "I", "S", "C"]

export function calculateDisc(answers: DiscAnswers) {
  const scores: Record<DiscProfile, number> = { D: 0, I: 0, S: 0, C: 0 }

  for (const block of DISC_BLOCKS) {
    const response = answers[String(block.id)]

    if (!response?.mais || !response?.menos) {
      throw new Error(`Bloco ${block.id} incompleto.`)
    }

    if (response.mais === response.menos) {
      throw new Error(`Bloco ${block.id} precisa ter escolhas diferentes para MAIS e MENOS.`)
    }

    const plusChoice = block.choices.find((choice) => choice.id === response.mais)
    const minusChoice = block.choices.find((choice) => choice.id === response.menos)

    if (!plusChoice || !minusChoice) {
      throw new Error(`Bloco ${block.id} possui respostas inválidas.`)
    }

    scores[plusChoice.profile] += 1
  }

  const dominantProfile = PROFILE_ORDER.reduce((current, profile) => {
    if (scores[profile] > scores[current]) {
      return profile
    }

    return current
  }, PROFILE_ORDER[0])

  return {
    score_d: scores.D,
    score_i: scores.I,
    score_s: scores.S,
    score_c: scores.C,
    dominant_profile: dominantProfile,
  }
}
