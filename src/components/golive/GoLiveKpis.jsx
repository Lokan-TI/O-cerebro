import { fmtNum } from "@/lib/erpFormat";
import { somar } from "@/lib/goLive/conciliar";
import { brl } from "@/lib/goLive/useGoLiveDados";

// Indicadores do mês do go-live. O número principal considera só filiais com extração completa; o que vem de
// filial com extração parcial aparece embaixo, como provisório.
export default function GoLiveKpis({ linhas, temLegado }) {
  const sem = somar(linhas, "sem_faturamento");
  const menos = somar(linhas, "a_menos");
  const mais = somar(linhas, "a_mais");
  const so = somar(linhas, "so_totvs");
  const aguardando = somar(linhas, "aguardando");
  const esperado = linhas.reduce((t, l) => t + l.esperado, 0);
  const faturado = linhas.reduce((t, l) => t + l.comparado + l.novos, 0);
  const novos = linhas.reduce((t, l) => t + l.novos, 0);
  const prov = (t) => (t.nParcial ? `Provisório em extração parcial: ${brl(Math.abs(t.valorParcial))} (${fmtNum(t.nParcial)})` : null);

  const items = [
    { label: "Deixou de faturar", value: brl(Math.abs(sem.valor + menos.valor)), sub: "Sem faturamento + a menos", extra: prov(menos), color: "text-red-400", destaque: true },
    { label: "Sem faturamento no TOTVS", value: brl(Math.abs(sem.valor)), sub: `${fmtNum(sem.n)} clientes sem pedido no mês`, extra: aguardando.nParcial ? `Aguardando extração: ${brl(Math.abs(aguardando.valorParcial))} (${fmtNum(aguardando.nParcial)})` : null, color: "text-red-400" },
    { label: "Faturou a menos", value: brl(Math.abs(menos.valor)), sub: `${fmtNum(menos.n)} clientes`, extra: prov(menos), color: "text-red-300" },
    { label: "Faturou a mais", value: brl(mais.valor), sub: `${fmtNum(mais.n)} clientes`, extra: prov(mais), color: "text-amber-400" },
    temLegado
      ? { label: "Feito direto no TOTVS", value: brl(novos), sub: "Projetos sem Cont.Legado", color: "text-sky-400" }
      : { label: "Só no TOTVS", value: brl(so.valor + so.valorParcial), sub: `${fmtNum(so.n + so.nParcial)} clientes sem ficha no Sisloc`, color: "text-sky-400" },
    { label: "Sisloc × TOTVS no mês", value: brl(faturado), sub: `Vinha faturando ${brl(esperado)}`, color: "text-white" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
      {items.map((i) => (
        <div key={i.label} className={`bg-gray-900 border rounded-xl p-4 ${i.destaque ? "border-red-800/60" : "border-gray-800"}`}>
          <div className="text-xs text-gray-500 uppercase mb-1">{i.label}</div>
          <div className={`text-xl font-bold ${i.color}`}>{i.value}</div>
          <div className="text-xs text-gray-600 mt-1">{i.sub}</div>
          {i.extra && <div className="text-xs text-amber-500/80 mt-1">{i.extra}</div>}
        </div>
      ))}
    </div>
  );
}