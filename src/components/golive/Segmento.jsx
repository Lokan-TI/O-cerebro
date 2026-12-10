// Subabas de uma aba do painel, em formato de segmento. Cada opção pode trazer a contagem dela (n).
export default function Segmento({ opcoes, valor, onValor }) {
  return (
    <div role="tablist" className="inline-flex flex-wrap rounded-lg border border-golive-line bg-golive-surface p-1">
      {opcoes.map((o) => (
        <button key={o.id} type="button" role="tab" aria-selected={valor === o.id} onClick={() => onValor(o.id)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${valor === o.id ? "bg-golive-accent/15 text-golive-ink" : "text-golive-muted hover:text-golive-ink"}`}>
          {o.label}{o.n != null && <span className="ml-2 text-xs tabular-nums text-golive-faint">{o.n}</span>}
        </button>
      ))}
    </div>
  );
}