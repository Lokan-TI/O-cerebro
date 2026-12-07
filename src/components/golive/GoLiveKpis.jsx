import { fmtNum } from "@/lib/erpFormat";
import { somar } from "@/lib/goLive/conciliar";
import { brl } from "@/lib/goLive/formato";

const IDS = ["sem_faturamento", "a_menos", "faturado_depois", "a_mais", "aguardando", "so_totvs"];

// Indicadores do mês do go-live. O número principal considera só filiais com extração completa; o que vem de
// filial com extração parcial aparece embaixo, como provisório.
export default function GoLiveKpis({ linhas, temLegado }) {
  const t = Object.fromEntries(IDS.map((id) => [id, somar(linhas, id)]));
  const esperado = linhas.reduce((a, l) => a + l.esperado, 0);
  const faturado = linhas.reduce((a, l) => a + l.comparado + l.novos, 0);
  const novos = linhas.reduce((a, l) => a + l.novos, 0);
  const depois = { n: t.faturado_depois.n + t.faturado_depois.nParcial, valor: t.faturado_depois.valor + t.faturado_depois.valorParcial };
  const prov = (x, rotulo) => (x.nParcial ? `${rotulo}: ${brl(Math.abs(x.valorParcial))} · ${fmtNum(x.nParcial)} clientes` : null);

  const items = [
    { label: "Deixou de faturar", value: brl(Math.abs(t.sem_faturamento.valor + t.a_menos.valor)), sub: "Sem faturamento + faturou a menos", extras: [prov(t.a_menos, "Provisório (extração parcial)")], color: "text-red-400", destaque: true },
    { label: "Sem faturamento no TOTVS", value: brl(Math.abs(t.sem_faturamento.valor)), sub: `${fmtNum(t.sem_faturamento.n)} clientes sem pedido`, extras: [depois.n ? `Faturado só depois do mês: ${brl(Math.abs(depois.valor))} · ${fmtNum(depois.n)} clientes` : null, prov(t.aguardando, "Aguardando extração")], color: "text-red-400" },
    { label: "Faturou a menos", value: brl(Math.abs(t.a_menos.valor)), sub: `${fmtNum(t.a_menos.n)} clientes`, extras: [prov(t.a_menos, "Provisório (extração parcial)")], color: "text-red-300" },
    { label: "Faturou a mais", value: brl(t.a_mais.valor), sub: `${fmtNum(t.a_mais.n)} clientes`, extras: [prov(t.a_mais, "Provisório (extração parcial)")], color: "text-amber-400" },
    { label: "Vinha faturando no Sisloc", value: brl(esperado), sub: `${fmtNum(linhas.filter((l) => l.esperado > 0).length)} clientes com ficha a faturar`, extras: [], color: "text-white" },
    { label: "Faturado no TOTVS no mês", value: brl(faturado), sub: temLegado ? `Feito direto no TOTVS: ${brl(novos)}` : `Sem ficha no Sisloc: ${brl(t.so_totvs.valor + t.so_totvs.valorParcial)}`, extras: [], color: "text-sky-400" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
      {items.map((i) => (
        <div key={i.label} className={`bg-gray-900 border rounded-xl p-4 ${i.destaque ? "border-red-800/60" : "border-gray-800"}`}>
          <div className="text-xs text-gray-500 uppercase mb-1">{i.label}</div>
          <div className={`text-xl font-bold ${i.color}`}>{i.value}</div>
          <div className="text-xs text-gray-600 mt-1">{i.sub}</div>
          {i.extras.filter(Boolean).map((e) => <div key={e} className="text-xs text-amber-500/80 mt-1">{e}</div>)}
        </div>
      ))}
    </div>
  );
}