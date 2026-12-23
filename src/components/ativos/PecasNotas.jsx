import { fmtNum } from "@/lib/erpFormat";
import { fmtDia, fmtTon } from "@/lib/pecasEmClientes";

// O que a conta não alcança ou deixa de fora: até quando o Sisloc tem movimento, o que foi enviado a unidades do
// próprio grupo e as peças sem peso no cadastro. "resumo" vem de resumir() e "posicao" da consulta ao Sisloc.
export default function PecasNotas({ resumo, posicao }) {
  const { unidades, total } = resumo;
  const soma = (campo) => unidades.reduce((t, u) => t + u[campo], 0);
  return (
    <ul className="space-y-1.5 text-xs text-gray-400">
      <li>
        <span className="text-gray-200">Posição do Sisloc:</span> a última remessa é de {fmtDia(posicao.ultima_saida)} e a
        última entrada de devolução, de {fmtDia(posicao.ultima_entrada)}. O que saiu ou voltou depois, fora do Sisloc,
        não entra na conta.
      </li>
      {unidades.length > 0 && (
        <li>
          <span className="text-gray-200">Fora da conta:</span> {fmtNum(soma("pecas"))} peças ({fmtTon(soma("kg"))})
          enviadas a unidades do próprio grupo: {unidades.map((u) => `${u.nome} ${fmtTon(u.kg)}`).join(" · ")}.
        </li>
      )}
      {total.semPeso > 0 && (
        <li>
          <span className="text-amber-300">Sem peso no cadastro:</span> {fmtNum(total.semPeso)} peças de{" "}
          {fmtNum(total.itensSemPeso)} itens contam nas peças e não nas toneladas.
        </li>
      )}
    </ul>
  );
}