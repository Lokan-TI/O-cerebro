import { X } from "lucide-react";

const resumo = (v) => (v.length ? v.slice(0, 3).map((x) => x || "(Vazias)").join(", ") + (v.length > 3 ? ` e mais ${v.length - 3}` : "") : "nenhum valor");

// Filtros aplicados na planilha: uma etiqueta por coluna com os valores marcados. O X tira o filtro da coluna.
export default function PlanilhaFiltrosAtivos({ colunas, filtros, onFiltro, onLimpar }) {
  const ativos = colunas.filter((c) => filtros[c.id]);
  if (!ativos.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 max-h-24 overflow-y-auto border-b border-sheet-line bg-sheet-surface px-3 py-2 text-xs text-sheet-ink">
      <span className="text-sheet-muted">Filtros aplicados:</span>
      {ativos.map((c) => (
        <span key={c.id} className="flex items-center gap-1 max-w-md rounded-full border border-sheet-accent bg-sheet-soft pl-2.5 pr-1 py-0.5">
          <span className="truncate" title={filtros[c.id].map((x) => x || "(Vazias)").join(", ")}><b>{c.label}:</b> {resumo(filtros[c.id])}</span>
          <button type="button" onClick={() => onFiltro(c.id)} aria-label={`Tirar o filtro de ${c.label}`} className="rounded-full p-0.5 hover:bg-sheet-surface"><X className="w-3 h-3" /></button>
        </span>
      ))}
      <button type="button" onClick={onLimpar} className="text-sheet-accent hover:underline">Limpar filtros</button>
    </div>
  );
}