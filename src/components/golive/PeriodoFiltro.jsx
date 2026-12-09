const field = "bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white [color-scheme:dark]";
const rotulo = "flex items-center gap-2 text-xs text-gray-400";

// Período da análise: as duas datas são opcionais e valem inclusive. Sem nenhuma, entra a extração inteira.
export default function PeriodoFiltro({ periodo, onPeriodo }) {
  const mudar = (campo) => (e) => onPeriodo({ ...periodo, [campo]: e.target.value });
  return (
    <div className="flex flex-wrap items-center gap-3 bg-gray-900 border border-gray-800 rounded-xl p-3">
      <span className="text-xs text-gray-500 uppercase">Período</span>
      <label className={rotulo}>De <input type="date" value={periodo.de} max={periodo.ate || undefined} onChange={mudar("de")} className={field} /></label>
      <label className={rotulo}>Até <input type="date" value={periodo.ate} min={periodo.de || undefined} onChange={mudar("ate")} className={field} /></label>
      {(periodo.de || periodo.ate) && (
        <button type="button" onClick={() => onPeriodo({ de: "", ate: "" })}
          className="px-3 py-2 rounded-lg text-sm text-gray-300 border border-gray-700 hover:border-purple-500/60 hover:text-white transition-colors">
          Todo o período
        </button>
      )}
      <span className="text-xs text-gray-500">
        Vale a data de inclusão do contrato nos não efetivados e a data de último faturamento do item no faturado. Sem datas, entra a extração inteira.
      </span>
    </div>
  );
}