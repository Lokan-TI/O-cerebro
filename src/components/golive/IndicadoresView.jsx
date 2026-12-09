import { fmtNum } from "@/lib/erpFormat";
import { br } from "@/lib/goLive/formato";
import { casaIndicador } from "@/lib/goLive/indicadores";
import FaturadoClientesTable from "./FaturadoClientesTable";
import FiltroContratos from "./FiltroContratos";
import NaoEfetivadosTable from "./NaoEfetivadosTable";

const OPCOES = [
  { id: "legado", label: "Faturado por cliente legado" },
  { id: "faturado", label: "Faturado por cliente, todos" },
  { id: "nao_efetivados", label: "Contratos não efetivados" },
];
// O período que está valendo, escolhido no topo do painel, dito junto da lista.
const noPeriodo = ({ de, ate }) => (de && ate ? ` · de ${br(de)} a ${br(ate)}` : de ? ` · a partir de ${br(de)}` : ate ? ` · até ${br(ate)}` : "");

// Listas dos indicadores do TOTVS: o faturado por cliente (os clientes legado ou todos) e os contratos que não
// viraram efetivos. Seguem o período e a filial escolhidos no topo do painel; o card clicado lá e o seletor daqui
// são o mesmo filtro.
export default function IndicadoresView({ indicadores, periodo, lista, onLista, filial, busca, onBusca }) {
  const contratos = lista === "nao_efetivados";
  const daLista = contratos ? indicadores.naoEfetivados : lista === "legado" ? indicadores.clientes.filter((c) => c.legado) : indicadores.clientes;
  const visiveis = daLista.filter((x) => casaIndicador(x, busca));

  return (
    <>
      <FiltroContratos opcoes={OPCOES} valor={lista} onValor={onLista} busca={busca} onBusca={onBusca}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(daLista.length)} ${contratos ? "contratos" : "clientes"}${filial ? ` na filial ${filial}` : ""}${noPeriodo(periodo)}`} />
      {contratos ? <NaoEfetivadosTable projetos={visiveis} /> : <FaturadoClientesTable clientes={visiveis} />}
      <p className="text-xs text-gray-500">
        Indicadores só do TOTVS, pela extração em uso, na filial do projeto e no período escolhido no topo do painel. Não efetivados = contratos com status diferente de Efetivado (em digitação ou perdidos), pelo Val. Projeto; no período vale a data de inclusão (Dt.Inclusao). Faturado = itens com data de último faturamento (Ult. Faturam) no período, cada um pelo Vr.Base, o valor do item que fecha com o Val. Projeto. A extração não traz as notas emitidas, só o último faturamento de cada item: o item faturado mais de uma vez conta uma vez, pela data mais recente, e por isso um período anterior ao último faturamento aparece menor do que foi. Essa data marca até onde o item foi faturado e pode ser posterior ao dia da extração. Cliente legado = cliente com contrato no relatório do Sisloc ou com contrato no TOTVS que traz Cont.Legado, reunido pelos 8 primeiros dígitos do CNPJ ou do CPF; o faturado dele soma os contratos migrados e os novos, feitos direto no TOTVS.
      </p>
    </>
  );
}