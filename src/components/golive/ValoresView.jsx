import { useMemo, useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { casaBusca, recorte } from "@/lib/goLive/conciliar";
import { SITUACOES } from "@/lib/goLive/regras";
import ConciliacaoTable from "./ConciliacaoTable";
import FichasClasses from "./FichasClasses";
import FiltroContratos from "./FiltroContratos";
import GoLiveKpis from "./GoLiveKpis";
import NotaInfo from "./NotaInfo";
import Segmento from "./Segmento";

const PADRAO = "diferenca";
const OPCOES = [{ id: PADRAO, label: "Com diferença" }, { id: "todas", label: "Todas as situações" }, ...SITUACOES, { id: "sem_faturamento", label: "Efetivado sem faturamento no TOTVS" }];
const SUBABAS = [{ id: "geral", label: "Visão geral" }, { id: "contratos", label: "Contratos" }];

// Comparação de valores: o que cada ficha vinha faturando no Sisloc contra o Val. Projeto efetivado no TOTVS.
// A subaba Visão geral traz os indicadores e as fichas por classe; clicar em um indicador abre a subaba
// Contratos já no filtro dele, que é o mesmo do seletor de situação.
export default function ValoresView({ linhas, diretos, filiais, filial, busca }) {
  const [sub, setSub] = useState("geral");
  const [situacao, setSituacao] = useState(PADRAO);
  // Os projetos feitos direto no TOTVS ficam fora da comparação: só aparecem na lista no filtro deles.
  const direto = situacao === "direto";
  const base = direto ? diretos : linhas;
  const visiveis = useMemo(() => recorte(base, situacao).filter((l) => casaBusca(l, busca)), [base, situacao, busca]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Segmento opcoes={SUBABAS} valor={sub} onValor={setSub} />
        <div className="ml-auto">
          <NotaInfo>
            Todos os contratos do relatório do Sisloc entram na comparação, abertos e encerrados em novembro. Vinha faturando = última fatura não complementar da ficha no Sisloc (a gerada em novembro, quando existe; senão, a última antes do período). A ficha cuja última fatura cobria só até antes de outubro de 2026 entra do mesmo jeito e fica sinalizada na coluna "Cobre até". Efetivado no TOTVS = soma do Val. Projeto dos projetos efetivados com o número da ficha no Cont.Legado; projeto em digitação ou perdido não conta. Diferença de até R$ 1,00 conta como sem diferença (arredondamento). "Sem faturamento" = projeto efetivado sem nenhuma fatura no relatório de faturas emitidas do TOTVS.
          </NotaInfo>
        </div>
      </div>
      {sub === "geral" ? (
        <>
          <GoLiveKpis linhas={linhas} filiais={filiais} onSelecionar={(id) => { setSituacao(id); setSub("contratos"); }} />
          <FichasClasses linhas={linhas} />
        </>
      ) : (
        <>
          <FiltroContratos rotulo="Situação" opcoes={OPCOES} valor={situacao} onValor={setSituacao}
            resumo={`${fmtNum(visiveis.length)} de ${fmtNum(base.length)} ${direto ? "projetos feitos direto no TOTVS" : "contratos"}${filial ? ` na filial ${filial}` : ""}`} />
          <ConciliacaoTable linhas={visiveis} direto={direto} />
        </>
      )}
    </div>
  );
}