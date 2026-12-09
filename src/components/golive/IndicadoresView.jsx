import { useMemo, useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { casaIndicador, indicadores } from "@/lib/goLive/indicadores";
import FaturadoClientesTable from "./FaturadoClientesTable";
import FiltroContratos from "./FiltroContratos";
import IndicadoresKpis from "./IndicadoresKpis";
import NaoEfetivadosTable from "./NaoEfetivadosTable";
import PeriodoFiltro from "./PeriodoFiltro";

const OPCOES = [
  { id: "legado", label: "Faturado por cliente legado" },
  { id: "faturado", label: "Faturado por cliente, todos" },
  { id: "nao_efetivados", label: "Contratos não efetivados" },
];

// Indicadores do TOTVS com filtro de período: os contratos que não viraram efetivos e o valor deles, o faturado
// no total e o dos clientes legado. O card clicado e o seletor são o mesmo filtro da lista.
export default function IndicadoresView({ dados, filial, busca, onBusca }) {
  const [periodo, setPeriodo] = useState({ de: "", ate: "" });
  const [lista, setLista] = useState("legado");
  const { naoEfetivados, clientes } = useMemo(() => indicadores(dados, filial, periodo), [dados, filial, periodo]);
  const contratos = lista === "nao_efetivados";
  const daLista = contratos ? naoEfetivados : lista === "legado" ? clientes.filter((c) => c.legado) : clientes;
  const visiveis = daLista.filter((x) => casaIndicador(x, busca));

  return (
    <>
      <PeriodoFiltro periodo={periodo} onPeriodo={setPeriodo} />
      <IndicadoresKpis naoEfetivados={naoEfetivados} clientes={clientes} selecionado={lista} onSelecionar={setLista} />
      <FiltroContratos opcoes={OPCOES} valor={lista} onValor={setLista} busca={busca} onBusca={onBusca}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(daLista.length)} ${contratos ? "contratos" : "clientes"}${filial ? ` na filial ${filial}` : ""}`} />
      {contratos ? <NaoEfetivadosTable projetos={visiveis} /> : <FaturadoClientesTable clientes={visiveis} />}
      <p className="text-xs text-gray-500">
        Indicadores só do TOTVS, pela extração em uso, na filial do projeto. Não efetivados = contratos com status diferente de Efetivado (em digitação ou perdidos), pelo Val. Projeto; no período vale a data de inclusão (Dt.Inclusao). Faturado = itens com data de último faturamento (Ult. Faturam) no período, cada um pelo Vr.Base, o valor do item que fecha com o Val. Projeto. A extração não traz as notas emitidas, só o último faturamento de cada item: o item faturado mais de uma vez conta uma vez, pela data mais recente, e por isso um período anterior ao último faturamento aparece menor do que foi. Essa data marca até onde o item foi faturado e pode ser posterior ao dia da extração. Cliente legado = cliente com contrato no relatório do Sisloc ou com contrato no TOTVS que traz Cont.Legado, reunido pelos 8 primeiros dígitos do CNPJ ou do CPF; o faturado dele soma os contratos migrados e os novos, feitos direto no TOTVS.
      </p>
    </>
  );
}