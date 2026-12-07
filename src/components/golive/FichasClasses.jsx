import { fmtNum } from "@/lib/erpFormat";
import { fichasPorClasse } from "@/lib/goLive/conciliar";
import { CLASSES_FICHA } from "@/lib/goLive/regras";
import { brl } from "@/lib/goLive/formato";

// Todas as fichas do Sisloc no mês, por classe: só "Vinha faturando" entra no valor comparado com o TOTVS.
export default function FichasClasses({ linhas }) {
  const t = fichasPorClasse(linhas);
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <p className="text-xs text-gray-500 uppercase mb-3">Fichas de locação do Sisloc no mês</p>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {CLASSES_FICHA.map((c) => (
          <div key={c.id}>
            <p className="text-xs text-gray-400">{c.label}</p>
            <p className={`text-sm font-semibold ${c.id === "a_faturar" ? "text-white" : "text-gray-300"}`}>{fmtNum(t[c.id].n)} fichas</p>
            <p className="text-xs text-gray-600">{brl(t[c.id].valor)} na última fatura</p>
          </div>
        ))}
      </div>
    </div>
  );
}