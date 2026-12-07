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
import CoberturaFiliais from "@/components/golive/CoberturaFiliais";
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
  const parciais = dados?.filiais.filter((f) => f.status === "parcial") || [];

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-5">
      <div className="pr-14">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><GitCompareArrows className="w-6 h-6 text-purple-400" /> Go-live TOTVS — Sisloc × TOTVS</h1>
        <p className="text-sm text-gray-400 mt-1">
          Mês de {GO_LIVE.rotulo}: o valor que as fichas de locação vinham faturando no Sisloc, comparado com o que o TOTVS faturou nos projetos com Cont.Legado (importados do Sisloc). Projeto sem Cont.Legado é contrato feito direto no TOTVS e não entra na comparação. Nada é alterado em nenhum dos sistemas.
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
              <span>Esta extração não traz a coluna Cont.Legado. A comparação com o Sisloc só vale para os projetos que têm Cont.Legado (importados do Sisloc); os demais são contratos feitos direto no TOTVS. Sem a coluna o painel não compara nada. Envie a extração com as colunas Filial, Nro. Projeto e Cont.Legado.</span>
            </div>
          )}
          {parciais.length > 0 && (
            <div className={aviso}>
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>Extração parcial em {parciais.map((f) => (f.ref ? `${f.filial} (${fmtNum(f.extraidos)} de ${fmtNum(f.ref)} pedidos)` : f.filial)).join(", ")}.{dados.temLegado && ' Nessas filiais os valores são provisórios e quem ainda não tem pedido aparece como "Aguardando extração".'}</span>
            </div>
          )}
          <CoberturaFiliais filiais={dados.filiais} selecionada={filial} onSelect={setFilial} />
          <FichasClasses linhas={daFilial} />

          {dados.temLegado && (
          <>
          <GoLiveKpis linhas={daFilial} temLegado={dados.temLegado} />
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
            <span className="text-xs text-gray-500">{fmtNum(visiveis.length)} de {fmtNum(daFilial.length)} clientes{filial ? ` na filial ${filial}` : ""}</span>
          </div>
          <ConciliacaoTable linhas={visiveis} temLegado={dados.temLegado} />
          <p className="text-xs text-gray-500">
            Vinha faturando = última fatura não complementar da ficha aberta no Sisloc, quando ela cobria até outubro ou novembro de 2026 e a ficha não foi faturada no próprio Sisloc em novembro. As demais fichas ficam fora desse valor e aparecem no quadro de fichas e no detalhe do cliente. Diferença de até R$ 1,00 conta como sem diferença (arredondamento). Pedidos emitidos depois de novembro não entram na diferença.
          </p>
          </>
          )}
        </>
      )}
      {dados && !extracao.isLoading && !extracao.data && !erro && <div className="text-gray-500 text-center py-12">Envie a planilha de pedidos extraída do TOTVS para montar a comparação.</div>}
    </div>
  );
}