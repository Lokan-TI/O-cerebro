import { FileSpreadsheet } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { botao } from "@/lib/goLive/estilo";
import { br } from "@/lib/goLive/formato";
import { casaIndicador } from "@/lib/goLive/indicadores";
import { exportarIndicador } from "@/lib/goLive/indicadoresExcel";
import FaturadoClientesTable from "./FaturadoClientesTable";
import FaturadoContratosTable from "./FaturadoContratosTable";
import IndicadoresKpis from "./IndicadoresKpis";
import IndicadoresNota from "./IndicadoresNota";
import NaoEfetivadosTable from "./NaoEfetivadosTable";
import NaoFaturadosTable from "./NaoFaturadosTable";
import PeriodoFiltro from "./PeriodoFiltro";
import Segmento from "./Segmento";

// O período que está valendo, dito junto da lista.
const noPeriodo = ({ de, ate }) => (de && ate ? ` · de ${br(de)} a ${br(ate)}` : de ? ` · a partir de ${br(de)}` : ate ? ` · até ${br(ate)}` : "");
// A subaba de cada lista e a lista que cada subaba abre primeiro.
const SUBABA = { nao_efetivados: "nao_efetivados", efetivados: "contratos", com_legado: "contratos", sem_legado: "contratos", a_faturar: "a_faturar", legado: "clientes", faturado: "clientes", auditar: "auditar", fora: "auditar" };
const ABRE = { nao_efetivados: "nao_efetivados", contratos: "efetivados", a_faturar: "a_faturar", clientes: "faturado", auditar: "auditar" };

// Indicadores só do TOTVS: o período, os cards e, nas subabas, as listas deles: os contratos que não viraram
// efetivos, os efetivados com faturamento (só os de status Efetivado com fatura emitida no período; todos, só os
// com Cont.Legado ou só os sem), os efetivados ainda não faturados, o faturado por cliente (de todos ou dos
// clientes legado) e as faturas a auditar (as de contrato em digitação ou perdido e as de projeto que não está na
// extração). O card clicado abre a lista dele. "Exportar Excel" baixa a lista aberta inteira, em tabela.
export default function IndicadoresView({ indicadores, periodo, onPeriodo, lista, onLista, filial, busca }) {
  const { naoEfetivados, efetivados, comOutroStatus, foraDaExtracao, naoFaturados, clientes, alcance } = indicadores;
  // Quanto do que há nas planilhas o período cobre: mostra que ele está valendo mesmo quando os cards não mudam.
  const cobreTudo = alcance.noPeriodo === alcance.faturas && naoEfetivados.length === alcance.naoEfetivados;
  const cobertura = cobreTudo
    ? `O período cobre todas as ${fmtNum(alcance.faturas)} faturas do relatório e os ${fmtNum(alcance.naoEfetivados)} contratos não efetivados: os cards ficam iguais aos de todo o período.`
    : `No período: ${fmtNum(alcance.noPeriodo)} das ${fmtNum(alcance.faturas)} faturas do relatório · ${fmtNum(naoEfetivados.length)} dos ${fmtNum(alcance.naoEfetivados)} contratos não efetivados`;
  const legado = clientes.filter((c) => c.legado);
  const subaba = SUBABA[lista];
  const [comLegado, semLegado] = [efetivados.filter((p) => p.legado), efetivados.filter((p) => !p.legado)];
  const daLista = { nao_efetivados: naoEfetivados, efetivados, com_legado: comLegado, sem_legado: semLegado, a_faturar: naoFaturados, legado, faturado: clientes, auditar: comOutroStatus, fora: foraDaExtracao }[lista];
  const visiveis = daLista.filter((x) => casaIndicador(x, busca));
  const subabas = [{ id: "nao_efetivados", label: "Não efetivados", n: fmtNum(naoEfetivados.length) }, { id: "contratos", label: "Efetivados com faturamento", n: fmtNum(efetivados.length) }, { id: "a_faturar", label: "Ainda não faturados", n: fmtNum(naoFaturados.length) }, { id: "clientes", label: "Faturado por cliente", n: fmtNum(clientes.length) },
    { id: "auditar", label: "Com fatura, a auditar", n: fmtNum(comOutroStatus.length + foraDaExtracao.length) }];
  const recortes = {
    contratos: [{ id: "efetivados", label: "Todos", n: fmtNum(efetivados.length) }, { id: "com_legado", label: "Com Cont.Legado", n: fmtNum(comLegado.length) }, { id: "sem_legado", label: "Sem Cont.Legado", n: fmtNum(semLegado.length) }],
    clientes: [{ id: "faturado", label: "Todos os clientes", n: fmtNum(clientes.length) }, { id: "legado", label: "Só clientes legado", n: fmtNum(legado.length) }],
    auditar: [{ id: "auditar", label: "Sem estar efetivados", n: fmtNum(comOutroStatus.length) }, { id: "fora", label: "Projeto fora da extração", n: fmtNum(foraDaExtracao.length) }],
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <PeriodoFiltro periodo={periodo} onPeriodo={onPeriodo} alcance={alcance} />
        <span className="text-xs text-golive-muted">{filial ? `Filial ${filial}` : "Todas as filiais"}</span>
        {!!(periodo.de || periodo.ate) && <p className={`order-last w-full text-xs tabular-nums ${cobreTudo ? "text-golive-warn" : "text-golive-muted"}`}>{cobertura}</p>}
        <div className="ml-auto"><IndicadoresNota /></div>
      </div>
      <IndicadoresKpis {...indicadores} selecionado={lista} onSelecionar={onLista} />
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Segmento opcoes={subabas} valor={subaba} onValor={(id) => { if (id !== subaba) onLista(ABRE[id]); }} />
        {recortes[subaba] && <Segmento opcoes={recortes[subaba]} valor={lista} onValor={onLista} />}
        <span className="text-xs tabular-nums text-golive-muted">{fmtNum(visiveis.length)} de {fmtNum(daLista.length)} {subaba === "clientes" ? "clientes" : "contratos"}{filial ? ` na filial ${filial}` : ""}{subaba === "a_faturar" ? " · sem fatura emitida, em qualquer período" : noPeriodo(periodo)}</span>
        <button type="button" className={`${botao} ml-auto`} disabled={!visiveis.length} onClick={() => exportarIndicador(lista, visiveis, filial)}
          title="Baixa em Excel todas as linhas desta lista, na filial, no período e na busca que estão valendo">
          <FileSpreadsheet className="h-4 w-4" /> Exportar Excel
        </button>
      </div>
      {subaba === "nao_efetivados" && <NaoEfetivadosTable projetos={visiveis} />}
      {(subaba === "contratos" || subaba === "auditar") && <FaturadoContratosTable key={lista} projetos={visiveis} />}
      {subaba === "a_faturar" && <NaoFaturadosTable projetos={visiveis} />}
      {subaba === "clientes" && <FaturadoClientesTable clientes={visiveis} />}
    </div>
  );
}