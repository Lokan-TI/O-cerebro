import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { parseContratos } from "./parseContratos";
import { parseExtracao } from "./parseExtracao";

// Última planilha enviada ao painel: o registro e o conteúdo do arquivo.
async function ultimaPlanilha(entidade) {
  const lista = await base44.entities[entidade].list("-created_date", 1);
  const registro = (lista.items || lista)[0];
  if (!registro) return null;
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: registro.file_uri });
  const res = await fetch(signed_url);
  if (!res.ok) throw new Error("Não foi possível abrir a última planilha enviada.");
  return { registro, arquivo: await res.arrayBuffer() };
}

// Contratos do Sisloc: vêm da planilha de contratos legados enviada ao painel. O painel não consulta o banco
// do Sisloc.
async function carregarContratos() {
  const p = await ultimaPlanilha("SislocContratosPlanilha");
  return p && { registro: p.registro, ...parseContratos(p.arquivo) };
}

// Última extração do TOTVS enviada ao painel.
async function carregarExtracao() {
  const p = await ultimaPlanilha("TotvsExtracao");
  return p && { registro: p.registro, ...parseExtracao(p.arquivo) };
}

// Confere a planilha de contratos do Sisloc antes de guardar: as fichas, a filial de cada uma e as faturas do
// mês, que dão o valor de referência de quem foi faturado nele.
export async function enviarContratos(file, user) {
  const lida = parseContratos(await file.arrayBuffer());
  if (!lida.fichas.length) throw new Error("Não encontrei os contratos nesta planilha. A aba de fichas precisa das colunas Filial, Cont.Legado (ou Nº ficha), ID ficha, Situação no período, Faturas geradas no período e as da última fatura antes do período.");
  const semFilial = lida.fichas.find((f) => !f.cd_empresa);
  if (semFilial) throw new Error(`Não reconheci a filial "${semFilial.nm_empresa}" desta planilha.`);
  if (lida.fichas.some((f) => f.faturas.length !== f.faturas_geradas)) throw new Error("A aba Faturas do período não confere com a coluna Faturas geradas no período. Envie a planilha com as duas abas.");
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  await base44.entities.SislocContratosPlanilha.create({
    file_uri, file_name: file.name, fichas: lida.resumo.fichas, faturas: lida.resumo.faturas, enviado_por: user?.full_name || user?.email || "",
  });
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

export default function useGoLiveDados(enabled) {
  const contratos = useQuery({ queryKey: ["golive-contratos"], queryFn: carregarContratos, staleTime: Infinity, enabled });
  const extracao = useQuery({ queryKey: ["golive-extracao"], queryFn: carregarExtracao, staleTime: Infinity, enabled });
  return { contratos, extracao };
}