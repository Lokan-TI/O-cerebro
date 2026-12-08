import { memo } from "react";
import { ALTURA, NUMERADOR } from "@/lib/goLive/planilhaVisual";

const celula = "shrink-0 border-r border-b border-sheet-line px-2 flex items-center text-xs cursor-cell";
const numerador = "sticky left-0 z-10 shrink-0 bg-sheet-header border-r border-b border-sheet-line text-[11px] flex items-center justify-center";

// Uma linha da planilha: o número dela e o texto de cada coluna. Com filtro aplicado o número fica em destaque,
// como no Excel. "marcada" é a coluna da célula selecionada nesta linha; clicar em uma célula a seleciona.
function PlanilhaLinha({ l, numero, filtrada, colunas, larguras, marcada, onMarcar }) {
  return (
    <div role="row" className="flex hover:bg-sheet-soft" style={{ height: ALTURA }}>
      <div className={`${numerador} ${filtrada ? "font-semibold text-sheet-accent" : "text-sheet-muted"}`} style={{ width: NUMERADOR }}>{numero}</div>
      {colunas.map((c, i) => {
        const t = c.texto(l);
        return (
          <div key={c.id} role="gridcell" title={t} onClick={() => onMarcar(l.key, c.id)} style={{ width: larguras[i] }}
            className={`${celula} ${marcada === c.id ? "ring-2 ring-inset ring-sheet-accent" : ""}`}>
            <span className="truncate">{t}</span>
          </div>
        );
      })}
    </div>
  );
}

export default memo(PlanilhaLinha);