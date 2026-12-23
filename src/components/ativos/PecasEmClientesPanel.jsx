import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, RefreshCw, Weight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { FAMILIAS, resumir } from "@/lib/pecasEmClientes";
import QueryInspector from "@/components/erp/QueryInspector";
import PecasClientesKpis from "@/components/ativos/PecasClientesKpis";
import PecasFamiliaCard from "@/components/ativos/PecasFamiliaCard";
import PecasClientesLista from "@/components/ativos/PecasClientesLista";
import PecasNotas from "@/components/ativos/PecasNotas";

// Peças sem patrimônio (andaimes e escoramento) que estão em clientes e as toneladas de cada cliente.
// "enabled" segura a consulta até a do estoque terminar: o Sisloc atende uma consulta por vez.
export default function PecasEmClientesPanel({ sourceId, enabled }) {
  const [familia, setFamilia] = useState("");
  const consulta = useQuery({
    queryKey: ["pecas-em-clientes", sourceId || "matriz"],
    queryFn: async () => (await base44.functions.invoke("listPecasEmClientes", sourceId ? { source_id: sourceId } : {})).data,
    enabled, staleTime: Infinity, retry: false,
  });
  const dados = consulta.data;
  const resumo = useMemo(() => (dados ? resumir(dados, familia) : null), [dados, familia]);
  const erro = consulta.error && (consulta.error.response?.data?.error || consulta.error.message);

  return (
    <div className="border border-gray-800 bg-gray-900/60 rounded-xl p-5 space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Weight className="w-5 h-5 text-violet-400" /> Peças em clientes e toneladas por cliente
          </h2>
          <p className="text-sm text-gray-400 mt-1 max-w-4xl">
            Peças sem patrimônio que estão em clientes: remessas expedidas menos devoluções com entrada no estoque, nos
            contratos abertos do Sisloc. As toneladas são as peças vezes o peso de cada uma no cadastro.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select value={familia} onChange={(e) => setFamilia(e.target.value)} aria-label="Família de peças" className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-2 text-sm text-white">
            {FAMILIAS.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
          </select>
          {dados?.queries && <QueryInspector queries={dados.queries} />}
          <button onClick={() => consulta.refetch()} disabled={!enabled || consulta.isFetching} className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white text-sm rounded-lg px-3 py-2">
            <RefreshCw className={`w-4 h-4 ${consulta.isFetching ? "animate-spin" : ""}`} /> Atualizar
          </button>
        </div>
      </div>

      {erro && (
        <div className="border border-red-700/50 bg-red-950/30 rounded-lg p-3 text-sm text-red-300 flex gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          Não foi possível consultar as peças em clientes agora. Detalhe: {String(erro).slice(0, 200)}
        </div>
      )}
      {!dados && !erro && <div className="text-gray-500 text-center py-10">Levantando as peças em clientes…</div>}

      {resumo && (
        <>
          <PecasClientesKpis total={resumo.total} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {resumo.familias.map((f) => <PecasFamiliaCard key={f.id} familia={f} />)}
          </div>
          <PecasClientesLista clientes={resumo.clientes} totalKg={resumo.total.kg} />
          <PecasNotas resumo={resumo} posicao={dados.posicao} />
        </>
      )}
    </div>
  );
}