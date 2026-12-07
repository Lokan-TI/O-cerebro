import { fmtNum } from "@/lib/erpFormat";

const STATUS = {
  concluida: { label: "Extração completa", cor: "text-green-400", barra: "bg-green-500" },
  parcial: { label: "Extração parcial", cor: "text-amber-400", barra: "bg-amber-500" },
  pendente: { label: "Sem pedidos extraídos", cor: "text-gray-500", barra: "bg-gray-600" },
};

// Uma filial por cartão, com o quanto da extração do TOTVS já foi feito. Clicar filtra o painel pela filial.
export default function CoberturaFiliais({ filiais, selecionada, onSelect }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
      {filiais.map((f) => {
        const st = STATUS[f.status];
        const pct = f.ref ? Math.min(100, Math.round((f.extraidos / f.ref) * 100)) : f.status === "concluida" ? 100 : 0;
        return (
          <button key={f.filial} onClick={() => onSelect(selecionada === f.filial ? null : f.filial)}
            className={`text-left bg-gray-900 border rounded-xl p-3 transition-colors ${selecionada === f.filial ? "border-purple-500" : "border-gray-800 hover:border-gray-700"}`}>
            <p className="text-sm text-white font-semibold">{f.filial}</p>
            <p className="text-xs text-gray-500 truncate">{f.sisloc || f.totvs || "—"}</p>
            <div className="h-1.5 bg-gray-800 rounded-full mt-2 overflow-hidden"><div className={`h-full ${st.barra}`} style={{ width: `${pct}%` }} /></div>
            <p className={`text-xs mt-1.5 ${st.cor}`}>{st.label}</p>
            <p className="text-xs text-gray-600">{f.ref ? `${fmtNum(f.extraidos)} de ${fmtNum(f.ref)} pedidos` : f.status === "pendente" ? "Fora da extração" : "Cobertura não informada"}</p>
          </button>
        );
      })}
    </div>
  );
}