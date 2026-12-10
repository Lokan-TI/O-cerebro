import NotaInfo from "./NotaInfo";

// O "Como ler" da aba Indicadores TOTVS: de onde sai cada número e o que cada lista mostra.
export default function IndicadoresNota() {
  return (
    <NotaInfo>
      Indicadores só do TOTVS, pela extração em uso, na filial do projeto e no período escolhido. Não efetivados = contratos com status diferente de Efetivado (em digitação ou perdidos), pelo Val. Projeto; no período vale a data de inclusão (Dt.Inclusao). Faturado = itens com data de último faturamento (Ult. Faturam) no período, cada um pelo Vr.Base, o valor do item que fecha com o Val. Projeto. Efetivados com faturamento = contratos com status Efetivado que têm pelo menos um item com essa data no período: são os contratos ativos gerando receita; os efetivados que ficam de fora aparecem no aviso do card. O Faturado no TOTVS soma todo item faturado, com qualquer status do contrato: os contratos dele são esses efetivados mais os que têm item faturado e hoje estão com outro status (em digitação ou perdidos), e os dois grupos ficam na subaba Faturado por contrato. A extração não traz as notas emitidas, só o último faturamento de cada item: o item faturado mais de uma vez conta uma vez, pela data mais recente, e por isso um período anterior ao último faturamento aparece menor do que foi. Essa data marca até onde o item foi faturado e pode ser posterior ao dia da extração. Cliente legado = cliente com contrato no relatório do Sisloc ou com contrato no TOTVS que traz Cont.Legado, reunido pelos 8 primeiros dígitos do CNPJ ou do CPF; o faturado dele soma os contratos migrados e os novos, feitos direto no TOTVS.
    </NotaInfo>
  );
}