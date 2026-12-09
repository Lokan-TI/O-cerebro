import { useMemo, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { AlertTriangle, GitCompareArrows, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin } from "@/lib/access";
import { conciliar } from "@/lib/goLive/conciliar";
import { indicadores } from "@/lib/goLive/indicadores";
import { GO_LIVE } from "@/lib/goLive/regras";
import { erroMsg } from "@/lib/goLive/formato";
import useGoLiveDados from "@/lib/goLive/useGoLiveDados";
import PlanilhasEmUso from "@/components/golive/PlanilhasEmUso";
import IndicadoresTopo from "@/components/golive/IndicadoresTopo";
import TotaisTopo from "@/components/golive/TotaisTopo";
import FiliaisResumo from "@/components/golive/FiliaisResumo";
import CadastroView from "@/components/golive/CadastroView";
import ValoresView from "@/components/golive/ValoresView";
import EmailsCarga from "@/components/golive/EmailsCarga";
import EmailsView from "@/components/golive/EmailsView";
import ClientesView from "@/components/golive/ClientesView";
import IndicadoresView from "@/components/golive/IndicadoresView";

const aviso = "border border-amber-700/50 bg-amber-950/20 rounded-xl p-4 text-sm text-amber-200 flex gap-2";
const VISOES = [
  { id: "cadastro", label: "Cadastro e faturamento" },
  { id: "valores", label: "Valores" },
  { id: "emails", label: "E-mails" },
  { id: "clientes", label: "Clientes" },
  { id: "indicadores", label: "Indicadores TOTVS" },
];

// Acompanhamento do go-live: fichas de locação do Sisloc x projetos do TOTVS importados delas (Cont.Legado).
export default function GoLiveTotvs() {
  const { user } = useAuth();
  const podeVer = isAdmin(user) || user?.role === "gestor";
  const [filial, setFilial] = useState(null);
  const [visao, setVisao] = useState("cadastro");
  const [busca, setBusca] = useState("");
  // Indicadores do TOTVS: o período e a lista aberta valem para os cards do topo e para a aba deles.
  const [periodo, setPeriodo] = useState({ de: "", ate: "" });
  const [lista, setLista] = useState("legado");
  const abas = useRef(null);
  const { contratos, extracao, emails } = useGoLiveDados(podeVer, visao === "emails");

  // Os e-mails de cada contrato são lidos do banco do Sisloc e entram na ficha quando a leitura termina.
  const fichas = useMemo(() => (emails.data ? contratos.data.fichas.map((f) => ({ ...f, ...emails.data.get(f.cd_controle) })) : contratos.data?.fichas), [contratos.data, emails.data]);
  const dados = useMemo(() => (fichas ? conciliar(fichas, extracao.data) : null), [fichas, extracao.data]);
  const daFilial = useMemo(() => (dados ? dados.linhas.filter((l) => !filial || l.filial === filial) : []), [dados, filial]);
  const diretosDaFilial = useMemo(() => (dados ? dados.diretos.filter((l) => !filial || l.filial === filial) : []), [dados, filial]);
  const kpis = useMemo(() => (dados ? indicadores(dados, filial, periodo) : null), [dados, filial, periodo]);

  if (!podeVer) return <Navigate to="/ErpCrmDashboard?tab=executiva" replace />;
  const erro = contratos.error || extracao.error;
  const carregando = contratos.isLoading || extracao.isLoading;
  const filiaisVisiveis = dados ? dados.filiais.filter((f) => !filial || f.filial === filial) : [];
  const filtro = { filial, busca, onBusca: setBusca };
  // Card dos indicadores, no topo: abre a lista dele na aba Indicadores TOTVS e leva a tela até ela.
  const abrirLista = (id) => {
    setLista(id);
    setVisao("indicadores");
    abas.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-5">
      <div className="pr-14">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><GitCompareArrows className="w-6 h-6 text-purple-400" /> Go-live TOTVS — Sisloc × TOTVS</h1>
        <p className="text-sm text-gray-400 mt-1">
          Contrato a contrato: cada ficha de locação do Sisloc aberta ou encerrada em {GO_LIVE.rotulo} contra o projeto do TOTVS que traz o número dela no Cont.Legado (importado do Sisloc). São três conferências: o cadastro (se o contrato está no TOTVS, se está efetivado e se já tem data de último faturamento), os valores e o e-mail lançado no TOTVS contra os e-mails do contrato no Sisloc. Projeto sem Cont.Legado é contrato feito direto no TOTVS e não entra na comparação. A aba Clientes reúne os contratos de cada cliente pelo CNPJ e aponta quem pode ter parado ou reduzido depois da migração. Os indicadores do TOTVS, no topo da tela, olham só o TOTVS, com filtro de período: os contratos que não viraram efetivos, o valor deles e o faturado, no total e dos clientes legado; as listas deles ficam na aba Indicadores TOTVS. Os contratos do Sisloc vêm da planilha de contratos legados enviada ao painel e os do TOTVS, da extração. Do banco do Sisloc o painel lê só os e-mails dos contratos, ao abrir a aba E-mails. Nada é alterado em nenhum dos sistemas.
        </p>
      </div>

      <PlanilhasEmUso contratos={contratos.data} extracao={extracao.data} user={user} />

      {erro && <div className="border border-red-700/50 bg-red-950/30 rounded-xl p-4 text-sm text-red-300 flex gap-2"><AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> {erroMsg(erro)}</div>}
      {carregando && <div className="text-gray-500 text-center py-12 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Carregando a planilha de contratos do Sisloc e a extração do TOTVS…</div>}

      {dados && extracao.data && (
        <>
          {!dados.temLegado && (
            <div className={aviso}>
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>A extração do TOTVS em uso não traz a coluna Cont.Legado, que liga cada projeto do TOTVS à ficha do Sisloc. Sem ela o painel não compara nada. Envie a planilha de contratos com as colunas Filial, Nro.Projeto, Cont.Legado, Status e Val. Projeto.</span>
            </div>
          )}
          {dados.temLegado && <IndicadoresTopo indicadores={kpis} filial={filial} periodo={periodo} onPeriodo={setPeriodo} selecionado={visao === "indicadores" ? lista : null} onSelecionar={abrirLista} />}
          <TotaisTopo dados={dados} filial={filial} />
          <FiliaisResumo filiais={dados.filiais} selecionada={filial} onSelect={setFilial} />

          {dados.temLegado && (
            <>
              <div ref={abas} className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1 w-fit scroll-mt-4">
                {VISOES.map((v) => (
                  <button key={v.id} onClick={() => setVisao(v.id)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${visao === v.id ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}>
                    {v.label}
                  </button>
                ))}
              </div>
              {visao === "cadastro" && <CadastroView linhas={daFilial} colunasPlanilha={extracao.data.colunas} {...filtro} />}
              {visao === "valores" && <ValoresView linhas={daFilial} diretos={diretosDaFilial} filiais={filiaisVisiveis} {...filtro} />}
              {visao === "emails" && (emails.data ? <EmailsView linhas={daFilial} {...filtro} /> : <EmailsCarga emails={emails} />)}
              {visao === "clientes" && <ClientesView linhas={daFilial} diretos={diretosDaFilial} {...filtro} />}
              {visao === "indicadores" && <IndicadoresView indicadores={kpis} periodo={periodo} lista={lista} onLista={setLista} {...filtro} />}
            </>
          )}
        </>
      )}
      {!carregando && !erro && !(contratos.data && extracao.data) && <div className="text-gray-500 text-center py-12">Para montar a comparação, envie a planilha de contratos do Sisloc e a extração do TOTVS.</div>}
    </div>
  );
}