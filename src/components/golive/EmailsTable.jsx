import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { EMAILS, EMAIL_DIVERGENTE } from "@/lib/goLive/regras";
import EmailsDetalhe from "./EmailsDetalhe";

const RESULTADO = Object.fromEntries(EMAILS.map((e) => [e.id, e]));
const LIMITE = 400;
const celula = "max-w-[300px] truncate";
// Valores diferentes de um campo entre os contratos do cliente (sem contar maiúsculas e minúsculas).
const distintos = (lista) => [...new Map(lista.filter(Boolean).map((v) => [v.toLowerCase(), v])).values()];
const resumo = (lista) => (lista.length ? `${lista[0]}${lista.length > 1 ? ` (+${lista.length - 1})` : ""}` : "—");

// Uma linha por cliente: o e-mail lançado no TOTVS, o do contrato no Sisloc e a marca do resultado.
export default function EmailsTable({ clientes }) {
  const [aberto, setAberto] = useState(null);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="text-left">Cliente</th>
            <th className="text-left">Filial</th>
            <th className="text-left">Projetos</th>
            <th className="text-left">E-mail no TOTVS</th>
            <th className="text-left">E-mail do contrato (Sisloc)</th>
            <th className="text-left">Resultado</th>
          </tr>
        </thead>
        <tbody>
          {clientes.slice(0, LIMITE).map((c) => {
            const divergentes = c.pares.filter((p) => EMAIL_DIVERGENTE.includes(p.resultado)).length;
            const totvs = distintos(c.pares.map((p) => p.projeto.email));
            const sisloc = distintos(c.pares.map((p) => p.ficha.emailCobranca || p.ficha.emailContato));
            return (
              <Fragment key={c.key}>
                <tr onClick={() => setAberto(aberto === c.key ? null : c.key)} className="cursor-pointer">
                  <td className="text-white">
                    {aberto === c.key ? <ChevronDown className="w-3.5 h-3.5 inline mr-1" /> : <ChevronRight className="w-3.5 h-3.5 inline mr-1" />}{c.nome}<span className="text-gray-600 text-xs ml-2">{c.cod}</span>
                  </td>
                  <td className="text-gray-400 whitespace-nowrap">{distintos(c.pares.map((p) => p.linha.filial)).join(", ")}</td>
                  <td className="text-gray-300 whitespace-nowrap">
                    {fmtNum(c.pares.length)}{divergentes > 0 && divergentes < c.pares.length && <span className="text-gray-500 text-xs ml-1">({divergentes} com divergência)</span>}
                  </td>
                  <td className={`text-gray-200 ${celula}`} title={totvs.join(" | ")}>{resumo(totvs)}</td>
                  <td className={`text-gray-400 ${celula}`} title={sisloc.join(" | ")}>{resumo(sisloc)}</td>
                  <td className={RESULTADO[c.resultado].cor}>
                    {RESULTADO[c.resultado].label}
                    {c.pares.some((p) => p.incompleto) && <span className="text-amber-500/80 text-xs ml-1">(endereço cortado ou inválido)</span>}
                  </td>
                </tr>
                {aberto === c.key && <tr><td colSpan={6} className="!p-0"><EmailsDetalhe cliente={c} /></td></tr>}
              </Fragment>
            );
          })}
          {clientes.length === 0 && <tr><td colSpan={6} className="text-center text-gray-600 py-8">Nenhum cliente neste filtro.</td></tr>}
          {clientes.length > LIMITE && <tr><td colSpan={6} className="text-center text-gray-500 py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, o resultado ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}