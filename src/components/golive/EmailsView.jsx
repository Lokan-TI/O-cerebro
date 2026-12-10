import { useMemo, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { casaBusca } from "@/lib/goLive/conciliar";
import { clientesEmail, paresEmail } from "@/lib/goLive/emails";
import { exportarEmails } from "@/lib/goLive/emailsExcel";
import { botao } from "@/lib/goLive/estilo";
import { EMAILS, EMAIL_DIVERGENTE } from "@/lib/goLive/regras";
import EmailsKpis from "./EmailsKpis";
import EmailsTable from "./EmailsTable";
import FiltroContratos from "./FiltroContratos";
import NotaInfo from "./NotaInfo";

const PADRAO = "divergente";
const OPCOES = [{ id: PADRAO, label: "Com divergência" }, { id: "todos", label: "Todos os clientes" }, ...EMAILS];

// Conferência de e-mail: o E-Mail de cada projeto no TOTVS contra os e-mails do contrato no Sisloc. Só marca.
// O contador clicado e o seletor de resultado são o mesmo filtro da lista. "Exportar Excel" baixa a lista aberta
// inteira, com o código do cliente e os projetos de cada e-mail.
export default function EmailsView({ linhas, filial, busca }) {
  const [filtro, setFiltro] = useState(PADRAO);
  const pares = useMemo(() => paresEmail(linhas), [linhas]);
  const clientes = useMemo(() => clientesEmail(pares), [pares]);
  const visiveis = useMemo(() => clientes.filter((c) => (filtro === "todos" || (filtro === PADRAO ? EMAIL_DIVERGENTE.includes(c.resultado) : c.resultado === filtro))
    && c.pares.some((p) => casaBusca(p.linha, busca))), [clientes, filtro, busca]);

  return (
    <div className="space-y-5">
      <EmailsKpis clientes={clientes} pares={pares} selecionado={filtro} onSelecionar={(id) => setFiltro(id === filtro ? PADRAO : id)} />
      <FiltroContratos rotulo="Resultado" opcoes={OPCOES} valor={filtro} onValor={setFiltro}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(clientes.length)} clientes${filial ? ` na filial ${filial}` : ""}`}>
        <button type="button" className={botao} disabled={!visiveis.length} onClick={() => exportarEmails(visiveis, filtro, filial)}
          title="Baixa em Excel os projetos e os cadastros dos clientes desta lista, no resultado, na filial e na busca que estão valendo">
          <FileSpreadsheet className="h-4 w-4" /> Exportar Excel
        </button>
        <NotaInfo>
          Entram os clientes com contrato do Sisloc cadastrado no TOTVS: o E-Mail de cada projeto na planilha do TOTVS é comparado, endereço a endereço, com os e-mails de cobrança e de contato da ficha no Sisloc, sem diferenciar maiúsculas de minúsculas. Iguais = todos os endereços do TOTVS estão no contrato e cobrem a lista de cobrança ou a de contato. Parte dos endereços = o TOTVS traz só alguns dos endereços do contrato, ou traz um endereço cortado (o campo do TOTVS guarda até 80 caracteres). Endereço fora do contrato = há endereço em comum, mas o TOTVS tem algum que o contrato não tem. O cliente fica com o pior resultado entre os projetos dele. O painel só marca: nenhum e-mail é corrigido.
        </NotaInfo>
      </FiltroContratos>
      <EmailsTable clientes={visiveis} />
    </div>
  );
}