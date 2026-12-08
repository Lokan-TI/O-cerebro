import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { CLASSES_FICHA, SITUACOES } from "@/lib/goLive/regras";
import { br, brl } from "@/lib/goLive/formato";
import ConciliacaoDetalhe from "./ConciliacaoDetalhe";

const SIT = Object.fromEntries(SITUACOES.map((s) => [s.id, s]));
const CLASSE = Object.fromEntries(CLASSES_FICHA.map((c) => [c.id, c.label]));
const LIMITE = 400;

// Uma linha por contrato: a ficha do Sisloc e o projeto do TOTVS ligado a ela pelo Cont.Legado. Na lista dos
// projetos feitos direto no TOTVS (direto) não há ficha: a coluna do TOTVS traz o Val. Projeto e não há diferença.
export default function ConciliacaoTable({ linhas, direto }) {
  const [aberta, setAberta] = useState(null);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="text-left">Filial</th>
            <th className="text-left">Cliente</th>
            <th className="text-left">Ficha (Sisloc)</th>
            <th className="text-left">Cobre até (Sisloc)</th>
            <th className="text-right">Vinha faturando (Sisloc)</th>
            <th className="text-left">Projeto (TOTVS)</th>
            <th className="text-right">{direto ? "Val. Projeto (TOTVS)" : "Efetivado no TOTVS"}</th>
            <th className="text-right">Diferença</th>
            <th className="text-left">Situação</th>
          </tr>
        </thead>
        <tbody>
          {linhas.slice(0, LIMITE).map((l) => {
            const f = l.fichas[0];
            return (
              <Fragment key={l.key}>
                <tr onClick={() => setAberta(aberta === l.key ? null : l.key)} className="cursor-pointer">
                  <td className="text-gray-400 whitespace-nowrap">
                    {aberta === l.key ? <ChevronDown className="w-3.5 h-3.5 inline mr-1" /> : <ChevronRight className="w-3.5 h-3.5 inline mr-1" />}{l.filial}
                  </td>
                  <td className="text-white">{l.nome}<span className="text-gray-600 text-xs ml-2">{l.cod}</span></td>
                  <td className="whitespace-nowrap">{f ? <><span className="text-gray-200">{f.numero}</span><span className="text-gray-600 text-xs ml-2">{CLASSE[f.classe]}</span></> : <span className="text-gray-600">—</span>}</td>
                  <td className={`whitespace-nowrap ${f?.antiga ? "text-amber-400" : "text-gray-400"}`}>{f ? br(f.cobreAte) : "—"}</td>
                  <td className="text-right text-gray-200">{f ? brl(f.valor) : "—"}</td>
                  <td className="text-gray-300">{l.projetos.map((p) => (p.status === "Efetivado" ? p.numero : `${p.numero} (${p.status})`)).join(", ") || <span className="text-gray-600">—</span>}</td>
                  <td className="text-right text-gray-200">{direto ? brl(l.projetos[0].valor) : l.projetos.length ? brl(l.comparado) : "—"}</td>
                  <td className={`text-right font-semibold ${l.dif < -0.009 ? "text-red-400" : l.dif > 0.009 ? "text-amber-400" : "text-gray-500"}`}>{direto ? "—" : brl(l.dif)}</td>
                  <td className={SIT[l.situacao].cor}>
                    {SIT[l.situacao].label}
                    {l.itensConferem && <span className="text-green-400/80 text-xs ml-1">(itens conferem)</span>}
                    {l.naoFaturado > 0 && <span className="text-amber-500/80 text-xs ml-1">(sem faturamento{l.vencido ? ", vencido" : ""})</span>}
                    {l.clienteDiferente && <span className="text-amber-500/80 text-xs ml-1">(cliente diferente)</span>}
                  </td>
                </tr>
                {aberta === l.key && <tr><td colSpan={9} className="!p-0"><ConciliacaoDetalhe linha={l} /></td></tr>}
              </Fragment>
            );
          })}
          {linhas.length === 0 && <tr><td colSpan={9} className="text-center text-gray-600 py-8">Nenhum contrato neste filtro.</td></tr>}
          {linhas.length > LIMITE && <tr><td colSpan={9} className="text-center text-gray-500 py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, a situação ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}