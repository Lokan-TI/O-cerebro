import { fmtNum } from "@/lib/erpFormat";
import { fmtTon } from "@/lib/pecasEmClientes";

const COR = {
  ANDAIMES: ["border-emerald-700/50 bg-emerald-950/20", "bg-emerald-500"],
  ESCORAMENTO: ["border-amber-700/50 bg-amber-950/20", "bg-amber-500"],
};

// Uma família de peças em clientes: as toneladas e as peças dela, com cada grupo na proporção do peso.
export default function PecasFamiliaCard({ familia }) {
  const [quadro, barra] = COR[familia.id];
  const maior = Math.max(...familia.grupos.map((g) => g.kg), 1);
  return (
    <div className={`rounded-xl border p-4 ${quadro}`}>
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-sm font-semibold text-white">{familia.nome}</div>
        <div className="text-right">
          <div className="text-2xl font-bold text-white">{fmtTon(familia.kg)}</div>
          <div className="text-xs text-gray-400">{fmtNum(familia.pecas)} peças em clientes</div>
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {familia.grupos.map((g) => (
          <div key={g.id}>
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="text-gray-300 truncate">{g.nome}</span>
              <span className="text-white font-medium whitespace-nowrap">{fmtTon(g.kg)} · {fmtNum(g.pecas)} peças</span>
            </div>
            <div className="h-1.5 bg-gray-800 rounded mt-1 overflow-hidden">
              <div className={`h-full ${barra}`} style={{ width: `${Math.max((g.kg / maior) * 100, 1)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}