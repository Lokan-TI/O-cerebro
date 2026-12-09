import { fmtDoc, fmtNum } from "@/lib/erpFormat";
import { documento } from "@/lib/goLive/clientes";
import { br, brl } from "@/lib/goLive/formato";

const LIMITE = 400;

// Os contratos do TOTVS que não viraram efetivos (em digitação ou perdidos), do maior Val. Projeto ao menor.
export default function NaoEfetivadosTable({ projetos }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="text-left">Filial</th>
            <th className="text-left">Projeto</th>
            <th className="text-left">Cont.Legado</th>
            <th className="text-left">Status</th>
            <th className="text-left">Inclusão</th>
            <th className="text-left">Cliente</th>
            <th className="text-left">CNPJ / CPF</th>
            <th className="text-right">Itens</th>
            <th className="text-right">Val. Projeto</th>
          </tr>
        </thead>
        <tbody>
          {projetos.slice(0, LIMITE).map((p) => {
            const doc = documento(p);
            return (
              <tr key={`${p.filial}|${p.numero}`}>
                <td className="text-gray-400 whitespace-nowrap">{p.filial}</td>
                <td className="text-white whitespace-nowrap">{p.numero}</td>
                <td className="whitespace-nowrap">{p.legado ? <span className="text-gray-300">{p.legado}</span> : <span className="text-sky-400/80">Feito direto</span>}</td>
                <td className={p.status === "Perdido" ? "text-red-400" : "text-amber-400"}>{p.status || "—"}</td>
                <td className="text-gray-400 whitespace-nowrap">{br(p.inclusao)}</td>
                <td className="text-gray-200">{p.nome || "—"}</td>
                <td className="text-gray-300 whitespace-nowrap">{doc ? fmtDoc(doc) : "—"}</td>
                <td className="text-right text-gray-300">{fmtNum(p.itens)}</td>
                <td className="text-right text-gray-200 font-semibold">{brl(p.valor)}</td>
              </tr>
            );
          })}
          {projetos.length === 0 && <tr><td colSpan={9} className="text-center text-gray-600 py-8">Nenhum contrato não efetivado neste filtro.</td></tr>}
          {projetos.length > LIMITE && <tr><td colSpan={9} className="text-center text-gray-500 py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, o período ou a busca para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}