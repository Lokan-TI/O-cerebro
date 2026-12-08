import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { CADASTRO } from "@/lib/goLive/regras";
import { br } from "@/lib/goLive/formato";
import ConciliacaoDetalhe from "./ConciliacaoDetalhe";

const RESULTADO = Object.fromEntries(CADASTRO.map((c) => [c.id, c]));
const LIMITE = 500;
const marca = "text-amber-500/80 text-xs ml-1";

// Uma linha por contrato do Sisloc: o projeto do TOTVS que traz o número dele, o status e o último faturamento.
export default function CadastroTable({ linhas }) {
  const [aberta, setAberta] = useState(null);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="text-left">Filial</th>
            <th className="text-left">Cliente</th>
            <th className="text-left">Ficha (Sisloc)</th>
            <th className="text-left">Situação da ficha</th>
            <th className="text-left">Projeto (TOTVS)</th>
            <th className="text-left">Último faturamento (TOTVS)</th>
            <th className="text-left">Resultado</th>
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
                  <td className="text-gray-200 whitespace-nowrap">{f.numero}</td>
                  <td className="text-gray-400 whitespace-nowrap">{f.encerrada ? `Encerrada em ${br(f.encerramento)}` : "Aberta"}</td>
                  <td className="text-gray-300">{l.projetos.map((p) => `${p.numero} (${p.status})`).join(", ") || <span className="text-gray-600">—</span>}</td>
                  <td className="text-gray-300 whitespace-nowrap">{l.ultFat ? br(l.ultFat) : <span className="text-gray-600">—</span>}</td>
                  <td className={RESULTADO[l.cadastro].cor}>
                    {RESULTADO[l.cadastro].label}
                    {l.parcial && <span className={marca}>(parte dos itens sem data)</span>}
                    {l.projetos.some((p) => p.outraFilial) && <span className={marca}>(outra filial)</span>}
                    {l.clienteDiferente && <span className={marca}>(cliente diferente)</span>}
                  </td>
                </tr>
                {aberta === l.key && <tr><td colSpan={7} className="!p-0"><ConciliacaoDetalhe linha={l} /></td></tr>}
              </Fragment>
            );
          })}
          {linhas.length === 0 && <tr><td colSpan={7} className="text-center text-gray-600 py-8">Nenhum contrato neste filtro.</td></tr>}
          {linhas.length > LIMITE && <tr><td colSpan={7} className="text-center text-gray-500 py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, o resultado ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}