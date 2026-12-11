import * as XLSX from "xlsx";
import { dia, num, s, tabela } from "./planilha";

const COL = {
  filial: /^FILIAL$/i, projeto: /^PROJETO$/i, cliente: /^CLIENTE$/i, nome: /^NOME CLIENTE/i, equipamento: /^EQUIPAMENTO$/i, descricao: /^DESC\.?\s*EQUIP/i,
  pedido: /^PEDIDO$/i, emissao: /^EMIS\.?\s*FATURA/i, fatura: /^FATURA$/i, valor: /^VALOR FATURA/i, vencimento: /^VENCTO/i,
};
const OBRIGATORIAS = [COL.filial, COL.projeto, COL.emissao, COL.fatura, COL.valor];

// Lê o relatório de faturas emitidas do TOTVS: uma linha por item faturado, com a filial e o projeto dele, a
// fatura (número, emissão e vencimento) e o valor do item nela. As linhas de total do rodapé ficam de fora: só
// entra a linha que traz a filial (4 dígitos) e o número da fatura.
export function parseEmitidas(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer);
  let linhas = [];
  for (const nome of wb.SheetNames) {
    const t = tabela(wb.Sheets[nome], OBRIGATORIAS);
    if (!t) continue;
    const c = Object.fromEntries(Object.entries(COL).map(([k, re]) => [k, t.col(re)]));
    linhas = t.linhas.filter((r) => /^\d{4}/.test(s(r[c.filial])) && s(r[c.fatura])).map((r) => ({
      filial: s(r[c.filial]).slice(0, 4), projeto: s(r[c.projeto]), cliente: s(r[c.cliente]), nome: s(r[c.nome]), equipamento: s(r[c.equipamento]), descricao: s(r[c.descricao]),
      pedido: s(r[c.pedido]), fatura: s(r[c.fatura]), emissao: dia(r[c.emissao]), vencimento: dia(r[c.vencimento]), valor: num(r[c.valor]),
    }));
    break;
  }
  const emissoes = linhas.map((l) => l.emissao).filter(Boolean).sort();
  return {
    linhas,
    resumo: {
      linhas: linhas.length, faturas: new Set(linhas.map((l) => `${l.filial}|${l.fatura}`)).size, projetos: new Set(linhas.map((l) => `${l.filial}|${l.projeto}`)).size,
      valor: linhas.reduce((t, l) => t + l.valor, 0), de: emissoes[0] || "", ate: emissoes[emissoes.length - 1] || "",
    },
  };
}