import { useMemo, useState } from "react";
import { ChevronDown, Filter } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fmtNum } from "@/lib/erpFormat";
import { norm } from "@/lib/goLive/colunas";
import { filtrarValores, marcarValores, valoresDe } from "@/lib/goLive/planilhaVisual";

const MAX = 300;
const item = "flex items-center gap-2 px-2 py-1 text-xs cursor-pointer hover:bg-sheet-header";
const acao = "text-xs text-sheet-accent enabled:hover:underline disabled:opacity-40";
const campo = "w-full rounded border border-sheet-line bg-sheet-surface px-2 py-1 text-xs text-sheet-ink placeholder:text-sheet-muted";

// Filtro de uma coluna, como o do Excel: a lista de valores da coluna com os do filtro marcados (sem filtro,
// todos). A lista traz os valores dos contratos que passam pelos filtros das outras colunas, e cada marcação já
// vale na grade. Abre como modal para a lista de valores rolar com o mouse dentro da janela da planilha.
export default function PlanilhaFiltro({ coluna, base, colunas, filtros, onChange }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const marcados = filtros[coluna.id];
  const sel = useMemo(() => marcados && new Set(marcados), [marcados]);
  const valores = useMemo(() => (aberto ? valoresDe(filtrarValores(base, colunas, filtros, coluna.id), coluna) : []), [aberto, base, colunas, filtros, coluna]);
  const achados = useMemo(() => valores.filter((v) => norm(v.valor).includes(norm(busca))), [valores, busca]);
  const marcado = (v) => !sel || sel.has(v.valor);
  const todos = achados.length > 0 && achados.every(marcado);
  const marcar = (alvo, sim, atuais = marcados) => onChange(marcarValores(valores, atuais, alvo.map((v) => v.valor), sim));

  return (
    <Popover modal open={aberto} onOpenChange={(a) => { setAberto(a); if (!a) setBusca(""); }}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={`Filtrar ${coluna.label}`} title={marcados ? "Coluna com filtro" : "Filtrar"}
          className={`shrink-0 rounded border p-0.5 ${marcados ? "border-sheet-accent bg-sheet-accent text-sheet-surface" : "border-sheet-line bg-sheet-header text-sheet-muted hover:text-sheet-ink"}`}>
          {marcados ? <Filter className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-2 bg-sheet-surface text-sheet-ink border-sheet-line">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold truncate">{coluna.label}</span>
          <button type="button" className={`${acao} shrink-0`} disabled={!marcados} onClick={() => onChange()}>Limpar filtro</button>
        </div>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar" aria-label={`Pesquisar valores de ${coluna.label}`} className={campo} />
        {busca && achados.length > 0 && <button type="button" className={`${acao} mt-1`} onClick={() => marcar(achados, true, [])}>Filtrar só pelos {fmtNum(achados.length)} encontrados</button>}
        <div className="mt-1 max-h-64 overflow-y-auto rounded border border-sheet-line">
          {achados.length > 0 && (
            <label className={`${item} font-semibold`}>
              <input type="checkbox" className="accent-sheet-accent" checked={todos} onChange={() => marcar(achados, !todos)} />
              {busca ? "Selecionar os encontrados" : "Selecionar tudo"}
            </label>
          )}
          {achados.slice(0, MAX).map((v) => (
            <label key={`v:${v.valor}`} className={item}>
              <input type="checkbox" className="accent-sheet-accent" checked={marcado(v)} onChange={() => marcar([v], !marcado(v))} />
              <span className="flex-1 truncate" title={v.valor}>{v.valor || "(Vazias)"}</span>
              <span className="text-sheet-muted">{fmtNum(v.qtd)}</span>
            </label>
          ))}
          {achados.length === 0 && <p className="px-2 py-2 text-xs text-sheet-muted">Nenhum valor encontrado.</p>}
        </div>
        {achados.length > MAX && <p className="mt-1 text-[11px] text-sheet-muted">Mostrando {MAX} de {fmtNum(achados.length)} valores. Use a pesquisa para achar os demais.</p>}
      </PopoverContent>
    </Popover>
  );
}