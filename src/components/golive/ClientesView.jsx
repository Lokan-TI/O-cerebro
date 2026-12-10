import { useMemo, useState } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { casaCliente, porCliente, recorteClientes } from "@/lib/goLive/clientes";
import { CLIENTES } from "@/lib/goLive/regras";
import ClientesKpis from "./ClientesKpis";
import ClientesTable from "./ClientesTable";
import FiltroContratos from "./FiltroContratos";
import NotaInfo from "./NotaInfo";

const PADRAO = "atencao";
const OPCOES = [{ id: PADRAO, label: "Podem ter parado ou reduzido" }, { id: "todos", label: "Todos os clientes" }, { id: "parou", label: "Podem ter parado" }, { id: "reduziu", label: "Podem ter reduzido" }, ...CLIENTES];

// Visão por cliente: o que cada cliente tinha no Sisloc em novembro contra o que tem efetivado no TOTVS, para
// achar quem pode ter parado ou reduzido depois da migração. O card clicado e o seletor são o mesmo filtro.
export default function ClientesView({ linhas, diretos, filial, busca }) {
  const [filtro, setFiltro] = useState(PADRAO);
  const clientes = useMemo(() => porCliente(linhas, diretos), [linhas, diretos]);
  const visiveis = useMemo(() => recorteClientes(clientes, filtro).filter((c) => casaCliente(c, busca)), [clientes, filtro, busca]);

  return (
    <div className="space-y-5">
      <ClientesKpis clientes={clientes} selecionado={filtro} onSelecionar={(id) => setFiltro(id === filtro ? PADRAO : id)} />
      <FiltroContratos rotulo="Situação" opcoes={OPCOES} valor={filtro} onValor={setFiltro}
        resumo={`${fmtNum(visiveis.length)} de ${fmtNum(clientes.length)} clientes do Sisloc${filial ? ` na filial ${filial}` : ""}`}>
        <NotaInfo>
          Entram os clientes com contrato no relatório do Sisloc (aberto no fim de novembro de 2026 ou encerrado no mês), reunidos pelos 8 primeiros dígitos do CNPJ ou do CPF. Os contratos do cliente no TOTVS são os projetos com o documento dele e os que trazem o número de um contrato dele no Cont.Legado. Vinha faturando = soma da última fatura de cada contrato do cliente no Sisloc, o mesmo valor da aba Valores. Efetivado no TOTVS = soma do Val. Projeto dos projetos efetivados do cliente, importados ou feitos direto. O contrato encerrado em novembro entra dos dois lados: o que foi importado segue no TOTVS e o que não tem projeto efetivado é contrato que acabou. Podem ter parado = cliente sem nenhum projeto efetivado no TOTVS. Podem ter reduzido = cliente com valor efetivado menor que o do Sisloc. A lista aponta candidatos: as planilhas não separam o cliente que saiu do contrato que ainda não foi lançado ou efetivado no TOTVS, e o painel não tem o faturamento do TOTVS. Cliente que só aparece no TOTVS não entra. A busca aceita também o CNPJ ou o CPF.
        </NotaInfo>
      </FiltroContratos>
      <ClientesTable clientes={visiveis} />
    </div>
  );
}