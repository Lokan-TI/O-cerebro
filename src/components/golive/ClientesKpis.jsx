import { fmtNum } from "@/lib/erpFormat";
import { recorteClientes } from "@/lib/goLive/clientes";
import { brl } from "@/lib/goLive/formato";
import useCards from "@/lib/goLive/useCards";
import CardsMenu from "./CardsMenu";
import GoLiveKpiCard from "./GoLiveKpiCard";

const soma = (lista, campo) => lista.reduce((t, c) => t + c[campo], 0);
const dePara = (lista) => `De ${brl(soma(lista, "valorSisloc"))} no Sisloc para ${brl(soma(lista, "valorTotvs"))} no TOTVS`;

// Indicadores da visão por cliente. Cada card é também o filtro da lista: o recorte do card e o da lista são o mesmo.
export default function ClientesKpis({ clientes, selecionado, onSelecionar }) {
  const [parou, reduziu, igual, maior] = ["parou", "reduziu", "igual", "maior"].map((id) => recorteClientes(clientes, id));
  // Os demais têm contrato efetivado no TOTVS, mas nunca foram faturados no Sisloc: não há valor para comparar.
  const outros = clientes.length - parou.length - reduziu.length - igual.length - maior.length;
  const comAberto = clientes.filter((c) => c.abertas);
  const parouAberto = parou.filter((c) => c.abertas);
  const faturando = parou.filter((c) => c.vivas);
  const aEfetivar = reduziu.filter((c) => c.aEfetivar).length;
  const comNovo = maior.filter((c) => c.feitosDireto).length;

  const items = [
    { id: "todos", label: "Clientes do Sisloc", value: `${fmtNum(clientes.length)} clientes`, sub: `${fmtNum(comAberto.length)} com contrato aberto · ${fmtNum(clientes.length - comAberto.length)} só com contratos encerrados em novembro`, extras: [outros ? `Efetivados no TOTVS e nunca faturados no Sisloc: ${fmtNum(outros)} clientes` : null], color: "text-white" },
    { id: "parou", label: "Podem ter parado", value: `${fmtNum(parou.length)} clientes`, sub: `${fmtNum(parouAberto.length)} com contrato aberto no Sisloc · ${fmtNum(parou.length - parouAberto.length)} encerraram tudo em novembro`, extras: [faturando.length ? `Com contrato aberto faturado de outubro para cá: ${brl(soma(faturando, "valorVivo"))} · ${fmtNum(faturando.length)} clientes` : null], color: "text-red-400", destaque: true },
    { id: "reduziu", label: "Podem ter reduzido", value: `${fmtNum(reduziu.length)} clientes`, sub: dePara(reduziu), extras: [aEfetivar ? `Com contrato a cadastrar ou efetivar no TOTVS: ${fmtNum(aEfetivar)} clientes` : null], color: "text-amber-400", destaque: true },
    { id: "igual", label: "Mesmo valor", value: `${fmtNum(igual.length)} clientes`, sub: `${brl(soma(igual, "valorSisloc"))} por período`, extras: [], color: "text-green-400" },
    { id: "maior", label: "Valor maior", value: `${fmtNum(maior.length)} clientes`, sub: dePara(maior), extras: [comNovo ? `Com contrato novo feito direto no TOTVS: ${fmtNum(comNovo)} clientes` : null], color: "text-green-400" },
  ];
  const painel = useCards("clientes", items);
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <CardsMenu {...painel} className="col-span-full flex justify-end" />
      {painel.cards.map((i) => <GoLiveKpiCard key={i.id} item={i} arrasto={painel.arrastar(i)} ativo={selecionado === i.id} voltar="Voltar aos clientes que podem ter parado ou reduzido" onClick={() => onSelecionar(i.id)} />)}
    </div>
  );
}