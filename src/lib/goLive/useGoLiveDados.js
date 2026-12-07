import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { invokeFichasStatus } from "@/components/erp/fichasStatusApi";
import { GO_LIVE } from "./conciliar";
import { parseExtracao } from "./parseExtracao";

export const brl = (v) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);
export const br = (d) => (d ? d.split("-").reverse().join("/") : "—");
export const erroMsg = (e) => e?.response?.data?.error || e?.message || String(e);

// Fichas de locação do Sisloc no mês do go-live: abertas no fim do mês e encerradas dentro dele.
async function carregarFichas(sourceId) {
  const fichas = [];
  for (let after = 0, more = true; more;) {
    const payload = { mode: "periodo", start: GO_LIVE.start, end: GO_LIVE.end, after, limit: 2000 };
    if (sourceId) payload.source_id = sourceId;
    const data = await invokeFichasStatus(payload);
    fichas.push(...data.rows);
    after = data.next_after; more = data.has_more;
  }
  return fichas;
}

// Última extração do TOTVS enviada ao painel.
async function carregarExtracao() {
  const lista = await base44.entities.TotvsExtracao.list("-created_date", 1);
  const registro = (lista.items || lista)[0];
  if (!registro) return null;
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: registro.file_uri });
  const res = await fetch(signed_url);
  if (!res.ok) throw new Error("Não foi possível abrir a última extração enviada.");
  return { registro, ...parseExtracao(await res.arrayBuffer()) };
}

// Confere a planilha antes de guardar: sem a aba de itens dos pedidos ela não serve para o painel.
export async function enviarExtracao(file, user) {
  const lida = parseExtracao(await file.arrayBuffer());
  if (!lida.itens.length) throw new Error("Não encontrei os itens dos pedidos nesta planilha (colunas Nro.Projeto e Vlr. Total).");
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  await base44.entities.TotvsExtracao.create({
    file_uri, file_name: file.name, itens: lida.resumo.itens, pedidos: lida.resumo.pedidos, projetos: lida.resumo.projetos,
    valor_total: lida.resumo.valor, tem_cont_legado: lida.temLegado, enviado_por: user?.full_name || user?.email || "",
  });
}

export default function useGoLiveDados(sourceId) {
  const fichas = useQuery({ queryKey: ["golive-fichas", sourceId || "env"], queryFn: () => carregarFichas(sourceId), staleTime: 10 * 60 * 1000 });
  const extracao = useQuery({ queryKey: ["golive-extracao"], queryFn: carregarExtracao, staleTime: Infinity });
  return { fichas, extracao };
}