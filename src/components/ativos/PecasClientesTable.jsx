import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { fmtDoc, fmtNum } from "@/lib/erpFormat";
import { fmtTon } from "@/lib/pecasEmClientes";
import PecasClienteItens from "@/components/ativos/PecasClienteItens";

const PCT = new Intl.NumberFormat("pt-BR", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Toneladas por cliente, do que tem mais peso em peças ao que tem menos. A linha abre as peças do cliente.
// "totalKg" é o peso de todos os clientes, para a parte de cada um.
export default function PecasClientesTable({ clientes, totalKg }) {
  const [aberto, setAberto] = useState(null);
  return (
    <div className="overflow-auto max-h-[34rem] rounded-lg border border-gray-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-400">
            <th className="w-10">#</th>
            <th>Cliente</th>
            <th className="text-right">Contratos</th>
            <th className="text-right">Itens</th>
            <th className="text-right">Peças</th>
            <th className="text-right">Toneladas</th>
            <th className="text-right">% do total</th>
            <th className="text-right">Em devolução</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((c) => (
            <Fragment key={c.id}>
              <tr onClick={() => setAberto(aberto === c.id ? null : c.id)} className="cursor-pointer">
                <td className="text-gray-500">{c.posicao}</td>
                <td>
                  <button type="button" aria-expanded={aberto === c.id} className="flex items-center gap-1.5 text-left text-white">
                    {aberto === c.id ? <ChevronDown className="w-4 h-4 shrink-0 text-gray-500" /> : <ChevronRight className="w-4 h-4 shrink-0 text-gray-500" />}
                    {c.nome}
                  </button>
                  {c.doc && <div className="pl-[22px] text-xs text-gray-500">{fmtDoc(c.doc)}</div>}
                </td>
                <td className="text-right text-gray-300">{fmtNum(c.contratos)}</td>
                <td className="text-right text-gray-300">{fmtNum(c.itens.length)}</td>
                <td className="text-right text-gray-300">{fmtNum(c.pecas)}</td>
                <td className="text-right font-semibold text-white">{fmtTon(c.kg, 2)}</td>
                <td className="text-right text-gray-400">{totalKg ? PCT.format(c.kg / totalKg) : "—"}</td>
                <td className="text-right text-amber-300">{c.pendente ? fmtNum(c.pendente) : ""}</td>
              </tr>
              {aberto === c.id && (
                <tr>
                  <td colSpan={8}><PecasClienteItens itens={c.itens} /></td>
                </tr>
              )}
            </Fragment>
          ))}
          {clientes.length === 0 && (
            <tr>
              <td colSpan={8} className="py-6 text-center text-gray-500">Nenhum cliente encontrado.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}