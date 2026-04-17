"use client"

import Image from "next/image"
import { useMemo, useState, useTransition } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { submitDiscAction } from "@/lib/actions/disc"
import { DISC_BLOCKS } from "@/lib/disc/questions"
import type { DiscAnswers } from "@/types"

interface DiscFormProps {
  token: string
  candidateName: string
  expiresAt: string
}

const TOTAL_BLOCKS = DISC_BLOCKS.length

export function DiscForm({ token, candidateName, expiresAt }: DiscFormProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<DiscAnswers>({})
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [isPending, startTransition] = useTransition()

  const currentBlock = DISC_BLOCKS[currentIndex]
  const currentAnswer = answers[String(currentBlock.id)] ?? { mais: "", menos: "" }
  const progress = useMemo(
    () => ((currentIndex + 1) / TOTAL_BLOCKS) * 100,
    [currentIndex]
  )

  function setChoice(type: "mais" | "menos", choiceId: string) {
    setAnswers((prev) => {
      const blockKey = String(currentBlock.id)
      const nextAnswer = {
        ...(prev[blockKey] ?? { mais: "", menos: "" }),
        [type]: choiceId,
      }

      if (type === "mais" && nextAnswer.menos === choiceId) {
        nextAnswer.menos = ""
      }

      if (type === "menos" && nextAnswer.mais === choiceId) {
        nextAnswer.mais = ""
      }

      return {
        ...prev,
        [blockKey]: nextAnswer,
      }
    })

    setError(null)
  }

  function validateCurrentBlock() {
    if (!currentAnswer.mais || !currentAnswer.menos) {
      return "Selecione uma opção para MAIS e outra para MENOS."
    }

    if (currentAnswer.mais === currentAnswer.menos) {
      return "As respostas MAIS e MENOS precisam ser diferentes."
    }

    return null
  }

  function handleNext() {
    const validationError = validateCurrentBlock()

    if (validationError) {
      setError(validationError)
      return
    }

    setCurrentIndex((prev) => Math.min(prev + 1, TOTAL_BLOCKS - 1))
    setError(null)
  }

  function handlePrevious() {
    setCurrentIndex((prev) => Math.max(prev - 1, 0))
    setError(null)
  }

  function handleSubmit() {
    const validationError = validateCurrentBlock()

    if (validationError) {
      setError(validationError)
      return
    }

    startTransition(async () => {
      const result = await submitDiscAction({ token, answers })

      if (!result.success) {
        toast.error(result.error ?? "Erro ao enviar avaliação.")
        return
      }

      setSubmitted(true)
    })
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F4F5F9] px-4 py-10">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#E2E4EF] bg-[#FFFFFF] p-8 shadow-sm">
          <div className="mb-6 text-center">
            <Image
              src="/logo-goseven.png"
              alt="GoSeven"
              width={140}
              height={48}
              className="mx-auto"
            />
          </div>
          <h1 className="mt-4 text-3xl font-bold text-[#1B2165]">
            Avaliação enviada com sucesso
          </h1>
          <p className="mt-3 text-base text-[#1B2165]">
            Obrigado, {candidateName}. Sua avaliação DISC já foi registrada.
          </p>
          <p className="mt-2 text-sm text-[#6B7280]">
            Você já pode fechar esta página.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#F4F5FA_0%,#ECEFF6_100%)] px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#E2E4EF] bg-[#FFFFFF] shadow-xl shadow-[#1B2165]/5">
        <div className="rounded-t-3xl bg-[#1B2165] px-6 py-6 text-white sm:px-8">
          <Image
            src="/logo-goseven.png"
            alt="GoSeven"
            width={140}
            height={46}
            className="mb-3"
            style={{ filter: "brightness(0) invert(1)" }}
          />
          <h1 className="mt-3 text-2xl font-bold">
            Avaliação de Perfil DISC
          </h1>
          <p className="mt-2 text-sm text-white/80">
            {candidateName}, responda um bloco por vez e escolha o adjetivo que mais e menos te representa.
          </p>
        </div>

        <div className="px-6 py-6 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#1B2165]">
                Bloco {currentIndex + 1} de {TOTAL_BLOCKS}
              </p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Link válido até{" "}
                {new Date(expiresAt).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
            </div>
            <p className="text-sm font-medium text-[#1B2165]">
              Escolha uma palavra em cada coluna
            </p>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E2E4EF]">
            <div
              className="h-full rounded-full bg-[#1B2165] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-8 rounded-2xl border border-[#E2E4EF] bg-[#F4F5F9] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#1B2165]">
                  Pergunta {currentBlock.id}
                </p>
                <h2 className="mt-2 text-xl font-bold text-[#1B2165]">
                  Qual palavra MAIS e MENOS te descreve?
                </h2>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {currentBlock.choices.map((choice) => {
                const isPlusSelected = currentAnswer.mais === choice.id
                const isMinusSelected = currentAnswer.menos === choice.id

                return (
                  <div
                    key={choice.id}
                    className="grid gap-3 rounded-2xl border border-[#E2E4EF] bg-[#FFFFFF] px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
                  >
                    <div>
                      <p className="text-base font-semibold text-[#1B2165]">
                        {choice.label}
                      </p>
                    </div>

                    <label
                      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        isPlusSelected
                          ? "border-[#1B2165] bg-[#1B2165] text-white"
                          : "border-[#1B2165]/30 bg-[#E2E4EF] text-[#1B2165] hover:bg-[#D8DAE5]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`mais-${currentBlock.id}`}
                        value={choice.id}
                        checked={isPlusSelected}
                        onChange={() => setChoice("mais", choice.id)}
                        className="sr-only"
                      />
                      MAIS
                    </label>

                    <label
                      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        isMinusSelected
                          ? "border-[#1B2165] bg-[#1B2165] text-white"
                          : "border-[#1B2165]/30 bg-[#E2E4EF] text-[#1B2165] hover:bg-[#D8DAE5]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`menos-${currentBlock.id}`}
                        value={choice.id}
                        checked={isMinusSelected}
                        onChange={() => setChoice("menos", choice.id)}
                        className="sr-only"
                      />
                      MENOS
                    </label>
                  </div>
                )
              })}
            </div>

            {error && (
              <p className="mt-4 text-sm font-medium text-[#DC2626]">
                {error}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentIndex === 0 || isPending}
              className="inline-flex items-center justify-center rounded-lg border border-[#1B2165]/30 px-4 py-2 text-sm font-medium text-[#1B2165] transition-colors hover:bg-[#1B2165]/5 disabled:pointer-events-none disabled:opacity-50"
            >
              Anterior
            </button>

            {currentIndex === TOTAL_BLOCKS - 1 ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B2165] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#151A52] disabled:pointer-events-none disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "Enviar avaliação"
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                disabled={isPending}
                className="inline-flex items-center justify-center rounded-lg bg-[#1B2165] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#151A52] disabled:pointer-events-none disabled:opacity-50"
              >
                Próximo bloco
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
