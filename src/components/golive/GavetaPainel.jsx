import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ComoFunciona from "./ComoFunciona";
import PlanilhasEmUso from "./PlanilhasEmUso";
import Segmento from "./Segmento";

const ABAS = [{ id: "como", label: "Como funciona" }, { id: "fontes", label: "Fontes de dados" }];

// Gaveta lateral do painel: a explicação de como ele funciona e as planilhas em uso, com o envio de novas.
export default function GavetaPainel({ aberta, aba, onAba, onFechar, contratos, extracao, emitidas, user }) {
  return (
    <Sheet open={aberta} onOpenChange={(a) => { if (!a) onFechar(); }}>
      <SheetContent side="right" className="w-full overflow-y-auto border-golive-line bg-golive-bg text-golive-ink sm:max-w-[480px]">
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-golive-ink">Go-live TOTVS</SheetTitle>
          <SheetDescription className="text-golive-muted">Como o painel funciona e as planilhas que alimentam os números.</SheetDescription>
        </SheetHeader>
        <div className="my-5"><Segmento opcoes={ABAS} valor={aba} onValor={onAba} /></div>
        {aba === "fontes" ? <PlanilhasEmUso contratos={contratos} extracao={extracao} emitidas={emitidas} user={user} /> : <ComoFunciona />}
      </SheetContent>
    </Sheet>
  );
}