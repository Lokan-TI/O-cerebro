import { fmtNum } from "@/lib/erpFormat";
import { brl } from "@/lib/goLive/formato";
import GoLiveKpiCard from "./GoLiveKpiCard";

const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);
const pct = (n, total) => (total ? `${((100 * n) / total).toFixed(1).replace(".", ",")}%` : "—");

// Indicadores do TOTVS no período. Cada card é também o filtro da lista da aba Indicadores TOTVS: os dois primeiros
// abrem os contratos não efetivados e os outros dois, o faturado por cliente (todos ou só os clientes legado).
export default function IndicadoresKpis({ naoEfetivados, clientes, selecionado, onSelecionar }) {
  const perdidos = naoEfetivados.filter((p) => p.status === "Perdido");
  const digitacao = naoEfetivados.filter((p) => p.status !== "Perdido");
  const comLegado = naoEfetivados.filter((p) => p.legado).length;
  const semValor = naoEfetivados.filter((p) => !p.valor).length;
  const legado = clientes.filter((c) => c.legado);
  const [faturado, faturadoLegado, emNaoEfetivado] = [soma(clientes, "valor"), soma(legado, "valor"), soma(clientes, "naoEfetivado")];
  const contratos = clientes.reduce((t, c) => t + c.projetos.length, 0);

  const items = [
    { id: "contratos", lista: "nao_efetivados", label: "Contratos não efetivados", value: `${fmtNum(naoEfetivados.length)} contratos`, sub: `${fmtNum(digitacao.length)} em digitação · ${fmtNum(perdidos.length)} perdidos`,
      extras: [comLegado ? `Com Cont.Legado, vindos do Sisloc: ${fmtNum(comLegado)} contratos` : null], color: "text-red-400", destaque: true },
    { id: "valor", lista: "nao_efetivados", label: "Valor dos não efetivados", value: brl(soma(naoEfetivados, "valor")), sub: `Em digitação ${brl(soma(digitacao, "valor"))} · perdidos ${brl(soma(perdidos, "valor"))}`,
      extras: [semValor ? `Com Val. Projeto zerado: ${fmtNum(semValor)} contratos` : null], color: "text-red-400", destaque: true },
    { id: "faturado", lista: "faturado", label: "Faturado no TOTVS", value: brl(faturado), sub: `Último faturamento de ${fmtNum(soma(clientes, "itens"))} itens · ${fmtNum(contratos)} contratos · ${fmtNum(clientes.length)} clientes`,
      extras: [emNaoEfetivado ? `Em contratos hoje não efetivados: ${brl(emNaoEfetivado)}` : null], color: "text-green-400" },
    { id: "legado", lista: "legado", label: "Faturado de clientes legado", value: brl(faturadoLegado), sub: `${fmtNum(legado.length)} clientes · ${pct(faturadoLegado, faturado)} do faturado`,
      extras: legado.length ? [`Em contratos migrados (Cont.Legado): ${brl(soma(legado, "migrado"))}`, `Em contratos novos, feitos direto no TOTVS: ${brl(soma(legado, "direto"))}`] : [], color: "text-green-400" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((i) => <GoLiveKpiCard key={i.id} item={i} ativo={selecionado === i.lista} voltar="É a lista aberta na aba Indicadores TOTVS" onClick={() => onSelecionar(i.lista)} />)}
    </div>
  );
}