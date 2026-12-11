import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin } from "@/lib/access";
import { conciliar } from "@/lib/goLive/conciliar";
import { vincularFaturas } from "@/lib/goLive/faturas";
import { indicadores } from "@/lib/goLive/indicadores";
import { erroMsg } from "@/lib/goLive/formato";
import { useCardsCarga } from "@/lib/goLive/useCards";
import useGoLiveDados from "@/lib/goLive/useGoLiveDados";
import AbasPainel from "@/components/golive/AbasPainel";
import BarraComando from "@/components/golive/BarraComando";
import EstadoPainel from "@/components/golive/EstadoPainel";
import GavetaPainel from "@/components/golive/GavetaPainel";
import LegendaStatus from "@/components/golive/LegendaStatus";
import TotaisTopo from "@/components/golive/TotaisTopo";
import CadastroView from "@/components/golive/CadastroView";
import ValoresView from "@/components/golive/ValoresView";
import EmailsCarga from "@/components/golive/EmailsCarga";
import EmailsView from "@/components/golive/EmailsView";
import ClientesView from "@/components/golive/ClientesView";
import IndicadoresView from "@/components/golive/IndicadoresView";

const faixa = "mt-5 flex gap-2 rounded-xl px-4 py-3 text-sm";
const ABAS = [
  { id: "indicadores", label: "Indicadores TOTVS" },
  { id: "cadastro", label: "Cadastro e faturamento" },
  { id: "valores", label: "Valores" },
  { id: "emails", label: "E-mails" },
  { id: "clientes", label: "Clientes" },
];

// Acompanhamento do go-live: fichas de locação do Sisloc x projetos do TOTVS importados delas (Cont.Legado).
// A tela tem a barra de comando (a filial, as planilhas em uso e a explicação do painel), a faixa de totais e
// as abas, das quais só uma aparece por vez.
export default function GoLiveTotvs() {
  const { user } = useAuth();
  const podeVer = isAdmin(user) || user?.role === "gestor";
  const [filial, setFilial] = useState(null);
  const [aba, setAba] = useState("indicadores");
  const [busca, setBusca] = useState("");
  // Indicadores do TOTVS: o período e a lista aberta abaixo dos cards.
  const [periodo, setPeriodo] = useState({ de: "", ate: "" });
  const [lista, setLista] = useState("com_legado");
  const [gaveta, setGaveta] = useState({ aberta: false, aba: "como" });
  const { contratos, extracao, emitidas, emails } = useGoLiveDados(podeVer, aba === "emails");
  useCardsCarga(podeVer);

  // Os e-mails de cada contrato são lidos do banco do Sisloc e entram na ficha quando a leitura termina.
  const fichas = useMemo(() => (emails.data ? contratos.data.fichas.map((f) => ({ ...f, ...emails.data.get(f.cd_controle) })) : contratos.data?.fichas), [contratos.data, emails.data]);
  // Os projetos da extração com as faturas emitidas de cada um: o faturado do painel vem do relatório de faturas.
  const totvs = useMemo(() => (extracao.data && emitidas.data ? vincularFaturas(extracao.data, emitidas.data) : null), [extracao.data, emitidas.data]);
  const dados = useMemo(() => (fichas && totvs ? conciliar(fichas, totvs) : null), [fichas, totvs]);
  const daFilial = useMemo(() => (dados ? dados.linhas.filter((l) => !filial || l.filial === filial) : []), [dados, filial]);
  const diretosDaFilial = useMemo(() => (dados ? dados.diretos.filter((l) => !filial || l.filial === filial) : []), [dados, filial]);
  const kpis = useMemo(() => (dados ? indicadores(dados, filial, periodo) : null), [dados, filial, periodo]);

  if (!podeVer) return <Navigate to="/ErpCrmDashboard?tab=executiva" replace />;
  const erro = contratos.error || extracao.error || emitidas.error;
  const carregando = contratos.isLoading || extracao.isLoading || emitidas.isLoading;
  const pronto = !!dados;
  const planilhas = { contratos: contratos.data, extracao: extracao.data, emitidas: emitidas.data, user };
  const filiaisVisiveis = pronto ? dados.filiais.filter((f) => !filial || f.filial === filial) : [];
  const filtro = { filial, busca };
  const estado = erro ? "erro" : carregando ? "carregando" : !pronto ? "falta" : dados.temLegado ? "ok" : "aviso";
  const abrir = (qual) => setGaveta({ aberta: true, aba: qual });

  return (
    <div className="golive min-h-screen bg-golive-bg text-golive-ink">
      <BarraComando filiais={pronto ? dados.filiais : []} filial={filial} onFilial={setFilial} estado={estado} onAbrir={abrir} />
      <GavetaPainel aberta={gaveta.aberta} aba={gaveta.aba} onAba={abrir} onFechar={() => setGaveta({ ...gaveta, aberta: false })} {...planilhas} />
      <div className="px-4 pb-10 sm:px-10">
        {erro && pronto && <div className={`${faixa} bg-golive-problem/15 text-golive-problem`}><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {erroMsg(erro)}</div>}
        {!pronto && <EstadoPainel carregando={carregando} erro={erro} onTentar={() => { contratos.refetch(); extracao.refetch(); emitidas.refetch(); }} {...planilhas} />}
        {pronto && (
          <>
            {!dados.temLegado && (
              <div className={`${faixa} bg-golive-warn/15 text-golive-warn`}>
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>A extração do TOTVS em uso não traz a coluna Cont.Legado, que liga cada projeto do TOTVS à ficha do Sisloc. Sem ela o painel não compara nada. Envie a planilha de contratos com as colunas Filial, Nro.Projeto, Cont.Legado, Status e Val. Projeto.</span>
              </div>
            )}
            <TotaisTopo dados={dados} filial={filial} onLimparFilial={() => setFilial(null)} />
            {dados.temLegado && (
              <>
                <AbasPainel abas={ABAS} valor={aba} onValor={setAba} busca={busca} onBusca={setBusca} />
                <motion.div key={aba} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16, ease: "easeOut" }} className="pt-6">
                  {aba === "indicadores" && <IndicadoresView indicadores={kpis} periodo={periodo} onPeriodo={setPeriodo} lista={lista} onLista={setLista} {...filtro} />}
                  {aba === "cadastro" && <CadastroView linhas={daFilial} colunasPlanilha={extracao.data.colunas} {...filtro} />}
                  {aba === "valores" && <ValoresView linhas={daFilial} diretos={diretosDaFilial} filiais={filiaisVisiveis} {...filtro} />}
                  {aba === "emails" && (emails.data ? <EmailsView linhas={daFilial} {...filtro} /> : <EmailsCarga emails={emails} />)}
                  {aba === "clientes" && <ClientesView linhas={daFilial} diretos={diretosDaFilial} {...filtro} />}
                </motion.div>
                <LegendaStatus />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}