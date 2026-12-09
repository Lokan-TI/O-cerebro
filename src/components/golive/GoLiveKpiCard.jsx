// Um indicador do painel. O card é também um filtro: clicar mostra na lista os contratos dele e clicar de novo
// volta ao filtro inicial da lista ("voltar" diz qual é; na visão de valores, os contratos com diferença).
export default function GoLiveKpiCard({ item, ativo, onClick, voltar = "Voltar aos contratos com diferença" }) {
  const borda = ativo ? "border-purple-500 ring-1 ring-purple-500" : `${item.destaque ? "border-red-800/60" : "border-gray-800"} hover:border-purple-500/60`;
  return (
    <button type="button" onClick={onClick} aria-pressed={ativo} title={ativo ? voltar : "Ver na lista abaixo"}
      className={`flex flex-col text-left bg-gray-900 border rounded-xl p-4 transition-colors ${borda}`}>
      <span className="text-xs text-gray-500 uppercase mb-1">{item.label}</span>
      <span className={`text-xl font-bold ${item.color}`}>{item.value}</span>
      <span className="text-xs text-gray-600 mt-1">{item.sub}</span>
      {item.extras.filter(Boolean).map((e) => <span key={e} className="text-xs text-amber-500/80 mt-1">{e}</span>)}
    </button>
  );
}