import { useMemo, useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { casaBusca } from "@/lib/goLive/conciliar";
import { clientesEmail, paresEmail } from "@/lib/goLive/emails";
import { EMAILS, EMAIL_DIVERGENTE } from "@/lib/goLive/regras";
import EmailsKpis from "./EmailsKpis";
import EmailsTable from "./EmailsTable";
import FiltroContratos from "./FiltroContratos";

const OPCOES = [{ id: "divergente", label: "Com divergência" }, { id: "todos", label: "Todos os clientes" }, ...EMAILS];

// Conferência de e-mail: o E-Mail de cada projeto no TOTVS contra os e-mails do contrato no Sisloc. Só marca.
export default function EmailsView({ linhas, filial, busca, onBusca }) {
  const [filtro, setFiltro] = useState("divergente");
  const pares = useMemo(() => paresEmail(linhas), [linhas]);
  const clientes = useMemo(() => clientesEmail(pares), [pares]);
  const visiveis = useMemo(() => clientes.filter((c) => (filtro === "todos" || (filtro === "divergente" ? EMAIL_DIVERGENTE.includes(c.resultado) : c.resultado === filtro))
    && c.pares.some((p) => casaBusca(p.linha, busca))), [clientes, filtro, busca]);

  return (
    <>
      <EmailsKpis clientes={clientes} pares={pares} />
      <FiltroContratos opcoes={OPCOES} valor={filtro} onValor={setFiltro} busca={busca} onBusca={onBusca}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(clientes.length)} clientes${filial ? ` na filial ${filial}` : ""}`} />
      <EmailsTable clientes={visiveis} />
      <p className="text-xs text-gray-500">
        Entram os clientes com contrato do Sisloc cadastrado no TOTVS: o E-Mail de cada projeto na planilha do TOTVS é comparado, endereço a endereço, com os e-mails de cobrança e de contato da ficha no Sisloc, sem diferenciar maiúsculas de minúsculas. Iguais = todos os endereços do TOTVS estão no contrato e cobrem a lista de cobrança ou a de contato. Parte dos endereços = o TOTVS traz só alguns dos endereços do contrato, ou traz um endereço cortado (o campo do TOTVS guarda até 80 caracteres). Endereço fora do contrato = há endereço em comum, mas o TOTVS tem algum que o contrato não tem. O cliente fica com o pior resultado entre os projetos dele. O painel só marca: nenhum e-mail é corrigido.
      </p>
    </>
  );
}