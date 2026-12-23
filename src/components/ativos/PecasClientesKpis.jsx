import { Boxes, Scale, Truck, Users, Weight } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { fmtTon } from "@/lib/pecasEmClientes";

// Indicadores das peças sem patrimônio em clientes ("total" vem de resumir()): as toneladas e as peças que estão
// fora, quantos clientes as têm, as toneladas por cliente (média e mediana) e o que está em devolução, que ainda
// conta como em cliente.
export default function PecasClientesKpis({ total }) {
  const cards = [
    [Weight, "Toneladas em clientes", fmtTon(total.kg), `${fmtNum(total.contratos)} contratos abertos`, "text-emerald-300"],
    [Boxes, "Peças em clientes", fmtNum(total.pecas), `${fmtNum(total.itens)} itens sem patrimônio`, "text-white"],
    [Users, "Clientes com peças", fmtNum(total.clientes), "com saldo em contrato aberto", "text-white"],
    [Scale, "Toneladas por cliente", fmtTon(total.media, 2), `média · metade tem até ${fmtTon(total.mediana, 2)}`, "text-violet-300"],
    [Truck, "Em devolução", fmtTon(total.pendenteKg), `${fmtNum(total.pendente)} peças sem entrada no estoque`, "text-amber-300"],
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
      {cards.map(([Icone, titulo, valor, nota, cor]) => (
        <div key={titulo} className="border border-gray-800 bg-gray-950/50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
            <Icone className="w-4 h-4" /> {titulo}
          </div>
          <div className={`text-2xl font-bold mt-2 whitespace-nowrap ${cor}`}>{valor}</div>
          <div className="text-xs text-gray-500 mt-1">{nota}</div>
        </div>
      ))}
    </div>
  );
}