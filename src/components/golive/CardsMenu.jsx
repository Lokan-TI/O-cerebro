import { Palette, RotateCcw } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { guardaveis } from "@/lib/goLive/cards";
import CardsMenuLinha from "./CardsMenuLinha";

// Personalização dos cards de um grupo: o título, a cor do número e a posição de cada card. Recebe o que o
// useCards devolve. Só mexe no visual (os valores continuam vindo das planilhas) e só aparece para quem pode mudar.
export default function CardsMenu({ cards, salvar, podeEditar, className }) {
  if (!podeEditar) return null;
  const base = guardaveis(cards);
  const mudar = (id, campos) => salvar(base.map((c) => (c.id === id ? { ...c, ...campos } : c)));
  const mover = (i, passo) => { const n = [...base]; [n[i], n[i + passo]] = [n[i + passo], n[i]]; salvar(n); };

  return (
    <div className={className}>
      <Popover>
        <PopoverTrigger asChild>
          <button type="button" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-golive-muted transition-colors hover:bg-golive-raised hover:text-golive-ink">
            <Palette className="h-4 w-4" /> Personalizar cards
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[26rem] max-w-[90vw] max-h-[70vh] overflow-y-auto border-golive-line bg-golive-raised text-golive-ink">
          <p className="text-xs leading-relaxed text-golive-muted">Título, cor do número e posição de cada card. A posição também muda arrastando o card na tela até o lugar de outro. Vale para todos que abrem o painel. Os valores continuam vindo das planilhas enviadas.</p>
          <div className="mt-2 divide-y divide-golive-line">
            {cards.map((c, i) => (
              <CardsMenuLinha key={c.id} card={c} onMudar={(campos) => mudar(c.id, campos)}
                onSubir={!c.fixo && i > 0 && !cards[i - 1].fixo ? () => mover(i, -1) : null}
                onDescer={!c.fixo && i < cards.length - 1 ? () => mover(i, 1) : null} />
            ))}
          </div>
          <button type="button" onClick={() => salvar([])} className="mt-2 inline-flex items-center gap-1.5 text-xs text-golive-accent hover:underline">
            <RotateCcw className="h-3.5 w-3.5" /> Restaurar o padrão
          </button>
        </PopoverContent>
      </Popover>
    </div>
  );
}