import { CADASTRO } from "./regras";
import { br } from "./formato";
import { COLUNA_DE_DATA } from "./parseExtracao";

const RESULTADO = Object.fromEntries(CADASTRO.map((c) => [c.id, c.label]));
const distintos = (lista) => [...new Set(lista.filter(Boolean))].join(" | ");

// Texto sem acento, em minúsculas e com espaços simples, para o filtro e a busca de colunas.
export const norm = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").toLowerCase();

// Colunas da lista de contratos. As do painel são as da conferência de cadastro; as da planilha do TOTVS são
// todas as colunas da extração, com o valor de cada projeto ligado ao contrato (quando há mais de um projeto, os
// valores diferentes aparecem separados por " | "). "texto" é o que a coluna mostra e o que o filtro dela procura.
export const COLUNAS_PAINEL = [
  { id: "filial", label: "Filial", texto: (l) => l.filial },
  { id: "cliente", label: "Cliente", texto: (l) => `${l.nome} ${l.cod}` },
  { id: "ficha", label: "Ficha (Sisloc)", texto: (l) => String(l.fichas[0].numero) },
  { id: "situacao_ficha", label: "Situação da ficha", texto: (l) => (l.fichas[0].encerrada ? `Encerrada em ${br(l.fichas[0].encerramento)}` : "Aberta") },
  { id: "projeto", label: "Projeto (TOTVS)", texto: (l) => l.projetos.map((p) => `${p.numero} (${p.status})`).join(", ") },
  { id: "ult_fat", label: "Última fatura emitida (TOTVS)", texto: (l) => (l.ultFat ? br(l.ultFat) : "") },
  { id: "resultado", label: "Resultado", texto: (l) => RESULTADO[l.cadastro] },
];

// "datas" marca a coluna de data: a célula dela traz uma data por item ou por projeto.
export const colunasTotvs = (nomes) => nomes.map((nome) => ({ id: `t:${nome}`, label: nome, totvs: true, datas: COLUNA_DE_DATA.test(nome), texto: (l) => distintos(l.projetos.map((p) => p.bruto[nome])) }));

// Leva a coluna "de" para o lugar da coluna "para". Devolve a mesma lista quando não há o que mudar.
export function moverColuna(ids, de, para) {
  const [i, j] = [ids.indexOf(de), ids.indexOf(para)];
  if (i < 0 || j < 0 || i === j) return ids;
  const n = ids.filter((id) => id !== de);
  n.splice(j, 0, de);
  return n;
}

// Filtro por coluna: fica o contrato em que cada coluna com filtro contém o texto digitado. Só as colunas que
// estão na lista filtram.
export function filtrarColunas(linhas, colunas, filtros) {
  const ativos = colunas.filter((c) => filtros[c.id]?.trim()).map((c) => [c, norm(filtros[c.id].trim())]);
  return ativos.length ? linhas.filter((l) => ativos.every(([c, q]) => norm(c.texto(l)).includes(q))) : linhas;
}