import { AlertTriangle, RefreshCw, Upload } from "lucide-react";
import { erroMsg } from "@/lib/goLive/formato";
import { botao, cartao } from "@/lib/goLive/estilo";
import PlanilhasEmUso from "./PlanilhasEmUso";

const osso = "animate-pulse rounded-2xl bg-golive-surface";

// O corpo do painel enquanto não há o que comparar: as planilhas carregando, o erro de carga (com a opção de
// tentar de novo) ou a planilha que falta enviar.
export default function EstadoPainel({ carregando, erro, onTentar, contratos, extracao, emitidas, user }) {
  if (carregando) {
    return (
      <div className="space-y-5 py-7" role="status">
        <p className="text-sm text-golive-muted">Carregando a planilha de contratos do Sisloc, a extração do TOTVS e o relatório de faturas emitidas…</p>
        <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className={`${osso} h-28`} />)}</div>
        <div className={`${osso} h-12`} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className={`${osso} h-36`} />)}</div>
        <div className={`${osso} h-72`} />
      </div>
    );
  }
  if (erro) {
    return (
      <div className={`${cartao} mx-auto mt-10 flex max-w-xl flex-col items-center gap-3 p-8 text-center`}>
        <AlertTriangle className="h-8 w-8 text-golive-problem" />
        <p className="text-sm text-golive-ink">{erroMsg(erro)}</p>
        <button type="button" onClick={onTentar} className={botao}><RefreshCw className="h-4 w-4" /> Tentar de novo</button>
      </div>
    );
  }
  return (
    <div className="mx-auto mt-10 max-w-5xl space-y-5">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-golive-accent/15"><Upload className="h-5 w-5 text-golive-accent" /></span>
        <p className="text-sm text-golive-muted">Para montar a comparação, envie a planilha de contratos do Sisloc, a extração do TOTVS e o relatório de faturas emitidas no TOTVS.</p>
      </div>
      <PlanilhasEmUso contratos={contratos} extracao={extracao} emitidas={emitidas} user={user} lado />
    </div>
  );
}