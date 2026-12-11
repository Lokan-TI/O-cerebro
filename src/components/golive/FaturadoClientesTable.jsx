import { fmtDoc, fmtNum } from "@/lib/erpFormat";
import { br, brl } from "@/lib/goLive/formato";

const LIMITE = 400;
const fraco = "text-gray-500 text-xs ml-1";

// Uma linha por cliente com fatura emitida no período em contrato efetivado, do maior valor ao menor. O valor soma
// as faturas dos contratos efetivados dele no TOTVS, migrados e feitos direto.
export default function FaturadoClientesTable({ clientes }) {
  return (
    <div className="golive-grade">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="text-left">Cliente</th>
            <th className="text-left">CNPJ / CPF</th>
            <th className="text-left">Origem</th>
            <th className="text-left">Filial</th>
            <th className="text-left">Contratos faturados</th>
            <th className="text-right">Faturas</th>
            <th className="text-left">Última emissão</th>
            <th className="text-right">Faturado</th>
          </tr>
        </thead>
        <tbody>
          {clientes.slice(0, LIMITE).map((c) => {
            const diretos = c.projetos.filter((p) => !p.legado).length;
            return (
              <tr key={c.key}>
                <td className="text-white">{c.nome}{c.nomes.length > 1 && <span className={fraco} title={c.nomes.join(" | ")}>(+{c.nomes.length - 1})</span>}</td>
                <td className="text-gray-300 whitespace-nowrap" title={c.docs.map(fmtDoc).join(" | ")}>
                  {c.docs.length ? fmtDoc(c.docs[0]) : c.raiz || "—"}{c.docs.length > 1 && <span className={fraco}>(+{c.docs.length - 1})</span>}
                </td>
                <td className={c.legado ? "text-golive-ink" : "text-golive-direct"}>{c.legado ? "Legado" : "Novo"}</td>
                <td className="text-gray-400 whitespace-nowrap">{c.filiais.join(", ")}</td>
                <td className="text-gray-300 whitespace-nowrap" title={c.projetos.map((p) => `${p.filial} ${p.numero}: ${brl(p.fatValor)}`).join(" | ")}>
                  {fmtNum(c.projetos.length)}
                  {c.legado && diretos > 0 && <span className="text-sky-400/80 text-xs ml-1">({fmtNum(diretos)} {diretos === 1 ? "feito" : "feitos"} direto)</span>}
                </td>
                <td className="text-right text-gray-300">{fmtNum(c.faturas)}</td>
                <td className="text-gray-400 whitespace-nowrap">{br(c.ate)}</td>
                <td className="text-right text-gray-200 font-semibold">{brl(c.valor)}</td>
              </tr>
            );
          })}
          {clientes.length === 0 && <tr><td colSpan={8} className="text-center text-gray-600 py-8">Nenhum cliente com faturamento neste filtro.</td></tr>}
          {clientes.length > LIMITE && <tr><td colSpan={8} className="text-center text-gray-500 py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, o período ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}