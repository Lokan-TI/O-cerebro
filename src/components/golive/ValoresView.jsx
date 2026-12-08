import { useMemo, useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { casaBusca } from "@/lib/goLive/conciliar";
import { COM_DIFERENCA, SITUACOES } from "@/lib/goLive/regras";
import ConciliacaoTable from "./ConciliacaoTable";
import FichasClasses from "./FichasClasses";
import FiltroContratos from "./FiltroContratos";
import GoLiveKpis from "./GoLiveKpis";

const OPCOES = [{ id: "diferenca", label: "Com diferença" }, { id: "todas", label: "Todas as situações" }, ...SITUACOES];

// Comparação de valores: o que cada ficha vinha faturando no Sisloc contra o Val. Projeto efetivado no TOTVS.
export default function ValoresView({ linhas, filiais, filial, busca, onBusca }) {
  const [situacao, setSituacao] = useState("diferenca");
  const visiveis = useMemo(() => linhas.filter((l) => (situacao === "todas" || (situacao === "diferenca" ? COM_DIFERENCA.includes(l.situacao) : l.situacao === situacao)) && casaBusca(l, busca)), [linhas, situacao, busca]);

  return (
    <>
      <FichasClasses linhas={linhas} />
      <GoLiveKpis linhas={linhas} filiais={filiais} />
      <FiltroContratos opcoes={OPCOES} valor={situacao} onValor={setSituacao} busca={busca} onBusca={onBusca}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(linhas.length)} contratos${filial ? ` na filial ${filial}` : ""}`} />
      <ConciliacaoTable linhas={visiveis} />
      <p className="text-xs text-gray-500">
        Todos os contratos do relatório do Sisloc entram na comparação, abertos e encerrados em novembro. Vinha faturando = última fatura não complementar da ficha no Sisloc (a gerada em novembro, quando existe; senão, a última antes do período). A ficha cuja última fatura cobria só até antes de outubro de 2026 entra do mesmo jeito e fica sinalizada na coluna "Cobre até". Efetivado no TOTVS = soma do Val. Projeto dos projetos efetivados com o número da ficha no Cont.Legado; projeto em digitação ou perdido não conta. Diferença de até R$ 1,00 conta como sem diferença (arredondamento). "Sem faturamento" = projeto efetivado sem nenhum item com Ult. Faturam na planilha.
      </p>
    </>
  );
}