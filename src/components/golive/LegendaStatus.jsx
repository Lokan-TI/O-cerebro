const ITENS = [["bg-golive-problem", "Problema"], ["bg-golive-warn", "Atenção"], ["bg-golive-ok", "Ok"], ["bg-golive-muted", "Neutro"], ["bg-golive-direct", "Feito direto no TOTVS"]];

// Legenda das cores de status, as mesmas em todas as abas do painel.
export default function LegendaStatus() {
  return (
    <p className="flex flex-wrap gap-x-5 gap-y-1 pt-4 text-xs text-golive-muted">
      {ITENS.map(([cor, nome]) => <span key={nome} className="inline-flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${cor}`} />{nome}</span>)}
    </p>
  );
}