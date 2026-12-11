import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { fmtDoc, fmtNum } from "@/lib/erpFormat";
import { documento } from "@/lib/goLive/clientes";
import { br, brl } from "@/lib/goLive/formato";
import FaturasProjeto from "./FaturasProjeto";

const LIMITE = 400;
const TOM = { Efetivado: "text-golive-muted", Perdido: "text-golive-problem" };
const COLUNAS = ["Projeto", "Filial", "Cont.Legado", "Status", "Cliente", "CNPJ / CPF", "Faturas", "Última emissão", "Faturado"];
const A_DIREITA = ["Faturas", "Faturado"];
const seta = "mr-1 inline h-3.5 w-3.5";

// Uma linha por contrato do TOTVS com fatura emitida no período, do maior faturado ao menor: os efetivados com
// faturamento ou, na lista de auditoria, os que têm fatura sem estar efetivados (o status sai em destaque).
// Clicar na linha abre as faturas dele.
export default function FaturadoContratosTable({ projetos }) {
  const [aberto, setAberto] = useState(null);
  return (
    <div className="golive-grade">
      <table className="w-full text-sm">
        <thead>
          <tr>{COLUNAS.map((c) => <th key={c} className={A_DIREITA.includes(c) ? "text-right" : "text-left"}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {projetos.slice(0, LIMITE).map((p) => {
            const [k, doc] = [`${p.filial}|${p.numero}`, documento(p)];
            return (
              <Fragment key={k}>
                <tr onClick={() => setAberto(aberto === k ? null : k)} className="cursor-pointer">
                  <td className="whitespace-nowrap text-golive-ink">{aberto === k ? <ChevronDown className={seta} /> : <ChevronRight className={seta} />}{p.numero}</td>
                  <td className="whitespace-nowrap text-golive-muted">{p.filial}</td>
                  <td className="whitespace-nowrap">{p.legado ? <span className="text-golive-ink/80">{p.legado}</span> : p.fora ? <span className="text-golive-muted">—</span> : <span className="text-golive-direct">Feito direto</span>}</td>
                  <td className={`whitespace-nowrap ${TOM[p.status] || "font-semibold text-golive-warn"}`}>{p.status || "—"}</td>
                  <td className="text-golive-ink">{p.nome || "—"}</td>
                  <td className="whitespace-nowrap text-golive-ink/80">{doc ? fmtDoc(doc) : "—"}</td>
                  <td className="whitespace-nowrap text-right text-golive-ink/80">{fmtNum(p.fatFaturas.length)}</td>
                  <td className="whitespace-nowrap text-golive-muted">{br(p.fatAte)}</td>
                  <td className="text-right font-semibold text-golive-ink">{brl(p.fatValor)}</td>
                </tr>
                {aberto === k && <tr><td colSpan={9} className="!p-0"><FaturasProjeto projeto={p} /></td></tr>}
              </Fragment>
            );
          })}
          {projetos.length === 0 && <tr><td colSpan={9} className="py-8 text-center text-golive-faint">Nenhum contrato com fatura emitida neste filtro.</td></tr>}
          {projetos.length > LIMITE && <tr><td colSpan={9} className="py-3 text-center text-xs text-golive-muted">Mostrando os {LIMITE} primeiros. Use a filial, o período ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}