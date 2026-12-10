import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { campo } from "@/lib/goLive/estilo";

// Abas principais do painel, fixas abaixo da barra de comando, com a busca da aba aberta. Só uma aba aparece
// por vez; a barra da aba ativa desliza de uma para a outra.
export default function AbasPainel({ abas, valor, onValor, busca, onBusca }) {
  return (
    <div className="z-20 -mx-4 flex flex-wrap items-center gap-x-6 border-b border-golive-line bg-golive-bg/95 px-4 backdrop-blur sm:-mx-10 sm:px-10 xl:sticky xl:top-16">
      <div role="tablist" className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {abas.map((a) => (
          <button key={a.id} type="button" role="tab" aria-selected={valor === a.id} onClick={() => onValor(a.id)}
            className={`relative whitespace-nowrap px-3 py-3.5 text-[15px] font-medium transition-colors ${valor === a.id ? "text-golive-ink" : "text-golive-muted hover:text-golive-ink"}`}>
            {a.label}
            {valor === a.id && <motion.span layoutId="golive-aba" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-golive-accent" />}
          </button>
        ))}
      </div>
      <div className="relative my-2 w-full sm:w-80">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-golive-faint" />
        <input value={busca} onChange={(e) => onBusca(e.target.value)} placeholder="Cliente, código, ficha ou projeto" aria-label="Buscar na aba aberta" className={`${campo} w-full pl-9`} />
      </div>
    </div>
  );
}