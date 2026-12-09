import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { fmtDoc, fmtNum } from "@/lib/erpFormat";
import { brl } from "@/lib/goLive/formato";
import { CLIENTES } from "@/lib/goLive/regras";
import ClientesDetalhe from "./ClientesDetalhe";

const CLASSE = Object.fromEntries(CLIENTES.map((c) => [c.id, c]));
const LIMITE = 400;
const fraco = "text-gray-500 text-xs ml-1";
const cor = (dif) => (dif < -0.009 ? "text-red-400" : dif > 0.009 ? "text-green-400" : "text-gray-500");

// Uma linha por cliente do Sisloc: o documento, os contratos e o valor em cada sistema e a situação dele.
export default function ClientesTable({ clientes }) {
  const [aberto, setAberto] = useState(null);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="text-left">Cliente</th>
            <th className="text-left">CNPJ / CPF</th>
            <th className="text-left">Filial</th>
            <th className="text-left">Contratos no Sisloc</th>
            <th className="text-right">Vinha faturando (Sisloc)</th>
            <th className="text-left">Contratos no TOTVS</th>
            <th className="text-right">Efetivado no TOTVS</th>
            <th className="text-right">Diferença</th>
            <th className="text-left">Situação</th>
          </tr>
        </thead>
        <tbody>
          {clientes.slice(0, LIMITE).map((c) => (
            <Fragment key={c.key}>
              <tr onClick={() => setAberto(aberto === c.key ? null : c.key)} className="cursor-pointer">
                <td className="text-white">
                  {aberto === c.key ? <ChevronDown className="w-3.5 h-3.5 inline mr-1" /> : <ChevronRight className="w-3.5 h-3.5 inline mr-1" />}{c.nome}
                  {c.nomes.length > 1 && <span className={fraco} title={c.nomes.join(" | ")}>(+{c.nomes.length - 1})</span>}
                </td>
                <td className="text-gray-300 whitespace-nowrap" title={c.docs.map(fmtDoc).join(" | ")}>
                  {c.docs.length ? fmtDoc(c.docs[0]) : c.raiz || "—"}
                  {c.docs.length > 1 && <span className={fraco}>(+{c.docs.length - 1})</span>}
                  {!c.docs.length && c.raiz && <span className={fraco}>(8 primeiros dígitos)</span>}
                </td>
                <td className="text-gray-400 whitespace-nowrap">{c.filiais.join(", ")}</td>
                <td className="text-gray-300 whitespace-nowrap">
                  {c.abertas ? `${fmtNum(c.abertas)} ${c.abertas === 1 ? "aberto" : "abertos"}` : "Nenhum aberto"}
                  {c.encerradas > 0 && <span className={fraco}>({fmtNum(c.encerradas)} {c.encerradas === 1 ? "encerrado" : "encerrados"} em novembro)</span>}
                </td>
                <td className="text-right text-gray-200">{brl(c.valorSisloc)}</td>
                <td className="text-gray-300 whitespace-nowrap">
                  {c.projetos.length ? `${fmtNum(c.efetivados)} ${c.efetivados === 1 ? "efetivado" : "efetivados"}` : <span className="text-gray-600">—</span>}
                  {c.projetos.length > c.efetivados && <span className={fraco}>({fmtNum(c.projetos.length - c.efetivados)} em digitação ou perdido)</span>}
                  {c.feitosDireto > 0 && <span className="text-sky-400/80 text-xs ml-1">({fmtNum(c.feitosDireto)} {c.feitosDireto === 1 ? "feito" : "feitos"} direto)</span>}
                </td>
                <td className="text-right text-gray-200">{c.efetivados ? brl(c.valorTotvs) : "—"}</td>
                <td className={`text-right font-semibold ${cor(c.dif)}`}>{brl(c.dif)}</td>
                <td className={CLASSE[c.classe].cor}>{CLASSE[c.classe].label}</td>
              </tr>
              {aberto === c.key && <tr><td colSpan={9} className="!p-0"><ClientesDetalhe cliente={c} /></td></tr>}
            </Fragment>
          ))}
          {clientes.length === 0 && <tr><td colSpan={9} className="text-center text-gray-600 py-8">Nenhum cliente neste filtro.</td></tr>}
          {clientes.length > LIMITE && <tr><td colSpan={9} className="text-center text-gray-500 py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, a situação ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}