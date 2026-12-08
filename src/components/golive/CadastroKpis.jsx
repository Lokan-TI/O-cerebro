import { fmtNum } from "@/lib/erpFormat";
import { CADASTRO } from "@/lib/goLive/regras";

const abertosEncerrados = (lista) => {
  const encerrados = lista.filter((l) => l.encerrada).length;
  return `${fmtNum(lista.length - encerrados)} abertos · ${fmtNum(encerrados)} encerrados em novembro`;
};
const pct = (n, total) => (total ? `${((100 * n) / total).toFixed(1).replace(".", ",")}%` : "");

// Leitura à parte dentro de um resultado.
const EXTRA = {
  nao_cadastrado: (x) => { const n = x.filter((l) => !l.esperado).length; return n ? `Nunca faturados no Sisloc: ${fmtNum(n)}` : null; },
  nao_efetivado: (x) => { const n = x.filter((l) => l.projetos.some((p) => p.status !== "Perdido")).length; const comData = x.filter((l) => l.ultFat).length; return x.length ? `${fmtNum(n)} em digitação · ${fmtNum(x.length - n)} perdidos${comData ? ` · ${fmtNum(comData)} com data de último faturamento` : ""}` : null; },
  faturado: (x) => { const n = x.filter((l) => l.parcial).length; return n ? `Parte dos itens sem data: ${fmtNum(n)} contratos` : null; },
};

// Todos os contratos do Sisloc, pelo cadastro no TOTVS: os quatro resultados somam o total.
export default function CadastroKpis({ linhas }) {
  const cards = [{ id: "total", label: "Contratos do Sisloc", cor: "text-white", lista: linhas }]
    .concat(CADASTRO.map((c) => ({ ...c, lista: linhas.filter((l) => l.cadastro === c.id) })));
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {cards.map((c) => {
        const extra = EXTRA[c.id]?.(c.lista);
        return (
          <div key={c.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="text-xs text-gray-500 uppercase mb-1">{c.label}</div>
            <div className={`text-xl font-bold ${c.cor}`}>
              {fmtNum(c.lista.length)}
              {c.id !== "total" && <span className="text-xs text-gray-500 font-normal ml-2">{pct(c.lista.length, linhas.length)}</span>}
            </div>
            <div className="text-xs text-gray-600 mt-1">{abertosEncerrados(c.lista)}</div>
            {extra && <div className="text-xs text-amber-500/80 mt-1">{extra}</div>}
          </div>
        );
      })}
    </div>
  );
}