import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { casaCliente } from "@/lib/pecasEmClientes";
import PecasClientesTable from "@/components/ativos/PecasClientesTable";

// Toneladas por cliente, com a busca por nome, CNPJ ou CPF. A busca só escolhe as linhas: a posição e a parte de
// cada cliente continuam sendo as dele entre todos.
export default function PecasClientesLista({ clientes, totalKg }) {
  const [busca, setBusca] = useState("");
  const lista = useMemo(() => clientes.filter((c) => casaCliente(c, busca)), [clientes, busca]);
  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
        <div className="text-sm font-semibold text-white">
          Toneladas por cliente{" "}
          <span className="font-normal text-gray-500">
            ({busca.trim() ? `${fmtNum(lista.length)} de ${fmtNum(clientes.length)}` : fmtNum(clientes.length)} clientes)
          </span>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Cliente, CNPJ ou CPF…"
            aria-label="Buscar cliente"
            className="bg-gray-900 border border-gray-800 rounded-lg pl-8 pr-2.5 py-2 text-sm text-white w-72 max-w-full"
          />
        </div>
      </div>
      <PecasClientesTable clientes={lista} totalKg={totalKg} />
    </div>
  );
}