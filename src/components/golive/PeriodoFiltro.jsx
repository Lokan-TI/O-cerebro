import { useRef, useState } from "react";
import { CalendarRange, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { br } from "@/lib/goLive/formato";
import { campo } from "@/lib/goLive/estilo";
import { emOrdem } from "@/lib/goLive/periodo";

const linha = "flex items-center justify-between gap-3 text-xs text-golive-muted";
const texto = ({ de, ate }) => (de && ate ? `${br(de)} → ${br(ate)}` : de ? `a partir de ${br(de)}` : ate ? `até ${br(ate)}` : "todo o período");

// Com este limite o campo de data aceita o ano com até 4 dígitos.
const ULTIMO_DIA = "9999-12-31";

// Período da análise: as duas datas são opcionais e valem inclusive. Sem nenhuma, entra a extração inteira.
// Enquanto as datas são escolhidas ou digitadas os dois campos ficam por conta do navegador e nada muda no painel:
// elas são lidas juntas e postas em ordem (ver emOrdem) em "Aplicar período" ou quando a janela fecha.
// "alcance" traz a primeira e a última emissão de fatura do relatório em uso.
export default function PeriodoFiltro({ periodo, onPeriodo, alcance }) {
  const [aberta, setAberta] = useState(false);
  const form = useRef(null);
  const ativo = !!(periodo.de || periodo.ate);
  const definir = (novo) => { if (novo.de !== periodo.de || novo.ate !== periodo.ate) onPeriodo(novo); };
  const abrir = (abre) => {
    if (!abre && form.current) { const f = new FormData(form.current); definir(emOrdem({ de: f.get("de"), ate: f.get("ate") })); }
    setAberta(abre);
  };
  return (
    <div className="flex items-center gap-1">
      <Popover open={aberta} onOpenChange={abrir}>
        <PopoverTrigger asChild>
          <button type="button" className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${ativo ? "border-golive-accent bg-golive-accent/15 text-golive-ink" : "border-golive-line bg-golive-surface text-golive-ink hover:bg-golive-raised"}`}>
            <CalendarRange className="w-4 h-4 text-golive-accent" /> Período: {texto(periodo)}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 border-golive-line bg-golive-raised text-golive-ink">
          <form ref={form} key={`${periodo.de}|${periodo.ate}`} className="space-y-3" onSubmit={(e) => { e.preventDefault(); abrir(false); }}>
            <label className={linha}>De <input type="date" name="de" defaultValue={periodo.de} max={ULTIMO_DIA} className={campo} /></label>
            <label className={linha}>Até <input type="date" name="ate" defaultValue={periodo.ate} max={ULTIMO_DIA} className={campo} /></label>
            <button type="submit" className="w-full rounded-lg bg-golive-accent px-3 py-2 text-sm font-medium text-golive-bg transition-opacity hover:opacity-90">Aplicar período</button>
            {alcance.de && <p className="text-xs text-golive-ink">As faturas emitidas vão de {br(alcance.de)} a {br(alcance.ate)}.</p>}
            <p className="text-xs text-golive-muted">Vale a data de inclusão do contrato nos não efetivados e a data de emissão da fatura nos efetivados com faturamento, no faturado e nas faturas a auditar. Os ainda não faturados não têm data e não seguem o período. Sem datas, entra tudo. As duas datas valem em qualquer ordem: o período vai da mais antiga à mais recente.</p>
          </form>
        </PopoverContent>
      </Popover>
      {ativo && (
        <button type="button" onClick={() => definir({ de: "", ate: "" })} title="Todo o período" aria-label="Voltar a todo o período" className="rounded-lg p-2 text-golive-muted hover:bg-golive-raised hover:text-golive-ink">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}