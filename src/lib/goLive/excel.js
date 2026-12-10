import { format } from "date-fns";
import * as XLSX from "xlsx-js-style";

const REAIS = '"R$" #,##0.00';
const DATA = "dd/mm/yyyy";
const CABECALHO = { font: { bold: true, color: { rgb: "FFFFFF" } }, fill: { fgColor: { rgb: "4C1D95" } } };

// Células do Excel exportado. O texto guarda os zeros à esquerda (filial, projeto, Cont.Legado); o valor sai como
// número em reais e a data como data do Excel, para a coluna somar, ordenar e filtrar. Sem conteúdo, a célula
// fica vazia.
export const texto = (v) => (v ? { t: "s", v: String(v) } : null);
export const numero = (v) => ({ t: "n", v: v || 0 });
export const reais = (v) => ({ t: "n", v: v || 0, z: REAIS });
// "AAAA-MM-DD" vira o número do dia no Excel (dias desde 30/12/1899), sem passar pelo fuso do navegador.
export function data(iso) {
  if (!iso) return null;
  const [ano, mes, dia] = iso.split("-").map(Number);
  return { t: "n", v: Date.UTC(ano, mes - 1, dia) / 864e5 + 25569, z: DATA };
}

// Largura da coluna: a do maior conteúdo dela, com folga no título para a seta do filtro.
const LARGURA = { [REAIS]: 18, [DATA]: 12 };
const tamanho = (c) => (!c ? 0 : c.t === "s" ? c.v.length + 2 : LARGURA[c.z] || 10);
const largura = (titulo, celulas) => Math.min(60, celulas.reduce((m, c) => Math.max(m, tamanho(c)), titulo.length + 4));

// Uma aba em formato de tabela: o cabeçalho na primeira linha, com o filtro ligado, e uma linha por registro.
// "colunas" é a lista de [título, registro => célula].
function aba({ colunas, linhas }) {
  const celulas = linhas.map((l) => colunas.map(([, valor]) => valor(l)));
  const ws = XLSX.utils.aoa_to_sheet([colunas.map(([titulo]) => ({ t: "s", v: titulo, s: CABECALHO })), ...celulas]);
  ws["!autofilter"] = { ref: ws["!ref"] };
  ws["!cols"] = colunas.map(([titulo], i) => ({ wch: largura(titulo, celulas.map((c) => c[i])) }));
  return ws;
}

// A pasta de trabalho com as tabelas, uma por aba: [{ nome, colunas, linhas }]. A tabela sem linha fica de fora.
export function pasta(tabelas) {
  const wb = XLSX.utils.book_new();
  for (const t of tabelas) if (t.linhas.length) XLSX.utils.book_append_sheet(wb, aba(t), t.nome);
  return wb;
}

// Nome do arquivo baixado: o relatório, a filial que está valendo e o dia.
export const nomeArquivo = (relatorio, filial) => `${relatorio}${filial ? `_filial_${filial}` : ""}_${format(new Date(), "yyyy-MM-dd")}.xlsx`;

export const baixar = (arquivo, tabelas) => XLSX.writeFile(pasta(tabelas), arquivo);