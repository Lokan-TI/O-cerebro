import { fmtNum } from "@/lib/erpFormat";
import { brl } from "@/lib/goLive/formato";

const total = (lista, campo) => lista.reduce((a, l) => a + l[campo], 0);
const valor = (lista) => brl(Math.abs(total(lista, "dif")));
// Parte de uma situação que pede leitura à parte: ficha encerrada no mês, última fatura antiga, itens que conferem.
const parte = (lista, teste, rotulo) => {
  const x = lista.filter(teste);
  return x.length ? `${rotulo}: ${valor(x)} · ${fmtNum(x.length)} contratos` : null;
};
const ressalvas = (lista) => [parte(lista, (l) => l.encerrada, "Ficha encerrada em novembro"), parte(lista, (l) => l.antiga, "Última fatura anterior a outubro")];

// Indicadores do go-live, contrato a contrato: todos os contratos do Sisloc entram. Valores por período de cobrança
// (última fatura da ficha no Sisloc contra o Val. Projeto dos projetos efetivados no TOTVS).
export default function GoLiveKpis({ linhas, filiais }) {
  const de = (id) => linhas.filter((l) => l.situacao === id);
  const [semProjeto, naoEfetivado, aMenor, aMaior, iguais, semValor, semFicha] = ["sem_projeto", "nao_efetivado", "a_menor", "a_maior", "igual", "sem_valor", "sem_ficha"].map(de);
  const nunca = linhas.filter((l) => l.naoFaturado > 0);
  const vencidos = nunca.filter((l) => l.vencido);
  const semEfetivado = semValor.filter((l) => !l.projetos.some((p) => p.status === "Efetivado"));

  const items = [
    { label: "Sem projeto no TOTVS", value: valor(semProjeto), sub: `${fmtNum(semProjeto.length)} contratos do Sisloc`, extras: ressalvas(semProjeto), color: "text-red-400", destaque: true },
    { label: "Projeto em digitação ou perdido", value: valor(naoEfetivado), sub: `${fmtNum(naoEfetivado.length)} contratos`, extras: ressalvas(naoEfetivado), color: "text-red-400", destaque: true },
    { label: "Importado a menor", value: valor(aMenor), sub: `${fmtNum(aMenor.length)} contratos`, extras: [...ressalvas(aMenor), parte(aMenor, (l) => l.itensConferem, "Itens somam o valor do Sisloc")], color: "text-red-300", destaque: true },
    { label: "Importado a maior", value: valor(aMaior), sub: `${fmtNum(aMaior.length)} contratos`, extras: ressalvas(aMaior), color: "text-amber-400" },
    { label: "Efetivado sem faturamento no TOTVS", value: brl(total(nunca, "naoFaturado")), sub: `${fmtNum(nunca.length)} contratos importados`, extras: [vencidos.length ? `Próximo faturamento já vencido: ${brl(total(vencidos, "naoFaturado"))} · ${fmtNum(vencidos.length)} contratos` : null], color: "text-amber-300" },
    { label: "Sem diferença", value: `${fmtNum(iguais.length)} contratos`, sub: `${brl(total(iguais, "esperado"))} por período`, extras: [], color: "text-green-400" },
    { label: "Nunca faturada no Sisloc", value: `${fmtNum(semValor.length)} fichas`, sub: "Sem valor para comparar", extras: [semEfetivado.length ? `Sem projeto efetivado no TOTVS: ${fmtNum(semEfetivado.length)} fichas` : null], color: "text-gray-300" },
    { label: "Feito direto no TOTVS", value: `${fmtNum(total(filiais, "novos"))} projetos`, sub: `${brl(total(filiais, "novosValor"))} · fora da comparação`, extras: [semFicha.length ? `Cont.Legado sem ficha de locação: ${fmtNum(semFicha.length)} projetos` : null], color: "text-sky-400" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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