import { useMemo, useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { casaBusca } from "@/lib/goLive/conciliar";
import { CADASTRO, CADASTRO_PENDENTE } from "@/lib/goLive/regras";
import { COLUNAS_PAINEL, colunasTotvs, filtrarColunas, moverColuna } from "@/lib/goLive/colunas";
import useColunas from "@/lib/goLive/useColunas";
import ColunasMenu from "./ColunasMenu";
import CadastroKpis from "./CadastroKpis";
import CadastroTable from "./CadastroTable";
import FiltroContratos from "./FiltroContratos";
import VisualizarPlanilha from "./VisualizarPlanilha";

const ORDEM = Object.fromEntries(CADASTRO.map((c, i) => [c.id, i]));
const OPCOES = [{ id: "pendente", label: "Com pendência" }, { id: "todos", label: "Todos os contratos" }, ...CADASTRO];

// Conferência de cadastro: todo contrato do Sisloc está no TOTVS, efetivado e com data de último faturamento?
export default function CadastroView({ linhas, colunasPlanilha, filial, busca, onBusca }) {
  const [filtro, setFiltro] = useState("pendente");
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
  const visiveis = useMemo(() => filtrarColunas(contratos.filter((l) => (filtro === "todos" || (filtro === "pendente" ? CADASTRO_PENDENTE.includes(l.cadastro) : l.cadastro === filtro)) && casaBusca(l, busca)), colunas, filtros), [contratos, filtro, busca, colunas, filtros]);

  return (
    <>
      <CadastroKpis linhas={contratos} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-0">
          <FiltroContratos opcoes={OPCOES} valor={filtro} onValor={setFiltro} busca={busca} onBusca={onBusca}
            resumo={`${fmtNum(visiveis.length)} de ${fmtNum(contratos.length)} contratos do Sisloc${filial ? ` na filial ${filial}` : ""}`} />
        </div>
        {comFiltro > 0 && <button type="button" onClick={() => setFiltros({})} className="text-xs text-purple-300 hover:text-purple-200">Limpar {comFiltro === 1 ? "o filtro de coluna" : `os ${comFiltro} filtros de coluna`}</button>}
        <VisualizarPlanilha linhas={visiveis} colunas={colunas} total={todas.length} recorte={recorte} />
        <ColunasMenu todas={todas} ids={ids} onChange={salvarColunas} />
      </div>
      <CadastroTable linhas={visiveis} colunas={colunas} filtros={filtros} onFiltro={(id, v) => setFiltros((f) => ({ ...f, [id]: v }))} onMover={mover} />
      <p className="text-xs text-gray-500">
        Contratos do Sisloc = fichas de locação abertas no fim de novembro de 2026 e as encerradas dentro do mês. Cadastrado = existe projeto no TOTVS com o número da ficha no Cont.Legado, na mesma filial (ou, quando não há, com o mesmo número e o mesmo cliente em outra filial). Efetivado = pelo menos um desses projetos com status Efetivado. Data de último faturamento = Ult. Faturam dos itens do projeto efetivado na planilha: sem nenhuma data, o contrato não foi faturado no TOTVS; "parte dos itens sem data" marca o contrato que tem itens com e sem data. Colunas marcadas TOTVS = as da planilha do TOTVS, com os dados dos projetos ligados ao contrato: ficam vazias no contrato sem projeto no TOTVS e, no contrato com mais de um projeto, os valores diferentes aparecem separados por |. Em Colunas, escolha quais aparecem; para mudar uma de lugar, arraste o título dela.
      </p>
    </>
  );
}