import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Nota explicativa de uma aba: fica guardada atrás do botão "Como ler" e abre só quando o usuário pede.
export default function NotaInfo({ children }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-golive-muted transition-colors hover:bg-golive-raised hover:text-golive-ink">
          <Info className="w-4 h-4" /> Como ler
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[32rem] max-w-[90vw] max-h-[70vh] overflow-y-auto border-golive-line bg-golive-raised text-sm leading-relaxed text-golive-muted">
        {children}
      </PopoverContent>
    </Popover>
  );
}