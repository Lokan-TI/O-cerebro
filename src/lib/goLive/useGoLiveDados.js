import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { invokeFichasStatus } from "@/components/erp/fichasStatusApi";
import { parseContratos } from "./parseContratos";
import { parseEmitidas } from "./parseEmitidas";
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

// Contratos do Sisloc: vêm da planilha de contratos legados enviada ao painel. Do banco do Sisloc o painel lê
// só os e-mails desses contratos (carregarEmails).
async function carregarContratos() {
  const p = await ultimaPlanilha("SislocContratosPlanilha");
  return p && { registro: p.registro, ...parseContratos(p.arquivo) };
}

// Última extração do TOTVS enviada ao painel.
async function carregarExtracao() {
  const p = await ultimaPlanilha("TotvsExtracao");
  return p && { registro: p.registro, ...parseExtracao(p.arquivo) };
}

// Último relatório de faturas emitidas no TOTVS enviado ao painel: a fonte do faturado.
async function carregarEmitidas() {
  const p = await ultimaPlanilha("TotvsFaturasEmitidas");
  return p && { registro: p.registro, ...parseEmitidas(p.arquivo) };
}

// Confere o relatório de faturas emitidas antes de guardar: sem a filial, o projeto e a fatura de cada linha ele
// não se liga aos projetos da extração.
export async function enviarEmitidas(file, user) {
  const lida = parseEmitidas(await file.arrayBuffer());
  if (!lida.linhas.length) throw new Error("Não encontrei as faturas nesta planilha (colunas FILIAL, PROJETO, EMIS. FATURA, FATURA e VALOR FATURA).");
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  await base44.entities.TotvsFaturasEmitidas.create({
    file_uri, file_name: file.name, linhas: lida.resumo.linhas, faturas: lida.resumo.faturas, projetos: lida.resumo.projetos, valor_total: lida.resumo.valor,
    emissao_de: lida.resumo.de, emissao_ate: lida.resumo.ate, enviado_por: user?.full_name || user?.email || "",
  });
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

// E-mails dos contratos, lidos do banco do Sisloc (Matriz) pela chave de cada ficha da planilha: cobrança e contato
// da ficha e o do cadastro do cliente. Em lotes de 500, um de cada vez (o Sisloc atende uma consulta por vez).
async function carregarEmails(fichas) {
  const ids = [...new Set(fichas.map((f) => f.cd_controle))];
  const emails = new Map();
  for (let i = 0; i < ids.length; i += 500) {
    const { rows } = await invokeFichasStatus({ mode: "emails", ids: ids.slice(i, i + 500) });
    for (const r of rows) emails.set(r.cd_controle, r);
  }
  // Ficha que o banco não devolveu não pode passar por contrato sem e-mail: a conferência para e avisa.
  if (emails.size < ids.length) throw new Error(`O banco do Sisloc não devolveu ${ids.length - emails.size} das ${ids.length} fichas da planilha de contratos.`);
  return emails;
}

// comEmails: a leitura no Sisloc só começa quando a conferência de e-mail é aberta; as outras conferências não
// dependem dela. Ela já repete sozinha quando o Sisloc demora; não repete de novo aqui.
export default function useGoLiveDados(enabled, comEmails) {
  const contratos = useQuery({ queryKey: ["golive-contratos"], queryFn: carregarContratos, staleTime: Infinity, enabled });
  // "v7": a leitura da extração passou a trazer todos os itens de cada projeto, um a um (v6: a loja do cliente; v5: os itens sem data
  // de último faturamento; v4: a data de inclusão do projeto; v3: o CNPJ de cada projeto; v2: todas as colunas da planilha).
  const extracao = useQuery({ queryKey: ["golive-extracao", "v7"], queryFn: carregarExtracao, staleTime: Infinity, enabled });
  const emitidas = useQuery({ queryKey: ["golive-emitidas"], queryFn: carregarEmitidas, staleTime: Infinity, enabled });
  const emails = useQuery({
    queryKey: ["golive-emails", contratos.data?.registro.id], queryFn: () => carregarEmails(contratos.data.fichas),
    staleTime: Infinity, retry: false, enabled: enabled && comEmails && !!contratos.data,
  });
  return { contratos, extracao, emitidas, emails };
}