import { useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import PatrimonioLocalLinha from "./PatrimonioLocalLinha";

// A lista de localização: um patrimônio por linha, de 200 em 200.
export default function PatrimoniosLocalTable({ patrimonios }) {
  const [limit, setLimit] = useState(200);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-auto">
      <table className="text-sm">
        <thead>
          <tr className="text-gray-500">
            <th className="text-left">Patrimônio</th><th className="text-left">Produto</th><th className="text-left">Status</th>
            <th className="text-left">Empresa</th><th className="text-left">Onde está (obra e endereço)</th><th className="text-left">Contrato</th>
          </tr>
        </thead>
        <tbody>
          {patrimonios.slice(0, limit).map((a) => <PatrimonioLocalLinha key={a.cd_patrimonio} a={a} />)}
          {patrimonios.length === 0 && <tr><td colSpan={6} className="text-center text-gray-600 py-6">Nenhum patrimônio encontrado</td></tr>}
        </tbody>
      </table>
      {patrimonios.length > limit && (
        <button onClick={() => setLimit((l) => l + 200)} className="w-full text-xs text-violet-300 hover:text-violet-200 py-2.5 border-t border-gray-800">
          Mostrar mais ({fmtNum(patrimonios.length - limit)} restantes) — a exportação inclui todos
        </button>
      )}
    </div>
  );
}