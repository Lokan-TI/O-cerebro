import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { AlertTriangle, GitCompareArrows, Loader2, Search } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin } from "@/lib/access";
import { useErpSource, ALL_SOURCES_ID } from "@/lib/ErpSourceContext";
import { fmtNum } from "@/lib/erpFormat";
import { conciliar } from "@/lib/goLive/conciliar";
import { COM_DIFERENCA, GO_LIVE, SITUACOES } from "@/lib/goLive/regras";
import { erroMsg } from "@/lib/goLive/formato";
import useGoLiveDados from "@/lib/goLive/useGoLiveDados";
import ExtracaoUpload from "@/components/golive/ExtracaoUpload";
import FiliaisResumo from "@/components/golive/FiliaisResumo";
import GoLiveKpis from "@/components/golive/GoLiveKpis";
import FichasClasses from "@/components/golive/FichasClasses";
import ConciliacaoTable from "@/components/golive/ConciliacaoTable";

const field = "bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white";
const aviso = "border border-amber-700/50 bg-amber-950/20 rounded-xl p-4 text-sm text-amber-200 flex gap-2";

// Acompanhamento do go-live: fichas de locação do Sisloc x projetos do TOTVS importados delas (Cont.Legado).
export default function GoLiveTotvs() {
  const { user } = useAuth();
  const { selectedSource } = useErpSource();
  const sourceId = selectedSource?.id && selectedSource.id !== ALL_SOURCES_ID ? selectedSource.id : undefined;
  const podeVer = isAdmin(user) || user?.role === "gestor";
  const { fichas, extracao } = useGoLiveDados(sourceId, podeVer);
  const [filial, setFilial] = useState(null);
  const [situacao, setSituacao] = useState("diferenca");
  const [busca, setBusca] = useState("");

  const dados = useMemo(() => (fichas.data ? conciliar(fichas.data, extracao.data) : null), [fichas.data, extracao.data]);
  const daFilial = useMemo(() => (dados ? dados.linhas.filter((l) => !filial || l.filial === filial) : []), [dados, filial]);
  const visiveis = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return daFilial.filter((l) => (situacao === "todas" || (situacao === "diferenca" ? COM_DIFERENCA.includes(l.situacao) : l.situacao === situacao))
      && (!q || l.nome.toLowerCase().includes(q) || l.cod.includes(q) || l.fichas.some((f) => String(f.numero).includes(q)) || l.projetos.some((p) => p.numero.includes(q))));
  }, [daFilial, situacao, busca]);

  if (!podeVer) return <Navigate to="/ErpCrmDashboard?tab=executiva" replace />;
  const erro = fichas.error || extracao.error;
  const filiaisVisiveis = dados ? dados.filiais.filter((f) => !filial || f.filial === filial) : [];

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-5">
      <div className="pr-14">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><GitCompareArrows className="w-6 h-6 text-purple-400" /> Go-live TOTVS — Sisloc × TOTVS</h1>
        <p className="text-sm text-gray-400 mt-1">
          Contrato a contrato: o valor que cada ficha de locação vinha faturando no Sisloc em {GO_LIVE.rotulo}, comparado com o valor do projeto do TOTVS que traz o número dela no Cont.Legado (importado do Sisloc). Projeto sem Cont.Legado é contrato feito direto no TOTVS e não entra na comparação. Nada é alterado em nenhum dos sistemas.
        </p>
      </div>

      <ExtracaoUpload extracao={extracao.data} user={user} podeEnviar={isAdmin(user)} />

      {erro && <div className="border border-red-700/50 bg-red-950/30 rounded-xl p-4 text-sm text-red-300 flex gap-2"><AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> {erroMsg(erro)}</div>}
      {(fichas.isLoading || extracao.isLoading) && <div className="text-gray-500 text-center py-12 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Carregando as fichas do Sisloc e a extração do TOTVS…</div>}

      {dados && extracao.data && (
        <>
          {!dados.temLegado && (
            <div className={aviso}>
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>A planilha em uso não traz a coluna Cont.Legado, que liga cada projeto do TOTVS à ficha do Sisloc. Sem ela o painel não compara nada. Envie a planilha de contratos com as colunas Filial, Nro.Projeto, Cont.Legado, Status e Val. Projeto.</span>
            </div>
          )}
          <FiliaisResumo filiais={dados.filiais} selecionada={filial} onSelect={setFilial} />
          <FichasClasses linhas={daFilial} />

          {dados.temLegado && (
          <>
          <GoLiveKpis linhas={daFilial} filiais={filiaisVisiveis} />
          <div className="flex flex-wrap items-center gap-3">
            <select value={situacao} onChange={(e) => setSituacao(e.target.value)} className={field}>
              <option value="diferenca">Com diferença</option>
              <option value="todas">Todas as situações</option>
              {SITUACOES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Cliente, código, ficha ou projeto" className={`${field} w-full pl-9`} />
            </div>
            <span className="text-xs text-gray-500">{fmtNum(visiveis.length)} de {fmtNum(daFilial.length)} contratos{filial ? ` na filial ${filial}` : ""}</span>
          </div>
          <ConciliacaoTable linhas={visiveis} />
          <p className="text-xs text-gray-500">
            Todos os contratos do relatório do Sisloc entram na comparação, abertos e encerrados em novembro. Vinha faturando = última fatura não complementar da ficha no Sisloc (a gerada em novembro, quando existe; senão, a última antes do período). A ficha cuja última fatura cobria só até antes de outubro de 2026 entra do mesmo jeito e fica sinalizada na coluna "Cobre até". Efetivado no TOTVS = soma do Val. Projeto dos projetos efetivados com o número da ficha no Cont.Legado; projeto em digitação ou perdido não conta. Diferença de até R$ 1,00 conta como sem diferença (arredondamento). "Sem faturamento" = projeto efetivado sem nenhum item com Ult. Faturam na planilha.
          </p>
          </>
          )}
        </>
      )}
      {dados && !extracao.isLoading && !extracao.data && !erro && <div className="text-gray-500 text-center py-12">Envie a planilha de contratos extraída do TOTVS para montar a comparação.</div>}
    </div>
  );
}