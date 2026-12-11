import { isAdmin } from "@/lib/access";
import { fmtNum } from "@/lib/erpFormat";
import { br, brl } from "@/lib/goLive/formato";
import { enviarContratos, enviarEmitidas, enviarExtracao } from "@/lib/goLive/useGoLiveDados";
import PlanilhaUpload from "./PlanilhaUpload";

// As três planilhas que alimentam o painel: os contratos do Sisloc (contratos legados), a extração do TOTVS e o
// relatório de faturas emitidas no TOTVS, de onde sai o faturado. "lado" põe uma ao lado da outra (tela sem
// planilha); na gaveta ficam empilhadas.
export default function PlanilhasEmUso({ contratos, extracao, emitidas, user, lado }) {
  const podeEnviar = isAdmin(user);
  const c = contratos?.resumo;
  const t = extracao?.resumo;
  const f = emitidas?.resumo;
  return (
    <div className={`grid gap-3 ${lado ? "lg:grid-cols-3" : ""}`}>
      <PlanilhaUpload titulo="Contratos do Sisloc em uso (contratos legados)" registro={contratos?.registro} queryKey={["golive-contratos"]}
        resumo={c && `${fmtNum(c.fichas)} fichas · ${fmtNum(c.abertas)} abertas · ${fmtNum(c.encerradas)} encerradas no mês · ${fmtNum(c.faturas)} faturas geradas no mês`}
        enviar={(file) => enviarContratos(file, user)} podeEnviar={podeEnviar} />
      <PlanilhaUpload titulo="Extração do TOTVS em uso" registro={extracao?.registro} queryKey={["golive-extracao"]}
        resumo={t && `${fmtNum(t.projetos)} projetos · ${fmtNum(t.comLegado)} com Cont.Legado · ${fmtNum(t.itens)} itens · ${brl(t.valor)}`}
        enviar={(file) => enviarExtracao(file, user)} podeEnviar={podeEnviar} />
      <PlanilhaUpload titulo="Faturas emitidas no TOTVS em uso (fonte do faturado)" registro={emitidas?.registro} queryKey={["golive-emitidas"]}
        resumo={f && `${fmtNum(f.faturas)} faturas · ${fmtNum(f.projetos)} projetos · emitidas de ${br(f.de)} a ${br(f.ate)} · ${brl(f.valor)}`}
        enviar={(file) => enviarEmitidas(file, user)} podeEnviar={podeEnviar} />
    </div>
  );
}