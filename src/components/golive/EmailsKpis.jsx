import { fmtNum } from "@/lib/erpFormat";
import { EMAILS } from "@/lib/goLive/regras";

// Clientes com contrato cadastrado no TOTVS, pelo pior resultado entre os projetos de cada um.
export default function EmailsKpis({ clientes, pares }) {
  const cards = [{ id: "total", label: "Clientes com contrato no TOTVS", cor: "text-white", n: clientes.length, projetos: pares.length }]
    .concat(EMAILS.map((e) => ({ ...e, n: clientes.filter((c) => c.resultado === e.id).length, projetos: pares.filter((p) => p.resultado === e.id).length })));
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
      {cards.map((c) => (
        <div key={c.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <div className="text-xs text-gray-500 uppercase mb-1">{c.label}</div>
          <div className={`text-xl font-bold ${c.cor}`}>{fmtNum(c.n)} <span className="text-xs text-gray-500 font-normal">clientes</span></div>
          <div className="text-xs text-gray-600 mt-1">{fmtNum(c.projetos)} projetos</div>
        </div>
      ))}
    </div>
  );
}