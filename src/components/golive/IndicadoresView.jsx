import { fmtNum } from "@/lib/erpFormat";
import { br } from "@/lib/goLive/formato";
import { casaIndicador } from "@/lib/goLive/indicadores";
import EfetivadosTable from "./EfetivadosTable";
import FaturadoClientesTable from "./FaturadoClientesTable";
import IndicadoresKpis from "./IndicadoresKpis";
import NaoEfetivadosTable from "./NaoEfetivadosTable";
import NotaInfo from "./NotaInfo";
import PeriodoFiltro from "./PeriodoFiltro";
import Segmento from "./Segmento";

// O período que está valendo, dito junto da lista.
const noPeriodo = ({ de, ate }) => (de && ate ? ` · de ${br(de)} a ${br(ate)}` : de ? ` · a partir de ${br(de)}` : ate ? ` · até ${br(ate)}` : "");

// Indicadores só do TOTVS: o período, os cinco cards e, nas subabas, as listas deles (os contratos que não
// viraram efetivos, os efetivados com faturamento e o faturado por cliente, dos clientes legado ou de todos). O
// card clicado abre a lista dele.
export default function IndicadoresView({ indicadores, periodo, onPeriodo, lista, onLista, filial, busca }) {
  const { naoEfetivados, efetivados, clientes } = indicadores;
  const legado = clientes.filter((c) => c.legado);
  const porCliente = lista === "legado" || lista === "faturado";
  const daLista = { nao_efetivados: naoEfetivados, efetivados, legado, faturado: clientes }[lista];
  const visiveis = daLista.filter((x) => casaIndicador(x, busca));
  const subabas = [{ id: "nao_efetivados", label: "Não efetivados", n: fmtNum(naoEfetivados.length) }, { id: "efetivados", label: "Efetivados com faturamento", n: fmtNum(efetivados.length) }, { id: "faturado", label: "Faturado por cliente", n: fmtNum(clientes.length) }];
  const origem = [{ id: "legado", label: "Só clientes legado", n: fmtNum(legado.length) }, { id: "faturado", label: "Todos os clientes", n: fmtNum(clientes.length) }];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <PeriodoFiltro periodo={periodo} onPeriodo={onPeriodo} />
        <span className="text-xs text-golive-muted">{filial ? `Filial ${filial}` : "Todas as filiais"}</span>
        <div className="ml-auto">
          <NotaInfo>
            Indicadores só do TOTVS, pela extração em uso, na filial do projeto e no período escolhido. Não efetivados = contratos com status diferente de Efetivado (em digitação ou perdidos), pelo Val. Projeto; no período vale a data de inclusão (Dt.Inclusao). Faturado = itens com data de último faturamento (Ult. Faturam) no período, cada um pelo Vr.Base, o valor do item que fecha com o Val. Projeto. Efetivados com faturamento = contratos com status Efetivado que têm pelo menos um item com essa data no período: são os contratos ativos gerando receita; os efetivados que ficam de fora aparecem no aviso do card. A extração não traz as notas emitidas, só o último faturamento de cada item: o item faturado mais de uma vez conta uma vez, pela data mais recente, e por isso um período anterior ao último faturamento aparece menor do que foi. Essa data marca até onde o item foi faturado e pode ser posterior ao dia da extração. Cliente legado = cliente com contrato no relatório do Sisloc ou com contrato no TOTVS que traz Cont.Legado, reunido pelos 8 primeiros dígitos do CNPJ ou do CPF; o faturado dele soma os contratos migrados e os novos, feitos direto no TOTVS.
          </NotaInfo>
        </div>
      </div>
      <IndicadoresKpis {...indicadores} selecionado={lista} onSelecionar={onLista} />
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Segmento opcoes={subabas} valor={porCliente ? "faturado" : lista} onValor={(id) => { if (id !== "faturado") onLista(id); else if (!porCliente) onLista("legado"); }} />
        {porCliente && <Segmento opcoes={origem} valor={lista} onValor={onLista} />}
        <span className="text-xs tabular-nums text-golive-muted">{fmtNum(visiveis.length)} de {fmtNum(daLista.length)} {porCliente ? "clientes" : "contratos"}{filial ? ` na filial ${filial}` : ""}{noPeriodo(periodo)}</span>
      </div>
      {lista === "nao_efetivados" && <NaoEfetivadosTable projetos={visiveis} />}
      {lista === "efetivados" && <EfetivadosTable projetos={visiveis} />}
      {porCliente && <FaturadoClientesTable clientes={visiveis} />}
    </div>
  );
}