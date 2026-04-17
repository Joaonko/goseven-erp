import { listClientsAction } from "@/lib/actions/clients"
import { ClientsClient } from "./ClientsClient"

export default async function ClientesPage() {
  const clients = await listClientsAction()

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1B2165]">Clientes</h1>
          <p className="text-sm text-[#6B7280] font-light mt-0.5">
            {clients.length} {clients.length === 1 ? "cliente cadastrado" : "clientes cadastrados"}
          </p>
        </div>

        <ClientsClient clients={clients} />
      </div>
    </div>
  )
}
