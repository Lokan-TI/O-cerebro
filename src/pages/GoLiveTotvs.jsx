import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { AlertTriangle, GitCompareArrows, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin } from "@/lib/access";
import { useErpSource, ALL_SOURCES_ID } from "@/lib/ErpSourceContext";
import { conciliar } from "@/lib/goLive/conciliar";
import { GO_LIVE } from "@/lib/goLive/regras";
import { erroMsg } from "@/lib/goLive/formato";
import useGoLiveDados from "@/lib/goLive/useGoLiveDados";
import ExtracaoUpload from "@/components/golive/ExtracaoUpload";
import FiliaisResumo from "@/components/golive/FiliaisResumo";
import CadastroView from "@/components/golive/CadastroView";
import ValoresView from "@/components/golive/ValoresView";
import EmailsView from "@/components/golive/EmailsView";

const aviso = "border border-amber-700/50 bg-amber-950/20 rounded-xl p-4 text-sm text-amber-200 flex gap-2";
const VISOES = [
  { id: "cadastro", label: "Cadastro e faturamento" },
  { id: "valores", label: "Valores" },
  { id: "emails", label: "E-mails" },
];

// Acompanhamento do go-live: fichas de locação do Sisloc x projetos do TOTVS importados delas (Cont.Legado).
export default function GoLiveTotvs() {
  const { user } = useAuth();
  const { selectedSource } = useErpSource();
  const sourceId = selectedSource?.id && selectedSource.id !== ALL_SOURCES_ID ? selectedSource.id : undefined;
  const podeVer = isAdmin(user) || user?.role === "gestor";
  const { fichas, extracao } = useGoLiveDados(sourceId, podeVer);
  const [filial, setFilial] = useState(null);
  const [visao, setVisao] = useState("cadastro");
  const [busca, setBusca] = useState("");

  const dados = useMemo(() => (fichas.data ? conciliar(fichas.data, extracao.data) : null), [fichas.data, extracao.data]);
  const daFilial = useMemo(() => (dados ? dados.linhas.filter((l) => !filial || l.filial === filial) : []), [dados, filial]);

  if (!podeVer) return <Navigate to="/ErpCrmDashboard?tab=executiva" replace />;
  const erro = fichas.error || extracao.error;
  const filiaisVisiveis = dados ? dados.filiais.filter((f) => !filial || f.filial === filial) : [];
  const filtro = { filial, busca, onBusca: setBusca };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-5">
      <div className="pr-14">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><GitCompareArrows className="w-6 h-6 text-purple-400" /> Go-live TOTVS — Sisloc × TOTVS</h1>
        <p className="text-sm text-gray-400 mt-1">
          Contrato a contrato: cada ficha de locação do Sisloc aberta ou encerrada em {GO_LIVE.rotulo} contra o projeto do TOTVS que traz o número dela no Cont.Legado (importado do Sisloc). São três conferências: o cadastro (se o contrato está no TOTVS, se está efetivado e se já tem data de último faturamento), os valores e o e-mail lançado no TOTVS contra os e-mails do contrato no Sisloc. Projeto sem Cont.Legado é contrato feito direto no TOTVS e não entra na comparação. Nada é alterado em nenhum dos sistemas.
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

          {dados.temLegado && (
            <>
              <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1 w-fit">
                {VISOES.map((v) => (
                  <button key={v.id} onClick={() => setVisao(v.id)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${visao === v.id ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}>
                    {v.label}
                  </button>
                ))}
              </div>
              {visao === "cadastro" && <CadastroView linhas={daFilial} {...filtro} />}
              {visao === "valores" && <ValoresView linhas={daFilial} filiais={filiaisVisiveis} {...filtro} />}
              {visao === "emails" && <EmailsView linhas={daFilial} {...filtro} />}
            </>
          )}
        </>
      )}
      {dados && !extracao.isLoading && !extracao.data && !erro && <div className="text-gray-500 text-center py-12">Envie a planilha de contratos extraída do TOTVS para montar a comparação.</div>}
    </div>
  );
}