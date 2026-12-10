import { fmtNum } from "@/lib/erpFormat";
import { recorte } from "@/lib/goLive/conciliar";
import { brl } from "@/lib/goLive/formato";
import useCards from "@/lib/goLive/useCards";
import CardsMenu from "./CardsMenu";
import GoLiveKpiCard from "./GoLiveKpiCard";

const total = (lista, campo) => lista.reduce((a, l) => a + l[campo], 0);
const valor = (lista) => brl(Math.abs(total(lista, "dif")));
// Parte de uma situação que pede leitura à parte: ficha encerrada no mês, última fatura antiga, itens que conferem.
const parte = (lista, teste, rotulo) => {
  const x = lista.filter(teste);
  return x.length ? `${rotulo}: ${valor(x)} · ${fmtNum(x.length)} contratos` : null;
};
const ressalvas = (lista) => [parte(lista, (l) => l.encerrada, "Ficha encerrada em novembro"), parte(lista, (l) => l.antiga, "Última fatura anterior a outubro")];

// Indicadores do go-live, contrato a contrato: todos os contratos do Sisloc entram. Valores por período de cobrança
// (última fatura da ficha no Sisloc contra o Val. Projeto dos projetos efetivados no TOTVS). Cada card é também o
// filtro da lista de contratos: o recorte do card e o da lista são o mesmo.
export default function GoLiveKpis({ linhas, filiais, selecionado, onSelecionar }) {
  const de = (id) => recorte(linhas, id);
  const [semProjeto, naoEfetivado, aMenor, aMaior, iguais, semValor, semFicha] = ["sem_projeto", "nao_efetivado", "a_menor", "a_maior", "igual", "sem_valor", "sem_ficha"].map(de);
  const nunca = de("sem_faturamento");
  const vencidos = nunca.filter((l) => l.vencido);
  const semEfetivado = semValor.filter((l) => !l.projetos.some((p) => p.status === "Efetivado"));

  const items = [
    { id: "sem_projeto", label: "Sem projeto no TOTVS", value: valor(semProjeto), sub: `${fmtNum(semProjeto.length)} contratos do Sisloc`, extras: ressalvas(semProjeto), color: "text-red-400", destaque: true },
    { id: "nao_efetivado", label: "Projeto em digitação ou perdido", value: valor(naoEfetivado), sub: `${fmtNum(naoEfetivado.length)} contratos`, extras: ressalvas(naoEfetivado), color: "text-red-400", destaque: true },
    { id: "a_menor", label: "Importado a menor", value: valor(aMenor), sub: `${fmtNum(aMenor.length)} contratos`, extras: [...ressalvas(aMenor), parte(aMenor, (l) => l.itensConferem, "Itens somam o valor do Sisloc")], color: "text-red-300", destaque: true },
    { id: "a_maior", label: "Importado a maior", value: valor(aMaior), sub: `${fmtNum(aMaior.length)} contratos`, extras: ressalvas(aMaior), color: "text-amber-400" },
    { id: "sem_faturamento", label: "Efetivado sem faturamento no TOTVS", value: brl(total(nunca, "naoFaturado")), sub: `${fmtNum(nunca.length)} contratos importados`, extras: [vencidos.length ? `Próximo faturamento já vencido: ${brl(total(vencidos, "naoFaturado"))} · ${fmtNum(vencidos.length)} contratos` : null], color: "text-amber-300" },
    { id: "igual", label: "Sem diferença", value: `${fmtNum(iguais.length)} contratos`, sub: `${brl(total(iguais, "esperado"))} por período`, extras: [], color: "text-green-400" },
    { id: "sem_valor", label: "Nunca faturada no Sisloc", value: `${fmtNum(semValor.length)} fichas`, sub: "Sem valor para comparar", extras: [semEfetivado.length ? `Sem projeto efetivado no TOTVS: ${fmtNum(semEfetivado.length)} fichas` : null], color: "text-gray-300" },
    { id: "direto", label: "Feito direto no TOTVS", value: `${fmtNum(total(filiais, "novos"))} projetos`, sub: `${brl(total(filiais, "novosValor"))} · fora da comparação`, extras: [semFicha.length ? `Cont.Legado sem ficha de locação: ${fmtNum(semFicha.length)} projetos` : null], color: "text-sky-400" },
  ];
  const painel = useCards("valores", items);
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <CardsMenu {...painel} className="col-span-full flex justify-end" />
      {painel.cards.map((i) => <GoLiveKpiCard key={i.id} item={i} arrasto={painel.arrastar(i)} ativo={selecionado === i.id} dica="Abrir na subaba Contratos" onClick={() => onSelecionar(i.id)} />)}
    </div>
  );
}