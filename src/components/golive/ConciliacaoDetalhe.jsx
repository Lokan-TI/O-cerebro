import { CLASSES_FICHA, TOLERANCIA } from "@/lib/goLive/regras";
import { br, brl } from "@/lib/goLive/formato";

const CLASSE_FICHA = Object.fromEntries(CLASSES_FICHA.map((c) => [c.id, c.label]));
// O faturamento do projeto no TOTVS, pelas faturas emitidas dele: quantas são, a última emissão e a soma.
function faturamento(p) {
  const n = p.faturas.length;
  if (!n) return "Sem fatura emitida no TOTVS";
  const total = p.faturas.reduce((t, x) => t + x.valor, 0);
  return `${n} ${n === 1 ? "fatura emitida" : "faturas emitidas"}, a última em ${br(p.faturas[n - 1].emissao)}: ${brl(total)}${p.semFatura.length ? ` (${p.semFatura.length} de ${p.itens} itens sem fatura)` : ""}`;
}

// A ficha do Sisloc e os projetos do TOTVS que trazem o número dela no Cont.Legado, lado a lado.
export default function ConciliacaoDetalhe({ linha }) {
  const f = linha.fichas[0];
  return (
    <div className="grid lg:grid-cols-2 gap-6 p-6 bg-golive-raised">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-golive-faint">Ficha de locação no Sisloc</p>
        {!f && <p className="text-xs text-gray-500">{linha.situacao === "direto" ? "Projeto feito direto no TOTVS: não traz Cont.Legado, então não há ficha do Sisloc para comparar." : "Nenhuma ficha de locação aberta ou encerrada em novembro com este número nesta filial."}</p>}
        {f && (
          <div className="text-xs py-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
            <span className="text-white font-medium">Ficha {f.numero}</span>
            <span className="text-gray-400">{CLASSE_FICHA[f.classe]}{f.encerramento ? ` (${br(f.encerramento)})` : ""}</span>
            <span className="text-gray-500">{f.cobranca || "—"}</span>
            <span className="text-gray-500">Última fatura {br(f.geracao)}, cobre até {br(f.cobreAte)}</span>
            <span className="text-gray-200">{brl(f.valor)}</span>
            {f.antiga && <span className="text-amber-400">Última fatura cobre só até antes de outubro</span>}
          </div>
        )}
      </div>
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-golive-faint">Projetos no TOTVS</p>
        {linha.projetos.length === 0 && <p className="text-xs text-gray-500">Nenhum projeto traz o número desta ficha no Cont.Legado.</p>}
        {linha.projetos.map((p) => (
          <div key={`${p.filial}|${p.numero}`} className="text-xs border-b border-gray-800/70 py-1.5 flex flex-wrap gap-x-4 gap-y-0.5">
            <span className="text-white font-medium">Projeto {p.numero}</span>
            <span className={p.status === "Efetivado" ? "text-gray-400" : "text-red-300"}>{p.status}</span>
            {p.legado && <span className="text-gray-500">Cont.Legado {p.legado}</span>}
            <span className="text-gray-200">{brl(p.valor)}</span>
            {p.itens > 0 && Math.abs(p.periodo - p.valor) > TOLERANCIA && <span className="text-gray-500">Itens no período (qtd × unitário × base): {brl(p.periodo)}</span>}
            <span className={p.faturas.length ? "text-gray-500" : "text-amber-400"}>{faturamento(p)}{p.proxFat ? `, próximo faturamento em ${br(p.proxFat)}` : ""}</span>
            {p.faturas.length > 0 && p.status !== "Efetivado" && <span className="text-red-300">Fatura emitida sem o projeto estar efetivado: auditar</span>}
            {p.outraFilial && <span className="text-amber-400">Lançado na filial {p.filial}</span>}
            {p.outroCliente && <span className="text-amber-400">Cliente diferente no TOTVS: {p.nome} ({p.cliente})</span>}
          </div>
        ))}
      </div>
    </div>
  );
}