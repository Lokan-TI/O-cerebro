import { CLASSES_FICHA } from "@/lib/goLive/regras";
import { br, brl } from "@/lib/goLive/formato";

const CLASSE_FICHA = Object.fromEntries(CLASSES_FICHA.map((c) => [c.id, c.label]));

const par = (v) => (v ? <span className="text-green-400">= {v}</span> : <span className="text-gray-600">sem par</span>);

// Fichas do Sisloc e projetos do TOTVS do cliente, lado a lado. "Par" liga a ficha ao projeto de mesmo valor.
export default function ConciliacaoDetalhe({ linha, temLegado }) {
  return (
    <div className="grid lg:grid-cols-2 gap-4 p-4 bg-gray-950/60">
      <div>
        <p className="text-xs text-purple-400 uppercase mb-2">Fichas de locação no Sisloc</p>
        {linha.fichas.length === 0 && <p className="text-xs text-gray-500">Nenhuma ficha aberta ou encerrada no mês.</p>}
        {linha.fichas.map((f) => (
          <div key={f.id} className="text-xs border-b border-gray-800/70 py-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
            <span className="text-white font-medium">Ficha {f.numero}</span>
            <span className="text-gray-400">{CLASSE_FICHA[f.classe]}{f.encerramento ? ` (${br(f.encerramento)})` : ""}</span>
            <span className="text-gray-500">{f.cobranca || "—"}</span>
            <span className="text-gray-500">Última fatura {br(f.geracao)}, cobre até {br(f.cobreAte)}</span>
            <span className="text-gray-200">{brl(f.valor)}</span>
            {f.classe === "a_faturar" && par(f.par && `projeto ${f.par}`)}
          </div>
        ))}
      </div>
      <div>
        <p className="text-xs text-purple-400 uppercase mb-2">Projetos no TOTVS</p>
        {linha.projetos.length === 0 && <p className="text-xs text-gray-500">Nenhum pedido deste cliente na extração desta filial.</p>}
        {linha.projetos.map((p) => (
          <div key={p.numero} className="text-xs border-b border-gray-800/70 py-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
            <span className="text-white font-medium">Projeto {p.numero}</span>
            {temLegado && <span className={p.legado ? "text-gray-400" : "text-sky-400"}>{p.legado ? `Cont.Legado ${p.legado}` : "Feito direto no TOTVS"}</span>}
            <span className="text-gray-500">{[...p.pedidos].map(([n, d]) => `${n} (${br(d)})`).join(", ")}</span>
            <span className="text-gray-200">{brl(p.mes)} no mês</span>
            {p.depois > 0 && <span className="text-gray-500">{brl(p.depois)} depois</span>}
            {par(p.par && `ficha ${p.par}`)}
          </div>
        ))}
        {linha.outrasFiliais.length > 0 && <p className="text-xs text-amber-400 mt-2">Este cliente tem pedidos em outra filial do TOTVS: {linha.outrasFiliais.join(", ")}.</p>}
      </div>
    </div>
  );
}