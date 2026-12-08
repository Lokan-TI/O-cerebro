import { Search } from "lucide-react";

const field = "bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white";

// Filtro de uma visão do painel: o recorte da lista, a busca e quantos contratos ficaram na tela.
export default function FiltroContratos({ opcoes, valor, onValor, busca, onBusca, resumo }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select value={valor} onChange={(e) => onValor(e.target.value)} className={field}>
        {opcoes.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
      <div className="relative flex-1 min-w-[220px] max-w-md">
        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={busca} onChange={(e) => onBusca(e.target.value)} placeholder="Cliente, código, ficha ou projeto" className={`${field} w-full pl-9`} />
      </div>
      <span className="text-xs text-gray-500">{resumo}</span>
    </div>
  );
}