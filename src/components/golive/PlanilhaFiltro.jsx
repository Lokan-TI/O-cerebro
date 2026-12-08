import { useMemo, useState } from "react";
import { ChevronDown, Filter } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fmtNum } from "@/lib/erpFormat";
import { norm } from "@/lib/goLive/colunas";
import { filtrarValores, valoresDe } from "@/lib/goLive/planilhaVisual";

const MAX = 300;
const item = "flex items-center gap-2 px-2 py-1 text-xs cursor-pointer hover:bg-sheet-header";
const acao = "text-xs text-sheet-accent hover:underline disabled:opacity-40 disabled:no-underline";
const campo = "w-full rounded border border-sheet-line bg-sheet-surface px-2 py-1 text-xs text-sheet-ink placeholder:text-sheet-muted";

// Filtro de uma coluna, como o do Excel: a lista de valores da coluna, com os que estão no filtro marcados. A
// lista traz os valores dos contratos que passam pelos filtros das outras colunas.
export default function PlanilhaFiltro({ coluna, base, colunas, filtros, onChange }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const marcados = filtros[coluna.id];
  const valores = useMemo(() => (aberto ? valoresDe(filtrarValores(base, colunas, filtros, coluna.id), coluna) : []), [aberto, base, colunas, filtros, coluna]);
  const achados = useMemo(() => valores.filter((v) => norm(v.valor).includes(norm(busca))), [valores, busca]);
  const sel = useMemo(() => new Set(marcados || valores.map((v) => v.valor)), [marcados, valores]);
  // Com todos os valores marcados a coluna deixa de filtrar.
  const aplicar = (novos) => onChange(valores.every((v) => novos.has(v.valor)) ? undefined : [...novos]);
  const alternar = (valor) => { const n = new Set(sel); if (!n.delete(valor)) n.add(valor); aplicar(n); };
  const todos = achados.length > 0 && achados.every((v) => sel.has(v.valor));
  const alternarTodos = () => { const n = new Set(sel); achados.forEach((v) => (todos ? n.delete(v.valor) : n.add(v.valor))); aplicar(n); };

  return (
    <Popover open={aberto} onOpenChange={(a) => { setAberto(a); if (!a) setBusca(""); }}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={`Filtrar ${coluna.label}`} title={marcados ? "Coluna com filtro" : "Filtrar"}
          className={`shrink-0 rounded border p-0.5 ${marcados ? "border-sheet-accent bg-sheet-accent text-sheet-surface" : "border-sheet-line bg-sheet-header text-sheet-muted hover:text-sheet-ink"}`}>
          {marcados ? <Filter className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-2 bg-sheet-surface text-sheet-ink border-sheet-line">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold truncate">{coluna.label}</span>
          <button type="button" className={acao} disabled={!marcados} onClick={() => onChange()}>Limpar filtro</button>
        </div>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar" aria-label={`Pesquisar valores de ${coluna.label}`} className={campo} />
        {busca && achados.length > 0 && <button type="button" className={`${acao} mt-1`} onClick={() => aplicar(new Set(achados.map((v) => v.valor)))}>Filtrar só pelos {fmtNum(achados.length)} encontrados</button>}
        <div className="mt-1 max-h-64 overflow-y-auto rounded border border-sheet-line">
          {achados.length > 0 && (
            <label className={`${item} font-semibold`}>
              <input type="checkbox" className="accent-sheet-accent" checked={todos} onChange={alternarTodos} />
              {busca ? "Selecionar os encontrados" : "Selecionar tudo"}
            </label>
          )}
          {achados.slice(0, MAX).map((v) => (
            <label key={`v:${v.valor}`} className={item}>
              <input type="checkbox" className="accent-sheet-accent" checked={sel.has(v.valor)} onChange={() => alternar(v.valor)} />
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