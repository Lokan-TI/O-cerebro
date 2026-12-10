import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload } from "lucide-react";
import { erroMsg } from "@/lib/goLive/formato";

// Uma planilha em uso no painel e o envio de uma nova (só administradores enviam).
export default function PlanilhaUpload({ titulo, registro, resumo, queryKey, enviar, podeEnviar }) {
  const input = useRef(null);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState(null);

  const escolher = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true); setErro(null);
    try {
      await enviar(file);
      await queryClient.invalidateQueries({ queryKey });
    } catch (err) {
      setErro(erroMsg(err));
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-golive-line bg-golive-surface p-5">
      <div className="min-w-0">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-golive-faint">{titulo}</p>
        {registro ? (
          <>
            <p className="break-all text-sm font-semibold text-golive-ink">{registro.file_name || "Planilha"}</p>
            <p className="mt-1 text-xs text-golive-muted">Enviada em {new Date(registro.created_date).toLocaleString("pt-BR")}{registro.enviado_por ? ` por ${registro.enviado_por}` : ""}</p>
            <p className="mt-1 text-xs text-golive-muted">{resumo}</p>
          </>
        ) : (
          <p className="text-sm text-golive-muted">Nenhuma planilha enviada ainda.</p>
        )}
        {erro && <p className="mt-2 w-fit rounded-md bg-golive-problem/15 px-2 py-1 text-xs text-golive-problem">{erro}</p>}
      </div>
      {podeEnviar && (
        <>
          <input ref={input} type="file" accept=".xlsx,.xls" className="hidden" onChange={escolher} />
          <button onClick={() => input.current?.click()} disabled={busy}
            className={`flex w-fit items-center gap-2 rounded-lg border border-golive-accent px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${registro ? "text-golive-ink hover:bg-golive-accent/15" : "bg-golive-accent text-golive-ink hover:bg-golive-accent/90"}`}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {busy ? "Enviando…" : registro ? "Enviar nova planilha" : "Enviar planilha"}
          </button>
        </>
      )}
    </div>
  );
}