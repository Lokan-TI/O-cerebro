import IndicadoresKpis from "./IndicadoresKpis";
import PeriodoFiltro from "./PeriodoFiltro";

// Indicadores do TOTVS no topo do painel, com o filtro de período deles: os contratos que não viraram efetivos, o
// valor deles e o faturado, no total e dos clientes legado. Acompanham a filial selecionada. Clicar em um card
// abre a lista dele na aba Indicadores TOTVS.
export default function IndicadoresTopo({ indicadores, filial, periodo, onPeriodo, selecionado, onSelecionar }) {
  return (
    <section className="space-y-3">
      <p className="text-xs text-gray-500">Indicadores do TOTVS · {filial ? `filial ${filial}` : "todas as filiais"}</p>
      <PeriodoFiltro periodo={periodo} onPeriodo={onPeriodo} />
      <IndicadoresKpis naoEfetivados={indicadores.naoEfetivados} clientes={indicadores.clientes} selecionado={selecionado} onSelecionar={onSelecionar} />
      <p className="text-xs text-gray-500">
        Não efetivados = contratos do TOTVS em digitação ou perdidos, pelo Val. Projeto. Faturado = último faturamento de cada item, pelo valor do período dele: a extração não traz as notas emitidas. Clique em um card para abrir a lista dele na aba Indicadores TOTVS.
      </p>
    </section>
  );
}