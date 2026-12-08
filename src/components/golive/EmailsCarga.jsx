import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { erroMsg } from "@/lib/goLive/formato";

// Leitura dos e-mails dos contratos no banco do Sisloc, enquanto ela não termina: o aviso de carregamento ou, se
// o servidor não responder, o erro com a opção de tentar de novo. As outras conferências não dependem dela.
export default function EmailsCarga({ emails }) {
  if (emails.isFetching || !emails.error) {
    return <div className="text-gray-500 text-center py-12 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Lendo os e-mails dos contratos no banco do Sisloc…</div>;
  }
  return (
    <div className="border border-red-700/50 bg-red-950/30 rounded-xl p-4 text-sm text-red-300 flex flex-wrap items-center gap-3">
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span className="flex-1 min-w-[240px]">Não foi possível ler os e-mails dos contratos no banco do Sisloc: {erroMsg(emails.error)}</span>
      <button onClick={() => emails.refetch()} className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-medium px-3 py-1.5 rounded-lg">
        <RefreshCw className="w-4 h-4" /> Tentar de novo
      </button>
    </div>
  );
}