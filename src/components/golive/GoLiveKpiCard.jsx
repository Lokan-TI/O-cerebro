import { cartao, numero, rotulo } from "@/lib/goLive/estilo";

// A cor que cada indicador declara, no tom de status do painel: problema, atenção, ok, feito direto ou neutro.
const TOM = {
  "text-red-400": "text-golive-problem", "text-red-300": "text-golive-problem",
  "text-amber-400": "text-golive-warn", "text-amber-300": "text-golive-warn",
  "text-green-400": "text-golive-ok", "text-sky-400": "text-golive-direct",
};

// Um indicador do painel. O card é também um filtro: clicar mostra na lista os contratos dele e clicar de novo
// volta ao filtro inicial da lista ("voltar" diz qual é; "dica" diz onde a lista dele abre). "arrasto" é o que
// ele recebe para mudar de posição sendo arrastado.
export default function GoLiveKpiCard({ item, ativo, onClick, grande, arrasto, dica = "Ver na lista abaixo", voltar = "Voltar aos contratos com diferença" }) {
  return (
    <button {...arrasto} type="button" onClick={onClick} aria-pressed={!!ativo} title={ativo ? voltar : dica}
      className={`relative flex flex-col p-5 text-left transition-colors ${cartao} ${ativo ? "!border-golive-accent !bg-golive-raised" : "hover:bg-golive-raised"}`}>
      <span className={rotulo}>{item.label}</span>
      <span className={`mt-2 ${numero} ${grande ? "text-3xl" : "text-2xl"} ${item.tom?.texto || TOM[item.color] || "text-golive-ink"}`}>{item.value}</span>
      <span className="mt-1.5 text-xs text-golive-muted">{item.sub}</span>
      {item.extras.filter(Boolean).map((e) => <span key={e} className="mt-2 w-fit rounded-md bg-golive-warn/15 px-2 py-1 text-xs text-golive-warn">{e}</span>)}
      {ativo && <span className="absolute -bottom-[7px] left-8 h-3 w-3 rotate-45 border-b border-r border-golive-accent bg-golive-raised" />}
    </button>
  );
}