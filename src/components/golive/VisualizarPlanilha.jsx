import { useCallback, useMemo, useState } from "react";
import { Table2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { fmtNum } from "@/lib/erpFormat";
import { filtrarValores, letra } from "@/lib/goLive/planilhaVisual";
import PlanilhaFiltrosAtivos from "./PlanilhaFiltrosAtivos";
import PlanilhaGrade from "./PlanilhaGrade";

const caixa = "rounded border border-sheet-line bg-sheet-surface px-2 py-1";

// Botão "Visualizar": abre os contratos da lista em uma janela no formato de planilha, com todas as colunas (as
// da lista primeiro, na ordem do usuário) e filtro por valores em cada uma. Os filtros da janela valem enquanto
// a página estiver aberta e não mexem na lista de fora.
export default function VisualizarPlanilha({ linhas, todas, colunas, recorte }) {
  const [filtros, setFiltros] = useState({});
  const [marcada, setMarcada] = useState(null);
  const ordem = useMemo(() => [...colunas, ...todas.filter((c) => !colunas.includes(c))], [colunas, todas]);
  const visiveis = useMemo(() => filtrarValores(linhas, ordem, filtros), [linhas, ordem, filtros]);
  const filtrar = useCallback((id, valores) => setFiltros((f) => {
    const n = { ...f };
    if (valores) n[id] = valores; else delete n[id];
    return n;
  }), []);
  const marcar = useCallback((linha, col) => setMarcada({ linha, col }), []);
  // Célula selecionada: a referência dela (como B7) e o texto inteiro, na barra acima da grade.
  const i = marcada ? visiveis.findIndex((l) => l.key === marcada.linha) : -1;
  const j = marcada ? ordem.findIndex((c) => c.id === marcada.col) : -1;
  const celula = i >= 0 && j >= 0 ? { ref: `${letra(j)}${i + 2}`, texto: ordem[j].texto(visiveis[i]) } : null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white">
          <Table2 className="w-4 h-4" /> Visualizar
        </button>
      </DialogTrigger>
      <DialogContent className="flex flex-col gap-0 p-0 w-[96vw] max-w-[96vw] h-[92vh] overflow-hidden border-sheet-line bg-sheet-surface text-sheet-surface">
        <div className="bg-sheet-accent px-4 py-3 pr-12">
          <DialogTitle className="text-base">Contratos em planilha</DialogTitle>
          <DialogDescription className="text-xs text-sheet-soft mt-1">
            {fmtNum(visiveis.length)} de {fmtNum(linhas.length)} contratos da lista ({recorte}) · {ordem.length} colunas · role para os lados para ver todas
          </DialogDescription>
        </div>
        <div className="flex items-center gap-2 border-b border-sheet-line bg-sheet-header px-3 py-1.5 text-xs text-sheet-ink">
          <span className={`${caixa} w-16 shrink-0 text-center`}>{celula?.ref || "—"}</span>
          <span className="italic text-sheet-muted">fx</span>
          <span className={`${caixa} flex-1 min-w-0 truncate`} title={celula?.texto}>{celula?.texto || "\u00a0"}</span>
        </div>
        <PlanilhaFiltrosAtivos colunas={ordem} filtros={filtros} onFiltro={filtrar} onLimpar={() => setFiltros({})} />
        <PlanilhaGrade linhas={visiveis} base={linhas} colunas={ordem} filtros={filtros} onFiltro={filtrar} marcada={marcada} onMarcar={marcar} />
      </DialogContent>
    </Dialog>
  );
}