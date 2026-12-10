import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { fmtDoc, fmtNum } from "@/lib/erpFormat";
import { documento } from "@/lib/goLive/clientes";
import { br, brl } from "@/lib/goLive/formato";
import NaoFaturadosItens from "./NaoFaturadosItens";

const LIMITE = 400;
const seta = "mr-1 inline h-3.5 w-3.5";

// Uma linha por contrato efetivado ainda não faturado, do maior valor a faturar ao menor, com o status em
// vermelho. Clicar na linha abre os itens dele que estão sem data de último faturamento.
export default function NaoFaturadosTable({ projetos }) {
  const [aberto, setAberto] = useState(null);
  return (
    <div className="golive-grade">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left">Projeto</th>
            <th className="text-left">Filial</th>
            <th className="text-left">Cont.Legado</th>
            <th className="text-left">Cliente</th>
            <th className="text-left">CNPJ / CPF</th>
            <th className="text-left">Situação</th>
            <th className="text-right">Itens sem faturar</th>
            <th className="text-left">Próximo faturamento</th>
            <th className="text-right">A faturar</th>
          </tr>
        </thead>
        <tbody>
          {projetos.slice(0, LIMITE).map((p) => {
            const [k, doc] = [`${p.filial}|${p.numero}`, documento(p)];
            return (
              <Fragment key={k}>
                <tr onClick={() => setAberto(aberto === k ? null : k)} className="cursor-pointer">
                  <td className="whitespace-nowrap text-golive-ink">{aberto === k ? <ChevronDown className={seta} /> : <ChevronRight className={seta} />}{p.numero}</td>
                  <td className="whitespace-nowrap text-golive-muted">{p.filial}</td>
                  <td className="whitespace-nowrap">{p.legado ? <span className="text-golive-ink/80">{p.legado}</span> : <span className="text-golive-direct">Feito direto</span>}</td>
                  <td className="text-golive-ink">{p.nome || "—"}</td>
                  <td className="whitespace-nowrap text-golive-ink/80">{doc ? fmtDoc(doc) : "—"}</td>
                  <td className="whitespace-nowrap font-semibold text-golive-problem"><span className="golive-ponto" />{p.faturados ? "Faturado em parte" : "Não faturado"}</td>
                  <td className="whitespace-nowrap text-right text-golive-ink/80">{fmtNum(p.pend.length)} de {fmtNum(p.itens)}</td>
                  <td className="whitespace-nowrap text-golive-muted">{br(p.pendProx)}</td>
                  <td className="text-right font-semibold text-golive-problem">{brl(p.pendValor)}</td>
                </tr>
                {aberto === k && <tr><td colSpan={9} className="!p-0"><NaoFaturadosItens projeto={p} /></td></tr>}
              </Fragment>
            );
          })}
          {projetos.length === 0 && <tr><td colSpan={9} className="py-8 text-center text-golive-faint">Nenhum contrato efetivado sem faturar neste filtro.</td></tr>}
          {projetos.length > LIMITE && <tr><td colSpan={9} className="py-3 text-center text-xs text-golive-muted">Mostrando os {LIMITE} primeiros. Use a filial ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}