import { fmtNum } from "@/lib/erpFormat";
import { brl } from "@/lib/goLive/formato";
import { contarFaturas } from "@/lib/goLive/indicadores";
import useCards from "@/lib/goLive/useCards";
import CardsMenu from "./CardsMenu";
import GoLiveKpiCard from "./GoLiveKpiCard";

const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);
const pct = (n, total) => (total ? `${((100 * n) / total).toFixed(1).replace(".", ",")}%` : "—");

// Indicadores do TOTVS no período. Cada card é também o filtro da lista abaixo dele: na ordem original, os dois primeiros abrem os
// contratos não efetivados; o terceiro, os efetivados com faturamento (os contratos ativos gerando receita); o
// quarto, os efetivados ainda não faturados; o quinto, o faturado dos efetivados, por cliente; os dois seguintes
// dividem esse faturado pelo Cont.Legado do projeto (com o número, vindo do Sisloc, ou sem ele, feito direto no
// TOTVS): somados, dão o faturado; e o último aponta os contratos com fatura emitida sem estar efetivados, para
// auditar. O faturado vem do relatório de faturas emitidas no TOTVS, pela data de emissão.
export default function IndicadoresKpis({ naoEfetivados, efetivados, comOutroStatus, foraDaExtracao, semFaturamento, naoFaturados, clientes, selecionado, onSelecionar }) {
  const semNenhuma = naoFaturados.filter((p) => !p.faturas.length).length;
  const perdidos = naoEfetivados.filter((p) => p.status === "Perdido");
  const digitacao = naoEfetivados.filter((p) => p.status !== "Perdido");
  const comLegado = naoEfetivados.filter((p) => p.legado).length;
  const semValor = naoEfetivados.filter((p) => !p.valor).length;
  const [faturado, emOutroStatus, semProjeto] = [soma(clientes, "valor"), soma(comOutroStatus, "fatValor"), soma(foraDaExtracao, "fatValor")];
  // O status que a extração traz nos contratos com fatura que não estão como Efetivado: ficam fora do faturado.
  const status = [...new Set(comOutroStatus.map((p) => p.status || "em branco"))].join(" ou ");
  const [migrados, novos] = [efetivados.filter((p) => p.legado), efetivados.filter((p) => !p.legado)];
  // Com Cont.Legado que não é o número de nenhum contrato do relatório do Sisloc.
  const semContrato = migrados.filter((p) => !p.compativel);
  const [fatMigrados, fatNovos] = [soma(migrados, "fatValor"), soma(novos, "fatValor")];

  const items = [
    { id: "contratos", lista: "nao_efetivados", label: "Contratos não efetivados", value: `${fmtNum(naoEfetivados.length)} contratos`, sub: `${fmtNum(digitacao.length)} em digitação · ${fmtNum(perdidos.length)} perdidos`,
      extras: [comLegado ? `Com Cont.Legado, vindos do Sisloc: ${fmtNum(comLegado)} contratos` : null], color: "text-red-400", destaque: true },
    { id: "valor", lista: "nao_efetivados", label: "Valor dos não efetivados", value: brl(soma(naoEfetivados, "valor")), sub: `Em digitação ${brl(soma(digitacao, "valor"))} · perdidos ${brl(soma(perdidos, "valor"))}`,
      extras: [semValor ? `Com Val. Projeto zerado: ${fmtNum(semValor)} contratos` : null], color: "text-red-400", destaque: true },
    { id: "efetivados", lista: "efetivados", label: "Efetivados com faturamento", value: `${fmtNum(efetivados.length)} contratos`, sub: `Faturado ${brl(soma(efetivados, "fatValor"))} · ${fmtNum(migrados.length)} migrados (Cont.Legado) · ${fmtNum(novos.length)} feitos direto no TOTVS`,
      extras: [semFaturamento ? `Efetivados sem fatura emitida no período: ${fmtNum(semFaturamento)} contratos` : null], color: "text-green-400" },
    { id: "a_faturar", lista: "a_faturar", label: "Efetivados ainda não faturados", value: brl(soma(naoFaturados, "pendValor")), sub: `${fmtNum(naoFaturados.reduce((t, p) => t + p.pend.length, 0))} itens sem fatura emitida · ${fmtNum(naoFaturados.length)} contratos`,
      extras: [semNenhuma ? `Sem nenhuma fatura emitida: ${fmtNum(semNenhuma)} contratos` : null], color: "text-red-400" },
    { id: "faturado", lista: "faturado", label: "Faturado", value: brl(faturado), sub: `${fmtNum(contarFaturas(efetivados))} faturas emitidas · ${fmtNum(efetivados.length)} contratos efetivados · ${fmtNum(clientes.length)} clientes`,
      extras: [comOutroStatus.length ? `Faturado com status ${status}, fora da conta: ${brl(emOutroStatus)} · ${fmtNum(comOutroStatus.length)} contratos` : null,
        foraDaExtracao.length ? `Faturas de projetos fora da extração, fora da conta: ${brl(semProjeto)} · ${fmtNum(foraDaExtracao.length)} projetos` : null], color: "text-green-400" },
    { id: "com_legado", lista: "com_legado", label: "Faturado de projetos com Cont.Legado", value: brl(fatMigrados), sub: `${pct(fatMigrados, faturado)} do faturado · ${fmtNum(migrados.length)} projetos efetivados e faturados`,
      extras: semContrato.length ? [`Cont.Legado compatível com o Sisloc: ${brl(fatMigrados - soma(semContrato, "fatValor"))} · ${fmtNum(migrados.length - semContrato.length)} projetos`, `Cont.Legado que não é de nenhum contrato do Sisloc: ${brl(soma(semContrato, "fatValor"))} · ${fmtNum(semContrato.length)} projetos`] : [], color: "text-green-400" },
    { id: "sem_legado", lista: "sem_legado", label: "Faturado de projetos sem Cont.Legado", value: brl(fatNovos), sub: `${pct(fatNovos, faturado)} do faturado · ${fmtNum(novos.length)} projetos efetivados e faturados, feitos direto no TOTVS`, extras: [], color: "text-sky-400" },
    { id: "auditar", lista: "auditar", label: "Com fatura, sem estar efetivado", value: `${fmtNum(comOutroStatus.length)} contratos`,
      sub: comOutroStatus.length ? `Status ${status} · ${brl(emOutroStatus)} em ${fmtNum(contarFaturas(comOutroStatus))} faturas emitidas · para auditar` : "Nenhum contrato não efetivado com fatura no período",
      extras: [], color: comOutroStatus.length ? "text-red-400" : "text-green-400", destaque: true },
  ];
  const painel = useCards("indicadores", items);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      <CardsMenu {...painel} className="col-span-full flex justify-end" />
      {painel.cards.map((i) => <GoLiveKpiCard key={i.id} item={i} arrasto={painel.arrastar(i)} grande ativo={selecionado === i.lista} voltar="É a lista aberta abaixo" onClick={() => onSelecionar(i.lista)} />)}
    </div>
  );
}