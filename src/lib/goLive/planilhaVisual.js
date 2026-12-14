// Apoio da janela "Visualizar": a lista de contratos no formato de planilha.
export const ALTURA = 26; // altura de cada linha, em px
export const NUMERADOR = 52; // largura da coluna com o número da linha, em px

// Letra da coluna como no Excel: A, B, …, Z, AA, AB…
export function letra(i) {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

// Largura de cada coluna, em px: a que acomoda o título com o botão do filtro e o texto de 9 em cada 10
// contratos, entre um mínimo e um máximo. O texto que não cabe é cortado na célula.
export function larguras(colunas, linhas) {
  return colunas.map((c) => {
    const tamanhos = linhas.map((l) => (c.texto(l) || "").length).sort((a, b) => a - b);
    const texto = tamanhos[Math.floor(tamanhos.length * 0.9)] || 0;
    return Math.round(Math.min(320, Math.max(84, texto * 7.2 + 18, c.label.length * 6.8 + 42)));
  });
}

// Rolagem: só as linhas perto da parte visível são desenhadas. "janelaDe" diz quantas, pela altura da tela, e
// "blocoDe", a primeira delas pela posição da rolagem (anda de 10 em 10 linhas).
export const janelaDe = (alturaTela) => Math.ceil(alturaTela / ALTURA) + 30;
export const blocoDe = (rolagem) => Math.max(0, Math.floor(rolagem / ALTURA / 10) * 10 - 10);

// Valores de uma célula no filtro. A célula de data que traz uma data por item do projeto (separadas por " · ")
// ou por projeto do contrato (" | ") vale por cada data dela, e "—" é o item sem data: marcar um dia mostra todo
// contrato que tem esse dia. As outras células valem pelo texto inteiro.
const VARIAS_DATAS = /^(\d{2}\/\d{2}\/\d{4}|—)( [·|] (\d{2}\/\d{2}\/\d{4}|—))+$/;
function valoresDaCelula(coluna, l) {
  const t = coluna.texto(l) || "";
  return VARIAS_DATAS.test(t) ? [...new Set(t.split(/ [·|] /))] : [t];
}

// Filtro como o do Excel: em cada coluna com filtro ficam só os contratos com algum valor entre os marcados.
// "menos" deixa de fora o filtro de uma coluna, para listar os valores que ela ainda pode mostrar.
export function filtrarValores(linhas, colunas, filtros, menos) {
  const ativos = colunas.filter((c) => filtros[c.id] && c.id !== menos).map((c) => [c, new Set(filtros[c.id])]);
  return ativos.length ? linhas.filter((l) => ativos.every(([c, marcados]) => valoresDaCelula(c, l).some((v) => marcados.has(v)))) : linhas;
}

// Ordem dos valores na lista do filtro: datas pela data, valores em reais e números pelo número e, depois deles,
// o resto pelo texto.
const DATA = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const NUMERO = /^-?(R\$\s*)?-?\d[\d.]*(,\d+)?$/;
function grandeza(v) {
  const d = DATA.exec(v);
  if (d) return Number(d[3] + d[2] + d[1]);
  return NUMERO.test(v) ? Number(v.replace(/[R$\s.]/g, "").replace(",", ".")) : null;
}
function ordenar(a, b) {
  const [x, y] = [grandeza(a), grandeza(b)];
  return (x === null) - (y === null) || (x !== null && x - y) || a.localeCompare(b, "pt-BR", { numeric: true });
}

// Valores distintos de uma coluna, em ordem, com quantos contratos têm cada um. O vazio vem por último.
export function valoresDe(linhas, coluna) {
  const conta = new Map();
  for (const l of linhas) for (const v of valoresDaCelula(coluna, l)) conta.set(v, (conta.get(v) || 0) + 1);
  return [...conta].map(([valor, qtd]) => ({ valor, qtd })).sort((a, b) => !a.valor - !b.valor || ordenar(a.valor, b.valor));
}

// Marca (ou desmarca) valores no filtro de uma coluna e devolve o filtro novo. "valores" são os que a coluna pode
// mostrar e "marcados", o filtro atual (sem filtro, todos estão marcados). Com todos os valores marcados a coluna
// deixa de filtrar: devolve undefined.
export function marcarValores(valores, marcados, alvo, marcar) {
  const sel = new Set(marcados || valores.map((v) => v.valor));
  alvo.forEach((v) => (marcar ? sel.add(v) : sel.delete(v)));
  return valores.every((v) => sel.has(v.valor)) ? undefined : [...sel];
}