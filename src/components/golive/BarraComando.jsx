import { ArrowLeftRight, Database, Info } from "lucide-react";
import { botao } from "@/lib/goLive/estilo";
import FilialSeletor from "./FilialSeletor";

const PONTO = { ok: "bg-golive-ok", aviso: "bg-golive-warn", erro: "bg-golive-problem", falta: "bg-golive-warn", carregando: "bg-golive-faint" };
const DICA = {
  ok: "As duas planilhas estão carregadas", aviso: "A extração do TOTVS não traz a coluna Cont.Legado", erro: "Erro ao carregar as planilhas",
  falta: "Falta enviar planilha", carregando: "Carregando as planilhas",
};

// Barra de comando do painel, fixa no topo: o título, a explicação do painel, o filtro de filial e as planilhas
// em uso. Reserva o canto direito para o botão do menu do app.
export default function BarraComando({ filiais, filial, onFilial, estado, onAbrir }) {
  return (
    <header className="z-30 flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 border-b border-golive-line bg-golive-bg px-4 py-2 pr-[72px] sm:px-10 sm:pr-[72px] xl:sticky xl:top-0">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-golive-accent/15"><ArrowLeftRight className="h-4 w-4 text-golive-accent" /></span>
      <h1 className="font-display text-xl font-semibold text-golive-ink sm:text-2xl">Go-live TOTVS — Sisloc × TOTVS</h1>
      <button type="button" onClick={() => onAbrir("como")} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-golive-muted transition-colors hover:bg-golive-raised hover:text-golive-ink">
        <Info className="h-4 w-4" /> Como funciona
      </button>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <FilialSeletor filiais={filiais} filial={filial} onFilial={onFilial} />
        <button type="button" onClick={() => onAbrir("fontes")} title={DICA[estado]} className={botao}>
          <Database className="h-4 w-4 text-golive-accent" /> Fontes de dados <span className={`h-2 w-2 rounded-full ${PONTO[estado]}`} />
        </button>
      </div>
    </header>
  );
}