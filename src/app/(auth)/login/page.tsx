import Image from "next/image"
import { LoginForm } from "./LoginForm"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1B2165]">
      <div className="w-full max-w-sm px-4">
        {/* Logo acima do card */}
        <div className="mb-8 text-center">
          <Image
            src="/logo-goseven.png"
            alt="GoSeven"
            width={180}
            height={60}
            className="mx-auto"
            style={{ filter: "brightness(0) invert(1)" }}
            priority
          />
          <p className="text-[#D8DAE5] text-sm tracking-widest uppercase mt-3">
            ERP Interno
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-xl shadow-sm border border-[#E2E4EF] p-8">
          {/* Título */}
          <div className="mb-6">
            <h2 className="text-lg font-bold text-[#1B2165]">
              Acesso ao sistema
            </h2>
            <p className="text-sm text-[#6B7280] font-light mt-0.5">
              Entre com suas credenciais para continuar
            </p>
          </div>

          <LoginForm />
        </div>

        <p className="text-center text-xs text-white/40 mt-6">
          Acesso restrito a colaboradores GoSeven
        </p>
      </div>
    </div>
  )
}
