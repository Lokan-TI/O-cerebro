import { useMemo } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { corStatus } from "@/lib/patrimonioLocal";

const card = (ativo) =>
  `rounded-xl border px-3.5 py-2.5 text-left transition-colors ${ativo ? "border-violet-500 bg-violet-500/10" : "border-gray-800 bg-gray-900 hover:border-gray-700"}`;

// Quantos patrimônios há em cada situação. Clicar em uma mostra só os dela; clicar de novo volta a todos.
// A situação escolhida continua à vista mesmo quando a busca não deixa nenhum patrimônio nela.
export default function PatrimoniosStatusCards({ patrimonios, status, onStatus }) {
  const contagem = useMemo(() => {
    const m = new Map(status ? [[status, 0]] : []);
    for (const a of patrimonios) m.set(a.status, (m.get(a.status) || 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [patrimonios, status]);

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => onStatus("")} className={card(!status)}>
        <div className="text-[11px] uppercase tracking-wide text-gray-400">Todos</div>
        <div className="text-lg font-semibold text-white">{fmtNum(patrimonios.length)}</div>
      </button>
      {contagem.map(([nome, qtd]) => (
        <button key={nome} type="button" onClick={() => onStatus(status === nome ? "" : nome)} className={card(status === nome)}>
          <div className={`text-[11px] uppercase tracking-wide ${corStatus(nome)}`}>{nome}</div>
          <div className="text-lg font-semibold text-white">{fmtNum(qtd)}</div>
        </button>
      ))}
    </div>
  );
}