import { memo } from "react";
import { ALTURA, NUMERADOR, largura } from "@/lib/goLive/planilhaVisual";

const celula = "shrink-0 border-r border-b border-sheet-line px-2 flex items-center text-xs cursor-cell";
const numerador = "sticky left-0 z-10 shrink-0 bg-sheet-header border-r border-b border-sheet-line text-[11px] text-sheet-muted flex items-center justify-center";

// Uma linha da planilha: o número dela e o texto de cada coluna. "marcada" é a coluna da célula selecionada
// nesta linha; clicar em uma célula a seleciona.
function PlanilhaLinha({ l, numero, colunas, marcada, onMarcar }) {
  return (
    <div role="row" className="flex hover:bg-sheet-soft" style={{ height: ALTURA }}>
      <div className={numerador} style={{ width: NUMERADOR }}>{numero}</div>
      {colunas.map((c) => {
        const t = c.texto(l);
        return (
          <div key={c.id} role="gridcell" title={t} onClick={() => onMarcar(l.key, c.id)} style={{ width: largura(c) }}
            className={`${celula} ${marcada === c.id ? "ring-2 ring-inset ring-sheet-accent" : ""}`}>
            <span className="truncate">{t}</span>
          </div>
        );
      })}
    </div>
  );
}

export default memo(PlanilhaLinha);