import { fmtNum } from "@/lib/erpFormat";
import { somar } from "@/lib/goLive/conciliar";
import { brl } from "@/lib/goLive/formato";

const IDS = ["sem_projeto", "nao_efetivado", "a_menor", "a_maior", "igual", "sem_ficha"];
const total = (lista, campo) => lista.reduce((a, l) => a + l[campo], 0);

// Indicadores do go-live, contrato a contrato. Valores por período de cobrança (última fatura da ficha no Sisloc
// contra o valor do projeto efetivado no TOTVS).
export default function GoLiveKpis({ linhas, filiais }) {
  const t = Object.fromEntries(IDS.map((id) => [id, somar(linhas, id)]));
  const conferem = linhas.filter((l) => l.situacao === "a_menor" && l.itensConferem);
  const nunca = linhas.filter((l) => l.naoFaturado > 0);
  const vencidos = nunca.filter((l) => l.vencido);
  const iguais = linhas.filter((l) => l.situacao === "igual");

  const items = [
    { label: "Sem projeto efetivado no TOTVS", value: brl(Math.abs(t.sem_projeto.valor + t.nao_efetivado.valor)), sub: `${fmtNum(t.sem_projeto.n)} fichas sem projeto · ${fmtNum(t.nao_efetivado.n)} em digitação ou perdido`, extras: [], color: "text-red-400", destaque: true },
    { label: "Importado a menor", value: brl(Math.abs(t.a_menor.valor)), sub: `${fmtNum(t.a_menor.n)} contratos`, extras: [conferem.length ? `Em ${fmtNum(conferem.length)} deles os itens somam o valor do Sisloc: ${brl(Math.abs(total(conferem, "dif")))}` : null], color: "text-red-300" },
    { label: "Importado a maior", value: brl(t.a_maior.valor), sub: `${fmtNum(t.a_maior.n)} contratos`, extras: [], color: "text-amber-400" },
    { label: "Efetivado sem faturamento no TOTVS", value: brl(total(nunca, "naoFaturado")), sub: `${fmtNum(nunca.length)} contratos importados`, extras: [vencidos.length ? `Próximo faturamento já vencido: ${brl(total(vencidos, "naoFaturado"))} · ${fmtNum(vencidos.length)} contratos` : null], color: "text-amber-300" },
    { label: "Sem diferença", value: `${fmtNum(t.igual.n)} contratos`, sub: `${brl(total(iguais, "esperado"))} por período`, extras: [], color: "text-green-400" },
    { label: "Feito direto no TOTVS", value: `${fmtNum(total(filiais, "novos"))} projetos`, sub: `${brl(total(filiais, "novosValor"))} · fora da comparação`, extras: [t.sem_ficha.n ? `Cont.Legado sem ficha de locação: ${fmtNum(t.sem_ficha.n)} projetos` : null], color: "text-sky-400" },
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