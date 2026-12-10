const RAIO = 24;
const VOLTA = 2 * Math.PI * RAIO;

// Anel de cobertura: a parte do total, em porcentagem (ex.: contratos do Sisloc que já têm contrato no TOTVS).
export default function AnelCobertura({ parte, total, dica }) {
  const p = total ? parte / total : 0;
  return (
    <div className="relative h-16 w-16 shrink-0" title={dica}>
      <svg viewBox="0 0 56 56" className="h-16 w-16 -rotate-90">
        <circle cx="28" cy="28" r={RAIO} fill="none" strokeWidth="5" className="stroke-golive-line" />
        <circle cx="28" cy="28" r={RAIO} fill="none" strokeWidth="5" strokeLinecap="round" strokeDasharray={VOLTA} strokeDashoffset={VOLTA * (1 - p)} className="stroke-golive-ok" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums text-golive-ink">{total ? `${(100 * p).toFixed(1).replace(".", ",")}%` : "—"}</span>
    </div>
  );
}