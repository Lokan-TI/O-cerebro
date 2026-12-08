import { useCallback, useMemo, useState } from "react";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { fmtNum } from "@/lib/erpFormat";
import { filtrarValores, letra } from "@/lib/goLive/planilhaVisual";
import PlanilhaFiltrosAtivos from "./PlanilhaFiltrosAtivos";
import PlanilhaGrade from "./PlanilhaGrade";

const caixa = "rounded border border-sheet-line bg-sheet-surface px-2 py-1";

// Conteúdo da janela "Visualizar": o título, a barra com a célula selecionada (a referência dela, como B7, e o
// texto inteiro), os filtros aplicados e a grade. O número de cada linha é a posição do contrato na lista de
// fora (a linha 1 é a dos títulos); com filtro, as linhas escondidas deixam buracos na numeração, como no Excel.
export default function PlanilhaJanela({ linhas, colunas, total, recorte, filtros, onFiltro, onLimpar }) {
  const [marcada, setMarcada] = useState(null);
  const visiveis = useMemo(() => filtrarValores(linhas, colunas, filtros), [linhas, colunas, filtros]);
  const numeros = useMemo(() => new Map(linhas.map((l, i) => [l.key, i + 2])), [linhas]);
  const marcar = useCallback((linha, col) => setMarcada({ linha, col }), []);
  const sel = marcada && visiveis.find((l) => l.key === marcada.linha);
  const j = marcada ? colunas.findIndex((c) => c.id === marcada.col) : -1;
  const celula = sel && j >= 0 ? { ref: `${letra(j)}${numeros.get(sel.key)}`, texto: colunas[j].texto(sel) } : null;

  return (
    <>
      <div className="bg-sheet-accent px-4 py-3 pr-12">
        <DialogTitle className="text-base">Contratos em planilha</DialogTitle>
        <DialogDescription className="text-xs text-sheet-soft mt-1">
          {fmtNum(visiveis.length)} de {fmtNum(linhas.length)} contratos da lista ({recorte}) · {colunas.length === total ? `todas as ${total} colunas` : `${colunas.length} das ${total} colunas, as escolhidas em Colunas`}
        </DialogDescription>
      </div>
      <div className="flex items-center gap-2 border-b border-sheet-line bg-sheet-header px-3 py-1.5 text-xs text-sheet-ink">
        <span className={`${caixa} w-16 shrink-0 text-center`}>{celula?.ref || "—"}</span>
        <span className="italic text-sheet-muted">fx</span>
        <span className={`${caixa} flex-1 min-w-0 truncate`} title={celula?.texto}>{celula?.texto || "\u00a0"}</span>
      </div>
      <PlanilhaFiltrosAtivos colunas={colunas} filtros={filtros} onFiltro={onFiltro} onLimpar={onLimpar} />
      <PlanilhaGrade linhas={visiveis} base={linhas} numeros={numeros} colunas={colunas} filtros={filtros} onFiltro={onFiltro} marcada={marcada} onMarcar={marcar} />
    </>
  );
}