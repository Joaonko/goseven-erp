import Image from "next/image"
import { getDiscAssessmentByTokenAction } from "@/lib/actions/disc"
import { DiscForm } from "./DiscForm"

interface DiscPageProps {
  params: Promise<{ token: string }>
}

function PublicState({
  title,
  description,
}: {
  title: string
  description: string
}) {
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
          {title}
        </h1>
        <p className="mt-3 text-base text-[#1B2165]">
          {description}
        </p>
      </div>
    </div>
  )
}

export default async function DiscPage({ params }: DiscPageProps) {
  const { token } = await params
  const assessment = await getDiscAssessmentByTokenAction(token)

  if (!assessment) {
    return (
      <PublicState
        title="Link não encontrado"
        description="Não localizamos esta avaliação DISC. Confirme o link recebido por e-mail."
      />
    )
  }

  if (assessment.status === "expirado") {
    return (
      <PublicState
        title="Prazo encerrado"
        description="Este link expirou. Entre em contato com a GoSeven para receber um novo convite."
      />
    )
  }

  if (assessment.status === "concluido") {
    return (
      <PublicState
        title="Avaliação já enviada"
        description="Recebemos suas respostas e o resultado já está salvo no histórico do processo."
      />
    )
  }

  return (
    <DiscForm
      token={assessment.token}
      candidateName={assessment.candidate?.full_name ?? "Candidato"}
      expiresAt={assessment.expires_at}
    />
  )
}
