import { GO_LIVE } from "@/lib/goLive/regras";

// Explicação do painel, guardada na gaveta "Como funciona".
export default function ComoFunciona() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-golive-muted">
      <p>Contrato a contrato: cada ficha de locação do Sisloc aberta ou encerrada em {GO_LIVE.rotulo} contra o projeto do TOTVS que traz o número dela no Cont.Legado (importado do Sisloc).</p>
      <p>São três conferências: o cadastro (se o contrato está no TOTVS, se está efetivado e se já tem data de último faturamento), os valores e o e-mail lançado no TOTVS contra os e-mails do contrato no Sisloc. Projeto sem Cont.Legado é contrato feito direto no TOTVS e não entra na comparação.</p>
      <p>A aba Clientes reúne os contratos de cada cliente pelo CNPJ e aponta quem pode ter parado ou reduzido depois da migração.</p>
      <p>Os indicadores do TOTVS, na primeira aba, olham só o TOTVS, com filtro de período: os contratos que não viraram efetivos e o valor deles, os efetivados com faturamento (os contratos ativos gerando receita), os efetivados ainda não faturados (itens sem data de último faturamento) e o faturado dos contratos efetivados, no total e dividido entre os projetos com Cont.Legado (vindos do Sisloc) e os sem Cont.Legado (feitos direto no TOTVS); as listas deles ficam logo abaixo dos cards. O faturado vem do relatório de faturas emitidas no TOTVS, ligado a cada projeto pela filial e pelo número dele; o contrato em digitação ou perdido que tem fatura emitida fica fora do faturado e é apontado para auditoria.</p>
      <p>Os contratos do Sisloc vêm da planilha de contratos legados enviada ao painel; os do TOTVS, da extração; e as faturas, do relatório de faturas emitidas. Do banco do Sisloc o painel lê só os e-mails dos contratos, ao abrir a aba E-mails. Nada é alterado em nenhum dos sistemas.</p>
    </div>
  );
}