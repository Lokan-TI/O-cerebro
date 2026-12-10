import { isAdmin } from "@/lib/access";
import { fmtNum } from "@/lib/erpFormat";
import { brl } from "@/lib/goLive/formato";
import { enviarContratos, enviarExtracao } from "@/lib/goLive/useGoLiveDados";
import PlanilhaUpload from "./PlanilhaUpload";

// As duas planilhas que alimentam o painel: os contratos do Sisloc (contratos legados) e a extração do TOTVS.
// "lado" põe uma ao lado da outra (tela sem planilha); na gaveta ficam empilhadas.
export default function PlanilhasEmUso({ contratos, extracao, user, lado }) {
  const podeEnviar = isAdmin(user);
  const c = contratos?.resumo;
  const t = extracao?.resumo;
  return (
    <div className={`grid gap-3 ${lado ? "lg:grid-cols-2" : ""}`}>
      <PlanilhaUpload titulo="Contratos do Sisloc em uso (contratos legados)" registro={contratos?.registro} queryKey={["golive-contratos"]}
        resumo={c && `${fmtNum(c.fichas)} fichas · ${fmtNum(c.abertas)} abertas · ${fmtNum(c.encerradas)} encerradas no mês · ${fmtNum(c.faturas)} faturas geradas no mês`}
        enviar={(file) => enviarContratos(file, user)} podeEnviar={podeEnviar} />
      <PlanilhaUpload titulo="Extração do TOTVS em uso" registro={extracao?.registro} queryKey={["golive-extracao"]}
        resumo={t && `${fmtNum(t.projetos)} projetos · ${fmtNum(t.comLegado)} com Cont.Legado · ${fmtNum(t.itens)} itens · ${brl(t.valor)}`}
        enviar={(file) => enviarExtracao(file, user)} podeEnviar={podeEnviar} />
    </div>
  );
}