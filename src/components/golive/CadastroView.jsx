import { useMemo, useState } from "react";
import { Filter } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { casaBusca } from "@/lib/goLive/conciliar";
import { CADASTRO, CADASTRO_PENDENTE } from "@/lib/goLive/regras";
import { COLUNAS_PAINEL, colunasTotvs, filtrarColunas, moverColuna } from "@/lib/goLive/colunas";
import { botao } from "@/lib/goLive/estilo";
import useColunas from "@/lib/goLive/useColunas";
import ColunasMenu from "./ColunasMenu";
import CadastroKpis from "./CadastroKpis";
import CadastroTable from "./CadastroTable";
import FiltroContratos from "./FiltroContratos";
import NotaInfo from "./NotaInfo";
import VisualizarPlanilha from "./VisualizarPlanilha";

const PADRAO = "pendente";
const ORDEM = Object.fromEntries(CADASTRO.map((c, i) => [c.id, i]));
const OPCOES = [{ id: PADRAO, label: "Com pendência" }, { id: "todos", label: "Todos os contratos" }, ...CADASTRO];

// Conferência de cadastro: todo contrato do Sisloc está no TOTVS, efetivado e com fatura emitida?
// O contador clicado e o seletor de resultado são o mesmo filtro da lista.
export default function CadastroView({ linhas, colunasPlanilha, filial, busca }) {
  const [filtro, setFiltro] = useState(PADRAO);
  const [verFiltros, setVerFiltros] = useState(false);
  // Colunas da lista: as do painel e todas as da planilha do TOTVS; o usuário escolhe quais vê, a ordem e filtra por elas.
  const todas = useMemo(() => [...COLUNAS_PAINEL, ...colunasTotvs(colunasPlanilha)], [colunasPlanilha]);
  const [ids, salvarColunas] = useColunas(todas);
  const colunas = useMemo(() => ids.map((id) => todas.find((c) => c.id === id)), [ids, todas]);
  const [filtros, setFiltros] = useState({});
  const comFiltro = colunas.filter((c) => filtros[c.id]?.trim()).length;
  // O que está valendo na lista (o resultado, a busca e os filtros de coluna), para a janela "Visualizar" dizer.
  const recorte = [OPCOES.find((o) => o.id === filtro).label, busca.trim() && `busca "${busca.trim()}"`, comFiltro > 0 && (comFiltro === 1 ? "1 filtro de coluna" : `${comFiltro} filtros de coluna`)].filter(Boolean).join(", ");
  const mover = (de, para) => { const novas = moverColuna(ids, de, para); if (novas !== ids) salvarColunas(novas); };
  const contratos = useMemo(() => linhas.filter((l) => l.cadastro)
    .sort((a, b) => ORDEM[a.cadastro] - ORDEM[b.cadastro] || a.filial.localeCompare(b.filial) || a.nome.localeCompare(b.nome, "pt-BR")), [linhas]);
  const visiveis = useMemo(() => filtrarColunas(contratos.filter((l) => (filtro === "todos" || (filtro === PADRAO ? CADASTRO_PENDENTE.includes(l.cadastro) : l.cadastro === filtro)) && casaBusca(l, busca)), colunas, filtros), [contratos, filtro, busca, colunas, filtros]);

  return (
    <div className="space-y-5">
      <CadastroKpis linhas={contratos} selecionado={filtro} onSelecionar={(id) => setFiltro(id === filtro ? PADRAO : id)} />
      <FiltroContratos rotulo="Resultado" opcoes={OPCOES} valor={filtro} onValor={setFiltro}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(contratos.length)} contratos do Sisloc${filial ? ` na filial ${filial}` : ""}`}>
        {comFiltro > 0 && <button type="button" onClick={() => setFiltros({})} className="text-xs text-golive-accent hover:underline">Limpar {comFiltro === 1 ? "o filtro de coluna" : `os ${comFiltro} filtros de coluna`}</button>}
        <button type="button" onClick={() => setVerFiltros(!verFiltros)} aria-pressed={verFiltros} className={botao}>
          <Filter className="h-4 w-4" /> Filtros por coluna {comFiltro > 0 && <span className="h-2 w-2 rounded-full bg-golive-accent" />}
        </button>
        <ColunasMenu todas={todas} ids={ids} onChange={salvarColunas} />
        <VisualizarPlanilha linhas={visiveis} colunas={colunas} total={todas.length} recorte={recorte} />
        <NotaInfo>
          Contratos do Sisloc = fichas de locação abertas no fim de novembro de 2026 e as encerradas dentro do mês. Cadastrado = existe projeto no TOTVS com o número da ficha no Cont.Legado, na mesma filial (ou, quando não há, com o mesmo número e o mesmo cliente em outra filial). Efetivado = pelo menos um desses projetos com status Efetivado. Fatura emitida = fatura do relatório de faturas emitidas no TOTVS, ligada ao projeto efetivado pela filial e pelo número do projeto: sem nenhuma, o contrato não foi faturado no TOTVS; "parte dos itens sem fatura" marca o contrato faturado que ainda tem item de valor fora das faturas. O contrato não efetivado que já tem fatura emitida sai marcado "com fatura emitida: auditar". Colunas marcadas TOTVS = as da planilha do TOTVS, com os dados dos projetos ligados ao contrato: ficam vazias no contrato sem projeto no TOTVS e, no contrato com mais de um projeto, os valores diferentes aparecem separados por |. Em Colunas, escolha quais aparecem; para mudar uma de lugar, arraste o título dela. Em Filtros por coluna, abra o filtro de cada coluna, logo abaixo do título.
        </NotaInfo>
      </FiltroContratos>
      <CadastroTable linhas={visiveis} colunas={colunas} filtros={filtros} comFiltros={verFiltros} onFiltro={(id, v) => setFiltros((f) => ({ ...f, [id]: v }))} onMover={mover} />
    </div>
  );
}