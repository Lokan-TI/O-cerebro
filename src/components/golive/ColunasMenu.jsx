import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, SlidersHorizontal, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { norm } from "@/lib/goLive/colunas";

const botao = "p-1 rounded text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent";
const acao = "text-xs text-purple-300 hover:text-purple-200 disabled:opacity-40";
const titulo = "text-xs text-gray-500 uppercase mt-3 mb-1";
const Origem = ({ c }) => (c.totvs ? <span className="text-[10px] text-sky-400/80 ml-1.5">TOTVS</span> : null);

// Colunas da lista de contratos: quais aparecem e em que ordem. "ids" são as que estão na lista, na ordem.
export default function ColunasMenu({ todas, ids, onChange }) {
  const [busca, setBusca] = useState("");
  const naLista = ids.map((id) => todas.find((c) => c.id === id));
  const faltam = todas.filter((c) => !ids.includes(c.id));
  const fora = faltam.filter((c) => norm(c.label).includes(norm(busca)));
  const mover = (i, passo) => { const n = [...ids]; [n[i], n[i + passo]] = [n[i + passo], n[i]]; onChange(n); };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-golive-line bg-golive-surface px-3 py-2 text-sm text-golive-ink transition-colors hover:bg-golive-raised">
          <SlidersHorizontal className="w-4 h-4" /> Colunas <span className="text-xs text-gray-400">{ids.length} de {todas.length}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 max-h-[70vh] overflow-y-auto bg-golive-raised border-golive-line text-golive-ink">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <button type="button" className={acao} disabled={!faltam.length} onClick={() => onChange([...ids, ...faltam.map((c) => c.id)])}>Mostrar todas</button>
          <button type="button" className={acao} onClick={() => onChange(todas.filter((c) => !c.totvs).map((c) => c.id))}>Só as do painel</button>
        </div>
        <p className={titulo}>Na lista, nesta ordem ({ids.length})</p>
        {naLista.map((c, i) => (
          <div key={c.id} className="flex items-center gap-1 text-sm py-0.5">
            <span className="flex-1 truncate">{c.label}<Origem c={c} /></span>
            <button type="button" className={botao} disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir ${c.label}`}><ArrowUp className="w-3.5 h-3.5" /></button>
            <button type="button" className={botao} disabled={i === ids.length - 1} onClick={() => mover(i, 1)} aria-label={`Descer ${c.label}`}><ArrowDown className="w-3.5 h-3.5" /></button>
            <button type="button" className={botao} disabled={ids.length === 1} onClick={() => onChange(ids.filter((id) => id !== c.id))} aria-label={`Tirar ${c.label}`}><X className="w-3.5 h-3.5" /></button>
          </div>
        ))}
        <p className={titulo}>Fora da lista ({faltam.length})</p>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Procurar coluna" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white mb-1" />
        {fora.map((c) => (
          <button key={c.id} type="button" onClick={() => onChange([...ids, c.id])} aria-label={`Mostrar ${c.label}`} className="w-full flex items-center gap-2 text-left text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded px-1 py-1">
            <Plus className="w-3.5 h-3.5 text-gray-500 shrink-0" /><span className="truncate">{c.label}<Origem c={c} /></span>
          </button>
        ))}
        {fora.length === 0 && <p className="text-xs text-gray-600 py-1">Nenhuma coluna fora da lista{busca ? " com esse nome" : ""}.</p>}
      </PopoverContent>
    </Popover>
  );
}