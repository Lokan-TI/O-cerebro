import NotaInfo from "./NotaInfo";

// O "Como ler" da aba Indicadores TOTVS: de onde sai cada número e o que cada lista mostra.
export default function IndicadoresNota() {
  return (
    <NotaInfo>
      Indicadores só do TOTVS, pela extração em uso, na filial do projeto e no período escolhido. Não efetivados = contratos com status diferente de Efetivado (em digitação ou perdidos), pelo Val. Projeto; no período vale a data de inclusão (Dt.Inclusao). Faturado = itens com data de último faturamento (Ult. Faturam) no período, cada um pelo Vr.Base, o valor do item que fecha com o Val. Projeto. Efetivados com faturamento = contratos com pelo menos um item com essa data no período: são os contratos ativos gerando receita, os mesmos contratos do Faturado no TOTVS. O contrato com data de último faturamento conta como efetivado com qualquer status: os que a extração traz com outro status (em digitação ou perdidos) aparecem no aviso do card e no recorte Com outro status na extração, e seguem também nos não efetivados, que vão pelo status. Os contratos com status Efetivado sem item faturado no período também aparecem no aviso do card. A extração não traz as notas emitidas, só o último faturamento de cada item: o item faturado mais de uma vez conta uma vez, pela data mais recente, e por isso um período anterior ao último faturamento aparece menor do que foi. Essa data marca até onde o item foi faturado e pode ser posterior ao dia da extração. Cliente legado = cliente com contrato no relatório do Sisloc ou com contrato no TOTVS que traz Cont.Legado, reunido pelos 8 primeiros dígitos do CNPJ ou do CPF; o faturado dele soma os contratos migrados e os novos, feitos direto no TOTVS.
    </NotaInfo>
  );
}