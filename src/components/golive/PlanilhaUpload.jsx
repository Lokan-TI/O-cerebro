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
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[260px]">
        <p className="text-xs text-gray-500 uppercase mb-1">{titulo}</p>
        {registro ? (
          <>
            <p className="text-sm text-white font-medium break-all">{registro.file_name || "Planilha"}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Enviada em {new Date(registro.created_date).toLocaleString("pt-BR")}{registro.enviado_por ? ` por ${registro.enviado_por}` : ""} · {resumo}
            </p>
          </>
        ) : (
          <p className="text-sm text-gray-400">Nenhuma planilha enviada ainda.</p>
        )}
        {erro && <p className="text-xs text-red-400 mt-1">{erro}</p>}
      </div>
      {podeEnviar && (
        <>
          <input ref={input} type="file" accept=".xlsx,.xls" className="hidden" onChange={escolher} />
          <button onClick={() => input.current?.click()} disabled={busy} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {busy ? "Enviando…" : registro ? "Enviar nova planilha" : "Enviar planilha"}
          </button>
        </>
      )}
    </div>
  );
}