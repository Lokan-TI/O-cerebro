import { CLASSES_FICHA, TOLERANCIA } from "@/lib/goLive/regras";
import { br, brl } from "@/lib/goLive/formato";

const CLASSE_FICHA = Object.fromEntries(CLASSES_FICHA.map((c) => [c.id, c.label]));

// A ficha do Sisloc e os projetos do TOTVS que trazem o número dela no Cont.Legado, lado a lado.
export default function ConciliacaoDetalhe({ linha }) {
  const f = linha.fichas[0];
  return (
    <div className="grid lg:grid-cols-2 gap-4 p-4 bg-gray-950/60">
      <div>
        <p className="text-xs text-purple-400 uppercase mb-2">Ficha de locação no Sisloc</p>
        {!f && <p className="text-xs text-gray-500">Nenhuma ficha de locação aberta ou encerrada em novembro com este número nesta filial.</p>}
        {f && (
          <div className="text-xs py-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
            <span className="text-white font-medium">Ficha {f.numero}</span>
            <span className="text-gray-400">{CLASSE_FICHA[f.classe]}{f.encerramento ? ` (${br(f.encerramento)})` : ""}</span>
            <span className="text-gray-500">{f.cobranca || "—"}</span>
            <span className="text-gray-500">Última fatura {br(f.geracao)}, cobre até {br(f.cobreAte)}</span>
            <span className="text-gray-200">{brl(f.valor)}</span>
            {!f.recente && f.valor > 0 && <span className="text-amber-400">Fatura anterior a outubro: não entra na diferença</span>}
          </div>
        )}
      </div>
      <div>
        <p className="text-xs text-purple-400 uppercase mb-2">Projetos no TOTVS</p>
        {linha.projetos.length === 0 && <p className="text-xs text-gray-500">Nenhum projeto traz o número desta ficha no Cont.Legado.</p>}
        {linha.projetos.map((p) => (
          <div key={`${p.filial}|${p.numero}`} className="text-xs border-b border-gray-800/70 py-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
            <span className="text-white font-medium">Projeto {p.numero}</span>
            <span className={p.status === "Efetivado" ? "text-gray-400" : "text-red-300"}>{p.status}</span>
            <span className="text-gray-500">Cont.Legado {p.legado}</span>
            <span className="text-gray-200">{brl(p.valor)}</span>
            {p.itens > 0 && Math.abs(p.periodo - p.valor) > TOLERANCIA && <span className="text-gray-500">Itens no período (qtd × unitário × base): {brl(p.periodo)}</span>}
            {p.itens > 0 && <span className={p.faturadoAte ? "text-gray-500" : "text-amber-400"}>{p.faturadoAte ? `Faturado até ${br(p.faturadoAte)}` : "Nunca faturado no TOTVS"}{p.proxFat ? `, próximo em ${br(p.proxFat)}` : ""}</span>}
            {p.outraFilial && <span className="text-amber-400">Lançado na filial {p.filial}</span>}
          </div>
        ))}
        {linha.clienteDiferente && <p className="text-xs text-amber-400 mt-2">O cliente do projeto no TOTVS ({linha.projetos.map((p) => p.nome).join(", ")}) não é o mesmo da ficha.</p>}
      </div>
    </div>
  );
}