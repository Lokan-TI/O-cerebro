import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { erroMsg } from "@/lib/goLive/formato";
import { botao, cartao } from "@/lib/goLive/estilo";

const osso = "animate-pulse rounded-2xl bg-golive-surface";

// Leitura dos e-mails dos contratos no banco do Sisloc, enquanto ela não termina: o aviso de carregamento ou, se
// o servidor não responder, o erro com a opção de tentar de novo. As outras conferências não dependem dela.
export default function EmailsCarga({ emails }) {
  if (emails.isFetching || !emails.error) {
    return (
      <div className="space-y-4" role="status">
        <p className="flex items-center gap-2 text-sm text-golive-muted"><Loader2 className="h-4 w-4 animate-spin" /> Lendo os e-mails dos contratos no banco do Sisloc…</p>
        <div className={`${osso} h-28`} />
        <div className={`${osso} h-64`} />
      </div>
    );
  }
  return (
    <div className={`${cartao} mx-auto flex max-w-xl flex-col items-center gap-3 p-8 text-center`}>
      <AlertTriangle className="h-8 w-8 text-golive-problem" />
      <p className="text-sm text-golive-ink">Não foi possível ler os e-mails dos contratos no banco do Sisloc: {erroMsg(emails.error)}</p>
      <button type="button" onClick={() => emails.refetch()} className={botao}><RefreshCw className="h-4 w-4" /> Tentar de novo</button>
    </div>
  );
}