import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { brl, erroMsg } from "@/lib/goLive/formato";
import { enviarExtracao } from "@/lib/goLive/useGoLiveDados";

// Última extração do TOTVS em uso no painel e o envio de uma nova (só administradores enviam).
export default function ExtracaoUpload({ extracao, user, podeEnviar }) {
  const input = useRef(null);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState(null);
  const reg = extracao?.registro;

  const enviar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true); setErro(null);
    try {
      await enviarExtracao(file, user);
      await queryClient.invalidateQueries({ queryKey: ["golive-extracao"] });
    } catch (err) {
      setErro(erroMsg(err));
    }
    setBusy(false);
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[260px]">
        <p className="text-xs text-gray-500 uppercase mb-1">Extração do TOTVS em uso</p>
        {reg ? (
          <>
            <p className="text-sm text-white font-medium break-all">{reg.file_name || "Planilha de contratos"}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Enviada em {new Date(reg.created_date).toLocaleString("pt-BR")}{reg.enviado_por ? ` por ${reg.enviado_por}` : ""} · {fmtNum(extracao.resumo.projetos)} projetos · {fmtNum(extracao.resumo.comLegado)} com Cont.Legado · {fmtNum(extracao.resumo.itens)} itens · {brl(extracao.resumo.valor)}
            </p>
          </>
        ) : (
          <p className="text-sm text-gray-400">Nenhuma planilha enviada ainda.</p>
        )}
        {erro && <p className="text-xs text-red-400 mt-1">{erro}</p>}
      </div>
      {podeEnviar && (
        <>
          <input ref={input} type="file" accept=".xlsx,.xls" className="hidden" onChange={enviar} />
          <button onClick={() => input.current?.click()} disabled={busy} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {busy ? "Enviando…" : reg ? "Enviar nova extração" : "Enviar extração"}
          </button>
        </>
      )}
    </div>
  );
}