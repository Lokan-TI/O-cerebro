import { fmtNum } from "@/lib/erpFormat";

// Uma filial por cartão: fichas do Sisloc e projetos do TOTVS (importados e feitos direto). Clicar filtra o painel.
export default function FiliaisResumo({ filiais, selecionada, onSelect }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
      {filiais.map((f) => (
        <button key={f.filial} onClick={() => onSelect(selecionada === f.filial ? null : f.filial)}
          className={`text-left bg-gray-900 border rounded-xl p-3 transition-colors ${selecionada === f.filial ? "border-purple-500" : "border-gray-800 hover:border-gray-700"}`}>
          <p className="text-sm text-white font-semibold">{f.filial}</p>
          <p className="text-xs text-gray-500 truncate">{f.sisloc || "—"}</p>
          <p className="text-xs text-gray-300 mt-2">{fmtNum(f.fichas)} fichas no Sisloc</p>
          <p className="text-xs text-gray-400">{fmtNum(f.importados)} projetos com Cont.Legado</p>
          <p className="text-xs text-sky-400/80">{fmtNum(f.novos)} feitos direto no TOTVS</p>
        </button>
      ))}
    </div>
  );
}