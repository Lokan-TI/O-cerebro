import { fmtNum } from "@/lib/erpFormat";
import { br } from "@/lib/goLive/formato";
import { casaIndicador } from "@/lib/goLive/indicadores";
import FaturadoClientesTable from "./FaturadoClientesTable";
import FaturadoContratosTable from "./FaturadoContratosTable";
import IndicadoresKpis from "./IndicadoresKpis";
import IndicadoresNota from "./IndicadoresNota";
import NaoEfetivadosTable from "./NaoEfetivadosTable";
import PeriodoFiltro from "./PeriodoFiltro";
import Segmento from "./Segmento";

// O período que está valendo, dito junto da lista.
const noPeriodo = ({ de, ate }) => (de && ate ? ` · de ${br(de)} a ${br(ate)}` : de ? ` · a partir de ${br(de)}` : ate ? ` · até ${br(ate)}` : "");
// A subaba de cada lista e a lista que cada subaba abre primeiro.
const SUBABA = { nao_efetivados: "nao_efetivados", efetivados: "contratos", outro_status: "contratos", legado: "clientes", faturado: "clientes" };
const ABRE = { nao_efetivados: "nao_efetivados", contratos: "efetivados", clientes: "legado" };

// Indicadores só do TOTVS: o período, os cinco cards e, nas subabas, as listas deles: os contratos que não
// viraram efetivos, os efetivados com faturamento (todos ou só os que a extração traz com outro status) e o
// faturado por cliente (dos clientes legado ou de todos). O card clicado abre a lista dele.
export default function IndicadoresView({ indicadores, periodo, onPeriodo, lista, onLista, filial, busca }) {
  const { naoEfetivados, efetivados, comOutroStatus, clientes } = indicadores;
  const legado = clientes.filter((c) => c.legado);
  const subaba = SUBABA[lista];
  const daLista = { nao_efetivados: naoEfetivados, efetivados, outro_status: comOutroStatus, legado, faturado: clientes }[lista];
  const visiveis = daLista.filter((x) => casaIndicador(x, busca));
  const subabas = [{ id: "nao_efetivados", label: "Não efetivados", n: fmtNum(naoEfetivados.length) }, { id: "contratos", label: "Efetivados com faturamento", n: fmtNum(efetivados.length) }, { id: "clientes", label: "Faturado por cliente", n: fmtNum(clientes.length) }];
  const recortes = {
    contratos: [{ id: "efetivados", label: "Todos", n: fmtNum(efetivados.length) }, { id: "outro_status", label: "Com outro status na extração", n: fmtNum(comOutroStatus.length) }],
    clientes: [{ id: "legado", label: "Só clientes legado", n: fmtNum(legado.length) }, { id: "faturado", label: "Todos os clientes", n: fmtNum(clientes.length) }],
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <PeriodoFiltro periodo={periodo} onPeriodo={onPeriodo} />
        <span className="text-xs text-golive-muted">{filial ? `Filial ${filial}` : "Todas as filiais"}</span>
        <div className="ml-auto"><IndicadoresNota /></div>
      </div>
      <IndicadoresKpis {...indicadores} selecionado={lista === "outro_status" ? "efetivados" : lista} onSelecionar={onLista} />
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Segmento opcoes={subabas} valor={subaba} onValor={(id) => { if (id !== subaba) onLista(ABRE[id]); }} />
        {recortes[subaba] && <Segmento opcoes={recortes[subaba]} valor={lista} onValor={onLista} />}
        <span className="text-xs tabular-nums text-golive-muted">{fmtNum(visiveis.length)} de {fmtNum(daLista.length)} {subaba === "clientes" ? "clientes" : "contratos"}{filial ? ` na filial ${filial}` : ""}{noPeriodo(periodo)}</span>
      </div>
      {subaba === "nao_efetivados" && <NaoEfetivadosTable projetos={visiveis} />}
      {subaba === "contratos" && <FaturadoContratosTable projetos={visiveis} />}
      {subaba === "clientes" && <FaturadoClientesTable clientes={visiveis} />}
    </div>
  );
}