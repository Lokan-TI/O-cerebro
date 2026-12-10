import { fmtNum } from "@/lib/erpFormat";
import { brl } from "@/lib/goLive/formato";
import GoLiveKpiCard from "./GoLiveKpiCard";

const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);
const pct = (n, total) => (total ? `${((100 * n) / total).toFixed(1).replace(".", ",")}%` : "—");

// Indicadores do TOTVS no período. Cada card é também o filtro da lista abaixo dele: os dois primeiros abrem os
// contratos não efetivados; o terceiro, os efetivados com faturamento (os contratos ativos gerando receita); e os
// outros dois, o faturado por cliente (todos ou só os clientes legado).
export default function IndicadoresKpis({ naoEfetivados, efetivados, faturadosNaoEfetivados, semFaturamento, clientes, selecionado, onSelecionar }) {
  const perdidos = naoEfetivados.filter((p) => p.status === "Perdido");
  const digitacao = naoEfetivados.filter((p) => p.status !== "Perdido");
  const comLegado = naoEfetivados.filter((p) => p.legado).length;
  const semValor = naoEfetivados.filter((p) => !p.valor).length;
  const legado = clientes.filter((c) => c.legado);
  const [faturado, faturadoLegado, emNaoEfetivado] = [soma(clientes, "valor"), soma(legado, "valor"), soma(clientes, "naoEfetivado")];
  // Os contratos do faturado: os efetivados e os que têm item faturado e hoje estão com outro status.
  const fora = faturadosNaoEfetivados.length;
  const contratos = efetivados.length + fora;
  const migrados = efetivados.filter((p) => p.legado).length;

  const items = [
    { id: "contratos", lista: "nao_efetivados", label: "Contratos não efetivados", value: `${fmtNum(naoEfetivados.length)} contratos`, sub: `${fmtNum(digitacao.length)} em digitação · ${fmtNum(perdidos.length)} perdidos`,
      extras: [comLegado ? `Com Cont.Legado, vindos do Sisloc: ${fmtNum(comLegado)} contratos` : null], color: "text-red-400", destaque: true },
    { id: "valor", lista: "nao_efetivados", label: "Valor dos não efetivados", value: brl(soma(naoEfetivados, "valor")), sub: `Em digitação ${brl(soma(digitacao, "valor"))} · perdidos ${brl(soma(perdidos, "valor"))}`,
      extras: [semValor ? `Com Val. Projeto zerado: ${fmtNum(semValor)} contratos` : null], color: "text-red-400", destaque: true },
    { id: "efetivados", lista: "efetivados", label: "Efetivados com faturamento", value: `${fmtNum(efetivados.length)} contratos`, sub: `${fmtNum(migrados)} migrados (Cont.Legado) · ${fmtNum(efetivados.length - migrados)} feitos direto no TOTVS`,
      extras: [semFaturamento ? `Efetivados sem faturamento no período: ${fmtNum(semFaturamento)} contratos` : null, fora ? `Com faturamento, hoje não efetivados: ${fmtNum(fora)} contratos` : null], color: "text-green-400" },
    { id: "faturado", lista: "faturado", label: "Faturado no TOTVS", value: brl(faturado), sub: `Último faturamento de ${fmtNum(soma(clientes, "itens"))} itens · ${fmtNum(clientes.length)} clientes · ${fmtNum(contratos)} contratos${fora ? `: ${fmtNum(efetivados.length)} efetivados e ${fmtNum(fora)} hoje não efetivados` : ""}`,
      extras: [emNaoEfetivado ? `Em contratos hoje não efetivados: ${brl(emNaoEfetivado)}` : null], color: "text-green-400" },
    { id: "legado", lista: "legado", label: "Faturado de clientes legado", value: brl(faturadoLegado), sub: `${fmtNum(legado.length)} clientes · ${pct(faturadoLegado, faturado)} do faturado`,
      extras: legado.length ? [`Em contratos migrados (Cont.Legado): ${brl(soma(legado, "migrado"))}`, `Em contratos novos, feitos direto no TOTVS: ${brl(soma(legado, "direto"))}`] : [], color: "text-green-400" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-[1600px]:grid-cols-5">
      {items.map((i) => <GoLiveKpiCard key={i.id} item={i} grande ativo={selecionado === i.lista} voltar="É a lista aberta abaixo" onClick={() => onSelecionar(i.lista)} />)}
    </div>
  );
}