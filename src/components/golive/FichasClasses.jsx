import { fmtNum } from "@/lib/erpFormat";
import { fichasPorClasse } from "@/lib/goLive/conciliar";
import { CLASSES_FICHA } from "@/lib/goLive/regras";
import { brl } from "@/lib/goLive/formato";
import { cartao, rotulo } from "@/lib/goLive/estilo";

// Todas as fichas do Sisloc no mês, por classe da última fatura. A barra compara o valor de cada classe com o
// da maior.
export default function FichasClasses({ linhas }) {
  const t = fichasPorClasse(linhas);
  const maior = Math.max(1, ...CLASSES_FICHA.map((c) => t[c.id].valor));
  return (
    <div className={`${cartao} p-5`}>
      <p className={rotulo}>Fichas de locação do Sisloc no mês</p>
      <div className="mt-4 space-y-3">
        {CLASSES_FICHA.map((c) => (
          <div key={c.id} className="grid items-center gap-x-4 gap-y-1 text-sm md:grid-cols-[16rem_1fr_7rem_15rem]">
            <span className="text-golive-ink">{c.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-golive-line"><span className="block h-full rounded-full bg-golive-accent/70" style={{ width: `${(100 * t[c.id].valor) / maior}%` }} /></span>
            <span className="tabular-nums text-golive-ink md:text-right">{fmtNum(t[c.id].n)} fichas</span>
            <span className="tabular-nums text-golive-muted md:text-right">{brl(t[c.id].valor)} na última fatura</span>
          </div>
        ))}
      </div>
    </div>
  );
}