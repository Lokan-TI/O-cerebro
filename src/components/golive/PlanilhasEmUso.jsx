import { isAdmin } from "@/lib/access";
import { fmtNum } from "@/lib/erpFormat";
import { brl } from "@/lib/goLive/formato";
import { enviarContratos, enviarExtracao } from "@/lib/goLive/useGoLiveDados";
import PlanilhaUpload from "./PlanilhaUpload";

// As duas planilhas que alimentam o painel: os contratos do Sisloc (contratos legados) e a extração do TOTVS.
export default function PlanilhasEmUso({ contratos, extracao, user }) {
  const podeEnviar = isAdmin(user);
  const c = contratos?.resumo;
  const t = extracao?.resumo;
  return (
    <div className="grid lg:grid-cols-2 gap-3">
      <PlanilhaUpload titulo="Contratos do Sisloc em uso (contratos legados)" registro={contratos?.registro} queryKey={["golive-contratos"]}
        resumo={c && `${fmtNum(c.fichas)} fichas · ${fmtNum(c.abertas)} abertas · ${fmtNum(c.encerradas)} encerradas no mês · ${fmtNum(c.faturas)} faturas geradas no mês`}
        enviar={(file) => enviarContratos(file, user)} podeEnviar={podeEnviar} />
      <PlanilhaUpload titulo="Extração do TOTVS em uso" registro={extracao?.registro} queryKey={["golive-extracao"]}
        resumo={t && `${fmtNum(t.projetos)} projetos · ${fmtNum(t.comLegado)} com Cont.Legado · ${fmtNum(t.itens)} itens · ${brl(t.valor)}`}
        enviar={(file) => enviarExtracao(file, user)} podeEnviar={podeEnviar} />
    </div>
  );
}