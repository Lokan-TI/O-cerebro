import { fmtDoc, fmtNum } from "@/lib/erpFormat";
import { documento } from "@/lib/goLive/clientes";
import { br, brl } from "@/lib/goLive/formato";

const LIMITE = 400;
const TOM = { Efetivado: "text-golive-muted", Perdido: "text-golive-problem" };

// Uma linha por contrato do TOTVS com item faturado no período, do maior faturado ao menor: os efetivados com
// faturamento, todos ou só os que a extração traz com outro status, conforme o recorte aberto.
export default function FaturadoContratosTable({ projetos }) {
  return (
    <div className="golive-grade">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left">Filial</th>
            <th className="text-left">Projeto</th>
            <th className="text-left">Cont.Legado</th>
            <th className="text-left">Status</th>
            <th className="text-left">Cliente</th>
            <th className="text-left">CNPJ / CPF</th>
            <th className="text-right">Itens faturados</th>
            <th className="text-left">Faturado até</th>
            <th className="text-right">Faturado</th>
          </tr>
        </thead>
        <tbody>
          {projetos.slice(0, LIMITE).map((p) => {
            const doc = documento(p);
            return (
              <tr key={`${p.filial}|${p.numero}`}>
                <td className="whitespace-nowrap text-golive-muted">{p.filial}</td>
                <td className="whitespace-nowrap text-golive-ink">{p.numero}</td>
                <td className="whitespace-nowrap">{p.legado ? <span className="text-golive-ink/80">{p.legado}</span> : <span className="text-golive-direct">Feito direto</span>}</td>
                <td className={`whitespace-nowrap ${TOM[p.status] || "text-golive-warn"}`}>{p.status || "—"}</td>
                <td className="text-golive-ink">{p.nome || "—"}</td>
                <td className="whitespace-nowrap text-golive-ink/80">{doc ? fmtDoc(doc) : "—"}</td>
                <td className="whitespace-nowrap text-right text-golive-ink/80">{fmtNum(p.fatItens)} de {fmtNum(p.itens)}</td>
                <td className="whitespace-nowrap text-golive-muted">{br(p.fatAte)}</td>
                <td className="text-right font-semibold text-golive-ink">{brl(p.fatValor)}</td>
              </tr>
            );
          })}
          {projetos.length === 0 && <tr><td colSpan={9} className="py-8 text-center text-golive-faint">Nenhum contrato com faturamento neste filtro.</td></tr>}
          {projetos.length > LIMITE && <tr><td colSpan={9} className="py-3 text-center text-xs text-golive-muted">Mostrando os {LIMITE} primeiros. Use a filial, o período ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}