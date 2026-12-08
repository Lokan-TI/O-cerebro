import { useMemo, useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { casaBusca } from "@/lib/goLive/conciliar";
import { CADASTRO, CADASTRO_PENDENTE } from "@/lib/goLive/regras";
import CadastroKpis from "./CadastroKpis";
import CadastroTable from "./CadastroTable";
import FiltroContratos from "./FiltroContratos";

const ORDEM = Object.fromEntries(CADASTRO.map((c, i) => [c.id, i]));
const OPCOES = [{ id: "pendente", label: "Com pendência" }, { id: "todos", label: "Todos os contratos" }, ...CADASTRO];

// Conferência de cadastro: todo contrato do Sisloc está no TOTVS, efetivado e com data de último faturamento?
export default function CadastroView({ linhas, filial, busca, onBusca }) {
  const [filtro, setFiltro] = useState("pendente");
  const contratos = useMemo(() => linhas.filter((l) => l.cadastro)
    .sort((a, b) => ORDEM[a.cadastro] - ORDEM[b.cadastro] || a.filial.localeCompare(b.filial) || a.nome.localeCompare(b.nome, "pt-BR")), [linhas]);
  const visiveis = useMemo(() => contratos.filter((l) => (filtro === "todos" || (filtro === "pendente" ? CADASTRO_PENDENTE.includes(l.cadastro) : l.cadastro === filtro)) && casaBusca(l, busca)), [contratos, filtro, busca]);

  return (
    <>
      <CadastroKpis linhas={contratos} />
      <FiltroContratos opcoes={OPCOES} valor={filtro} onValor={setFiltro} busca={busca} onBusca={onBusca}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(contratos.length)} contratos do Sisloc${filial ? ` na filial ${filial}` : ""}`} />
      <CadastroTable linhas={visiveis} />
      <p className="text-xs text-gray-500">
        Contratos do Sisloc = fichas de locação abertas no fim de novembro de 2026 e as encerradas dentro do mês. Cadastrado = existe projeto no TOTVS com o número da ficha no Cont.Legado, na mesma filial (ou, quando não há, com o mesmo número e o mesmo cliente em outra filial). Efetivado = pelo menos um desses projetos com status Efetivado. Data de último faturamento = Ult. Faturam dos itens do projeto efetivado na planilha: sem nenhuma data, o contrato não foi faturado no TOTVS; "parte dos itens sem data" marca o contrato que tem itens com e sem data.
      </p>
    </>
  );
}