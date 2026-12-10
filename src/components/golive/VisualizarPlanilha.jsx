import { useCallback, useState } from "react";
import { Table2 } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import PlanilhaJanela from "./PlanilhaJanela";

// Botão "Visualizar": abre os contratos da lista em uma janela no formato de planilha, nas colunas da lista e
// com filtro por valores em cada uma. Os filtros da janela não mexem na lista de fora e ficam guardados enquanto
// esta aba do painel estiver aberta. Recebe os contratos e as colunas da lista (ver PlanilhaJanela).
export default function VisualizarPlanilha(props) {
  const [filtros, setFiltros] = useState({});
  const filtrar = useCallback((id, valores) => setFiltros((f) => {
    const n = { ...f };
    if (valores) n[id] = valores; else delete n[id];
    return n;
  }), []);
  const limpar = useCallback(() => setFiltros({}), []);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-golive-accent/40 bg-golive-accent/15 px-3 py-2 text-sm text-golive-ink transition-colors hover:bg-golive-accent/25">
          <Table2 className="w-4 h-4" /> Visualizar
        </button>
      </DialogTrigger>
      <DialogContent className="flex flex-col gap-0 p-0 w-[96vw] max-w-[96vw] h-[92vh] overflow-hidden border-sheet-line bg-sheet-surface text-sheet-surface">
        <PlanilhaJanela {...props} filtros={filtros} onFiltro={filtrar} onLimpar={limpar} />
      </DialogContent>
    </Dialog>
  );
}