import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { SITUACOES } from "@/lib/goLive/conciliar";
import { brl } from "@/lib/goLive/useGoLiveDados";
import ConciliacaoDetalhe from "./ConciliacaoDetalhe";

const SIT = Object.fromEntries(SITUACOES.map((s) => [s.id, s]));

// Uma linha por cliente dentro da filial. Clicar abre as fichas do Sisloc e os projetos do TOTVS do cliente.
export default function ConciliacaoTable({ linhas, temLegado }) {
  const [aberta, setAberta] = useState(null);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="text-left">Filial</th>
            <th className="text-left">Cliente</th>
            <th className="text-right">Fichas abertas</th>
            <th className="text-right">Vinha faturando (Sisloc)</th>
            <th className="text-right">Projetos</th>
            <th className="text-right">Faturado no TOTVS</th>
            <th className="text-right">Diferença</th>
            <th className="text-left">Situação</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <Fragment key={l.key}>
              <tr onClick={() => setAberta(aberta === l.key ? null : l.key)} className="cursor-pointer">
                <td className="text-gray-400 whitespace-nowrap">
                  {aberta === l.key ? <ChevronDown className="w-3.5 h-3.5 inline mr-1" /> : <ChevronRight className="w-3.5 h-3.5 inline mr-1" />}{l.filial}
                </td>
                <td className="text-white">{l.nome}<span className="text-gray-600 text-xs ml-2">{l.cod}</span></td>
                <td className="text-right text-gray-400">{fmtNum(l.abertas)}</td>
                <td className="text-right text-gray-200">{brl(l.esperado)}</td>
                <td className="text-right text-gray-400">{fmtNum(l.projetos.length)}</td>
                <td className="text-right text-gray-200">{brl(l.comparado)}</td>
                <td className={`text-right font-semibold ${l.dif < -0.009 ? "text-red-400" : l.dif > 0.009 ? "text-amber-400" : "text-gray-500"}`}>{brl(l.dif)}</td>
                <td className={`whitespace-nowrap ${SIT[l.situacao].cor}`}>
                  {SIT[l.situacao].label}{l.parcial && l.situacao !== "aguardando" && <span className="text-amber-500/80 text-xs ml-1">(parcial)</span>}
                </td>
              </tr>
              {aberta === l.key && <tr><td colSpan={8} className="!p-0"><ConciliacaoDetalhe linha={l} temLegado={temLegado} /></td></tr>}
            </Fragment>
          ))}
          {linhas.length === 0 && <tr><td colSpan={8} className="text-center text-gray-600 py-8">Nenhum cliente neste filtro.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}