import { CalendarRange, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { br } from "@/lib/goLive/formato";
import { campo } from "@/lib/goLive/estilo";
import { trocarPonta } from "@/lib/goLive/periodo";

const linha = "flex items-center justify-between gap-3 text-xs text-golive-muted";
const texto = ({ de, ate }) => (de && ate ? `${br(de)} → ${br(ate)}` : de ? `a partir de ${br(de)}` : ate ? `até ${br(ate)}` : "todo o período");

// Com este limite o campo de data aceita o ano com até 4 dígitos.
const ULTIMO_DIA = "9999-12-31";

// Período da análise: as duas datas são opcionais e valem inclusive. Sem nenhuma, entra a extração inteira.
// Uma data não trava a outra: as duas podem ser trocadas em qualquer ordem (ver trocarPonta).
export default function PeriodoFiltro({ periodo, onPeriodo }) {
  const ativo = !!(periodo.de || periodo.ate);
  const mudar = (ponta) => (e) => onPeriodo(trocarPonta(periodo, ponta, e.target.value));
  return (
    <div className="flex items-center gap-1">
      <Popover>
        <PopoverTrigger asChild>
          <button type="button" className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${ativo ? "border-golive-accent bg-golive-accent/15 text-golive-ink" : "border-golive-line bg-golive-surface text-golive-ink hover:bg-golive-raised"}`}>
            <CalendarRange className="w-4 h-4 text-golive-accent" /> Período: {texto(periodo)}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 space-y-3 border-golive-line bg-golive-raised text-golive-ink">
          <label className={linha}>De <input type="date" value={periodo.de} max={ULTIMO_DIA} onChange={mudar("de")} className={campo} /></label>
          <label className={linha}>Até <input type="date" value={periodo.ate} max={ULTIMO_DIA} onChange={mudar("ate")} className={campo} /></label>
          <p className="text-xs text-golive-muted">Vale a data de inclusão do contrato nos não efetivados e a data de emissão da fatura nos efetivados com faturamento, no faturado e nas faturas a auditar. Os ainda não faturados não têm data e não seguem o período. Sem datas, entra tudo.</p>
        </PopoverContent>
      </Popover>
      {ativo && (
        <button type="button" onClick={() => onPeriodo({ de: "", ate: "" })} title="Todo o período" aria-label="Voltar a todo o período" className="rounded-lg p-2 text-golive-muted hover:bg-golive-raised hover:text-golive-ink">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}