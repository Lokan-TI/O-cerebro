import { useState } from "react";
import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import { CalendarRange, Loader2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fmtCur, fmtNum } from "@/lib/erpFormat";
import { exportFichasPeriodo } from "@/components/erp/fichasPeriodoExport";

const iso = (d) => format(d, "yyyy-MM-dd");
const field = "mt-1 w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-white text-xs";

// Relatório das fichas de locação abertas e encerradas num período, com o valor faturado por ficha.
// Abre no mês passado: é o mês que se fecha para a análise de faturamento.
export default function FichasPeriodoButton({ sourceId, selectedEmpresa }) {
  const [start, setStart] = useState(() => iso(startOfMonth(subMonths(new Date(), 1))));
  const [end, setEnd] = useState(() => iso(endOfMonth(subMonths(new Date(), 1))));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const run = async () => {
    setBusy(true);
    setMsg("Consultando fichas no ERP…");
    try {
      const r = await exportFichasPeriodo(sourceId, selectedEmpresa, start, end, (n) => setMsg(`${fmtNum(n)} fichas carregadas…`));
      setMsg(r.fichas ? `${fmtNum(r.abertas)} abertas e ${fmtNum(r.encerradas)} encerradas · ${fmtCur(r.valor)} em ${fmtNum(r.faturas)} faturas do período.` : "Nenhuma ficha de locação no período.");
    } catch (e) {
      setMsg(`Erro: ${e?.response?.data?.error || e.message}`);
    }
    setBusy(false);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-700 hover:bg-sky-600 rounded-lg text-white text-xs font-medium">
          <CalendarRange className="w-3.5 h-3.5" /> Abertas e encerradas no período
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 bg-gray-900 border-gray-700 text-white space-y-3">
        <div>
          <p className="text-sm font-semibold">Fichas abertas e encerradas no período</p>
          <p className="text-xs text-gray-400">Uma linha por ficha de locação: as que seguiam abertas no fim do período e as encerradas dentro dele, com o valor das faturas geradas no período.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-gray-400">De
            <input type="date" value={start} max={end} disabled={busy} onChange={(e) => setStart(e.target.value)} className={field} />
          </label>
          <label className="block text-xs text-gray-400">Até
            <input type="date" value={end} min={start} disabled={busy} onChange={(e) => setEnd(e.target.value)} className={field} />
          </label>
        </div>
        <button onClick={run} disabled={busy || !start || !end || start > end} className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-sky-700 hover:bg-sky-600 rounded-lg text-xs font-medium disabled:opacity-50">
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CalendarRange className="w-3.5 h-3.5" />} {busy ? "Gerando…" : "Baixar planilha"}
        </button>
        {msg && <p className={`text-xs ${msg.startsWith("Erro") ? "text-red-400" : "text-gray-400"}`}>{msg}</p>}
      </PopoverContent>
    </Popover>
  );
}