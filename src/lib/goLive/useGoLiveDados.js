import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { invokeFichasStatus } from "@/components/erp/fichasStatusApi";
import { GO_LIVE } from "./regras";
import { parseExtracao } from "./parseExtracao";

// Fichas de locação do Sisloc no mês do go-live: abertas no fim do mês e encerradas dentro dele. Vêm sempre da
// base Matriz (a conexão padrão do servidor), onde estão os contratos migrados para o TOTVS. A base escolhida no
// menu não vale aqui: com ela, cada pessoa via um painel diferente.
async function carregarFichas() {
  const fichas = [];
  for (let after = 0, more = true; more;) {
    const data = await invokeFichasStatus({ mode: "periodo", start: GO_LIVE.start, end: GO_LIVE.end, after, limit: 2000 });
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

// Confere a planilha antes de guardar: sem os projetos e o Cont.Legado ela não serve para o painel.
export async function enviarExtracao(file, user) {
  const lida = parseExtracao(await file.arrayBuffer());
  if (!lida.projetos.length) throw new Error("Não encontrei os contratos nesta planilha (colunas Filial, Nro.Projeto e Val. Projeto).");
  if (!lida.temLegado) throw new Error("Esta planilha não traz a coluna Cont.Legado, que liga cada projeto à ficha do Sisloc.");
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  await base44.entities.TotvsExtracao.create({
    file_uri, file_name: file.name, itens: lida.resumo.itens, projetos: lida.resumo.projetos,
    valor_total: lida.resumo.valor, tem_cont_legado: lida.temLegado, enviado_por: user?.full_name || user?.email || "",
  });
}

// A consulta das fichas já repete sozinha quando o Sisloc demora; não repete de novo aqui.
export default function useGoLiveDados(enabled) {
  const fichas = useQuery({ queryKey: ["golive-fichas"], queryFn: carregarFichas, staleTime: 10 * 60 * 1000, retry: false, enabled });
  const extracao = useQuery({ queryKey: ["golive-extracao"], queryFn: carregarExtracao, staleTime: Infinity, enabled });
  return { fichas, extracao };
}