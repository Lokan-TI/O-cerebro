import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { CORES } from "@/lib/goLive/cards";
import { campo } from "@/lib/goLive/estilo";

const seta = "rounded p-1 text-golive-muted hover:bg-golive-surface hover:text-golive-ink disabled:opacity-30 disabled:hover:bg-transparent";

// Um card na personalização: o título (em branco volta ao original), as setas de posição e a cor do número.
// O título é guardado ao sair do campo ou no Enter. O card fixo não tem para onde ir: fica sem as setas.
export default function CardsMenuLinha({ card, onMudar, onSubir, onDescer }) {
  const proprio = card.label === card.padrao ? "" : card.label;
  const [titulo, setTitulo] = useState(proprio);
  useEffect(() => { setTitulo(proprio); }, [proprio]);
  const guardar = () => { if (titulo.trim() !== proprio) onMudar({ titulo: titulo.trim() }); };

  return (
    <div className="space-y-2 py-3">
      <div className="flex items-center gap-1">
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} onBlur={guardar} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
          placeholder={card.padrao} maxLength={60} aria-label={`Título do card ${card.padrao}`} className={`min-w-0 flex-1 !py-1.5 ${campo}`} />
        <button type="button" className={seta} disabled={!onSubir} onClick={onSubir} aria-label={`Subir ${card.label}`}><ArrowUp className="h-3.5 w-3.5" /></button>
        <button type="button" className={seta} disabled={!onDescer} onClick={onDescer} aria-label={`Descer ${card.label}`}><ArrowDown className="h-3.5 w-3.5" /></button>
      </div>
      <div className="flex items-center gap-2.5">
        <button type="button" onClick={() => onMudar({ cor: "" })} aria-pressed={!card.corId}
          className={`rounded-md px-2 py-0.5 text-xs ${card.corId ? "text-golive-muted hover:text-golive-ink" : "bg-golive-surface text-golive-ink"}`}>Cor original</button>
        {Object.entries(CORES).map(([id, c]) => (
          <button key={id} type="button" onClick={() => onMudar({ cor: id })} aria-pressed={card.corId === id} aria-label={c.label} title={c.label}
            className={`h-4 w-4 rounded-full ${c.fundo} ${card.corId === id ? "ring-2 ring-golive-ink ring-offset-2 ring-offset-golive-raised" : ""}`} />
        ))}
      </div>
    </div>
  );
}