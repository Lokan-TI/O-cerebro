import { Fragment } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { fmtKg } from "@/lib/pecasEmClientes";

const cab = "text-[11px] uppercase tracking-wide text-gray-500";

// As peças que o cliente tem, da que soma mais peso à que soma menos. A peça sem peso no cadastro conta só na
// quantidade. "Em devolução" é o que já tem devolução registrada e ainda não deu entrada no estoque.
export default function PecasClienteItens({ itens }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] gap-x-6 gap-y-1.5 rounded-lg border border-gray-800 bg-gray-950/60 px-4 py-3 text-xs">
      <span className={cab}>Peça</span>
      <span className={`${cab} text-right`}>Peças</span>
      <span className={`${cab} text-right`}>Em devolução</span>
      <span className={`${cab} text-right`}>Peso da peça</span>
      <span className={`${cab} text-right`}>Peso total</span>
      {itens.map(({ item, pecas, kg, pendente }) => (
        <Fragment key={item.id}>
          <span className="truncate text-gray-200" title={item.nome}>
            {item.codigo && <span className="mr-2 text-gray-500">{item.codigo}</span>}
            {item.nome}
            <span className="text-gray-500"> · {item.grupo}</span>
          </span>
          <span className="text-right text-white">{fmtNum(pecas)}</span>
          <span className="text-right text-amber-300">{pendente ? fmtNum(pendente) : ""}</span>
          <span className="text-right text-gray-400">{item.peso > 0 ? fmtKg(item.peso) : "sem peso"}</span>
          <span className="text-right font-medium text-white">{item.peso > 0 ? fmtKg(kg) : "—"}</span>
        </Fragment>
      ))}
    </div>
  );
}