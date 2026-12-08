// Apoio da janela "Visualizar": a lista de contratos no formato de planilha.
export const ALTURA = 26; // altura de cada linha, em px
export const NUMERADOR = 52; // largura da coluna com o número da linha, em px
const LARGURA = { cliente: 300, resultado: 250, projeto: 220, ult_fat: 200, situacao_ficha: 180 };

// Letra da coluna como no Excel: A, B, …, Z, AA, AB…
export function letra(i) {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

export const largura = (c) => LARGURA[c.id] || Math.min(260, Math.max(130, c.label.length * 8 + 56));

// Filtro como o do Excel: em cada coluna com filtro ficam só os contratos cujo valor está entre os marcados.
// "menos" deixa de fora o filtro de uma coluna, para listar os valores que ela ainda pode mostrar.
export function filtrarValores(linhas, colunas, filtros, menos) {
  const ativos = colunas.filter((c) => filtros[c.id] && c.id !== menos).map((c) => [c, new Set(filtros[c.id])]);
  return ativos.length ? linhas.filter((l) => ativos.every(([c, marcados]) => marcados.has(c.texto(l) || ""))) : linhas;
}

// Valores distintos de uma coluna, em ordem, com quantos contratos têm cada um. O vazio vem por último.
export function valoresDe(linhas, coluna) {
  const conta = new Map();
  for (const l of linhas) {
    const v = coluna.texto(l) || "";
    conta.set(v, (conta.get(v) || 0) + 1);
  }
  return [...conta].map(([valor, qtd]) => ({ valor, qtd }))
    .sort((a, b) => !a.valor - !b.valor || a.valor.localeCompare(b.valor, "pt-BR", { numeric: true }));
}