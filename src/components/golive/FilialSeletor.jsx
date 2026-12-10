import { useState } from "react";
import { Building2, Check, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fmtNum } from "@/lib/erpFormat";
import { botao } from "@/lib/goLive/estilo";

const celula = (ativa) => `rounded-xl border p-3 text-left transition-colors ${ativa ? "border-golive-accent bg-golive-surface" : "border-golive-line hover:bg-golive-surface"}`;

// Filtro de filial do painel: todas ou uma. Cada filial mostra as fichas do Sisloc e os projetos do TOTVS
// (importados e feitos direto). A escolha vale para todos os números da tela.
export default function FilialSeletor({ filiais, filial, onFilial }) {
  const [aberto, setAberto] = useState(false);
  const atual = filiais.find((f) => f.filial === filial);
  const escolher = (cod) => { onFilial(cod); setAberto(false); };
  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger asChild>
        <button type="button" disabled={!filiais.length} className={botao}>
          <Building2 className="w-4 h-4 text-golive-accent" /> {atual ? `${atual.filial} · ${atual.sisloc || "—"}` : "Todas as filiais"} <ChevronDown className="w-4 h-4 text-golive-faint" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[36rem] max-w-[92vw] border-golive-line bg-golive-raised p-3 text-golive-ink">
        <button type="button" onClick={() => escolher(null)} className={`flex w-full items-center justify-between text-sm font-medium ${celula(!filial)}`}>
          Todas as filiais {!filial && <Check className="w-4 h-4 text-golive-accent" />}
        </button>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {filiais.map((f) => (
            <button key={f.filial} type="button" onClick={() => escolher(f.filial)} className={celula(filial === f.filial)}>
              <span className="flex items-center justify-between font-display text-base font-semibold">{f.filial} {filial === f.filial && <Check className="w-4 h-4 text-golive-accent" />}</span>
              <span className="block truncate text-xs text-golive-muted">{f.sisloc || "—"}</span>
              <span className="mt-2 block text-xs text-golive-ink">{fmtNum(f.fichas)} fichas no Sisloc</span>
              <span className="block text-xs text-golive-muted">{fmtNum(f.importados)} projetos com Cont.Legado</span>
              <span className="block text-xs text-golive-direct">{fmtNum(f.novos)} feitos direto no TOTVS</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}