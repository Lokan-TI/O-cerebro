import { useMemo, useState } from "react";
import { ALTURA, NUMERADOR, blocoDe, janelaDe, larguras, letra } from "@/lib/goLive/planilhaVisual";
import PlanilhaFiltro from "./PlanilhaFiltro";
import PlanilhaLinha from "./PlanilhaLinha";

const canto = "sticky left-0 z-10 shrink-0 bg-sheet-header border-r border-b border-sheet-line";
const topo = "shrink-0 border-r border-b border-sheet-line";
const fraco = "text-[11px] text-sheet-muted flex items-center justify-center";

// Grade no formato de planilha: as letras das colunas, a linha de títulos com o filtro de cada coluna e uma linha
// numerada por contrato. "linhas" são os contratos que passam pelos filtros; "base", todos os da janela; e
// "numeros", o número da linha de cada contrato. As letras, os títulos e os números ficam fixos na rolagem.
export default function PlanilhaGrade({ linhas, base, numeros, colunas, filtros, onFiltro, marcada, onMarcar }) {
  const [inicio, setInicio] = useState(0);
  const tamanhos = useMemo(() => larguras(colunas, base), [colunas, base]);
  const janela = janelaDe(window.innerHeight);
  const primeira = Math.min(inicio, Math.max(0, linhas.length - janela));
  const visiveis = linhas.slice(primeira, primeira + janela);
  const filtrada = linhas.length < base.length;
  return (
    <div role="grid" className="flex-1 min-h-0 overflow-auto bg-sheet-surface text-sheet-ink" onScroll={(e) => setInicio(blocoDe(e.currentTarget.scrollTop))}>
      <div style={{ width: NUMERADOR + tamanhos.reduce((s, w) => s + w, 0) }}>
        <div className="sticky top-0 z-20 bg-sheet-header">
          <div role="row" className="flex" style={{ height: 22 }}>
            <div className={canto} style={{ width: NUMERADOR }} />
            {colunas.map((c, i) => <div key={c.id} className={`${topo} ${fraco}`} style={{ width: tamanhos[i] }}>{letra(i)}</div>)}
          </div>
          <div role="row" className="flex" style={{ height: 30 }}>
            <div className={`${canto} ${fraco}`} style={{ width: NUMERADOR }}>1</div>
            {colunas.map((c, i) => (
              <div key={c.id} role="columnheader" style={{ width: tamanhos[i] }}
                className={`${topo} flex items-center gap-1 pl-2 pr-1 text-xs font-semibold ${filtros[c.id] ? "bg-sheet-soft" : "bg-sheet-surface"}`}>
                <span className="flex-1 truncate" title={c.label}>{c.label}</span>
                <PlanilhaFiltro coluna={c} base={base} colunas={colunas} filtros={filtros} onChange={(v) => onFiltro(c.id, v)} />
              </div>
            ))}
          </div>
        </div>
        <div style={{ height: primeira * ALTURA }} />
        {visiveis.map((l) => <PlanilhaLinha key={l.key} l={l} numero={numeros.get(l.key)} filtrada={filtrada} colunas={colunas} larguras={tamanhos} marcada={marcada?.linha === l.key ? marcada.col : null} onMarcar={onMarcar} />)}
        <div style={{ height: (linhas.length - primeira - visiveis.length) * ALTURA }} />
        {linhas.length === 0 && <div className="p-6 text-sm text-sheet-muted">Nenhum contrato nestes filtros.</div>}
      </div>
    </div>
  );
}