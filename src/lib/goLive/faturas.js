const chave = (filial, projeto) => `${filial}|${projeto}`;

// As faturas de um projeto, da emissão mais antiga à mais recente: os itens de cada uma somados. O número da
// fatura se repete entre as filiais, mas as linhas aqui já são de um projeto só (e de uma filial só).
function faturasDe(linhas) {
  const mapa = new Map();
  for (const l of linhas) {
    const f = mapa.get(l.fatura) || mapa.set(l.fatura, { numero: l.fatura, emissao: l.emissao, vencimento: "", pedidos: [], itens: 0, valor: 0 }).get(l.fatura);
    f.itens++;
    f.valor += l.valor;
    if (l.pedido && !f.pedidos.includes(l.pedido)) f.pedidos.push(l.pedido);
    if (l.vencimento && (!f.vencimento || l.vencimento < f.vencimento)) f.vencimento = l.vencimento;
  }
  return [...mapa.values()].sort((a, b) => a.emissao.localeCompare(b.emissao) || a.numero.localeCompare(b.numero));
}

// Os itens de valor do projeto que não estão em nenhuma fatura dele. O item é ligado à linha da fatura pelo código
// (o equipamento ou, sem equipamento, o produto), que é o que o relatório traz na coluna EQUIPAMENTO. A fatura
// traz uma linha por item cobrado: quando o projeto tem mais itens de um código do que a fatura que mais o traz
// tem linhas dele, sobram itens sem fatura, e são os que a extração dá como sem data de último faturamento. O
// código que não aparece em fatura nenhuma deixa todos os itens dele sem fatura, com data na extração ou não.
function itensSemFatura(lista, linhas) {
  const naFatura = new Map();
  const maximo = new Map();
  for (const l of linhas) {
    const k = `${l.fatura}|${l.equipamento}`;
    const n = (naFatura.get(k) || 0) + 1;
    naFatura.set(k, n);
    if (n > (maximo.get(l.equipamento) || 0)) maximo.set(l.equipamento, n);
  }
  const porCodigo = new Map();
  for (const i of lista) {
    if (!i.valor) continue;
    const c = i.equipamento || i.produto;
    (porCodigo.get(c) || porCodigo.set(c, []).get(c)).push(i);
  }
  const sem = new Set();
  for (const [c, itens] of porCodigo) {
    const faturados = maximo.get(c) || 0;
    const sobram = faturados ? itens.filter((i) => !i.ult).slice(0, Math.max(0, itens.length - faturados)) : itens;
    for (const i of sobram) sem.add(i);
  }
  return lista.filter((i) => sem.has(i));
}

// Liga o relatório de faturas emitidas à extração do TOTVS pela filial e pelo número do projeto (o número se
// repete entre as filiais: vale o par). Cada projeto da extração passa a levar as faturas dele ("faturas", vazia
// quando não há nenhuma) e os itens de valor que não estão em nenhuma delas ("semFatura"). A fatura de projeto
// que não está na extração não se perde: sai em "foraDaExtracao", um projeto por linha ("fora"), com o cliente
// que o relatório traz e sem status, Cont.Legado nem CNPJ, que só a extração tem.
export function vincularFaturas(extracao, emitidas) {
  const porProjeto = new Map();
  for (const l of emitidas.linhas) {
    const k = chave(l.filial, l.projeto);
    (porProjeto.get(k) || porProjeto.set(k, []).get(k)).push(l);
  }
  const projetos = extracao.projetos.map((p) => {
    const linhas = porProjeto.get(chave(p.filial, p.numero)) || [];
    return { ...p, faturas: faturasDe(linhas), semFatura: itensSemFatura(p.lista, linhas) };
  });
  const naExtracao = new Set(extracao.projetos.map((p) => chave(p.filial, p.numero)));
  const foraDaExtracao = [...porProjeto].filter(([k]) => !naExtracao.has(k)).map(([, linhas]) => ({
    fora: true, filial: linhas[0].filial, numero: linhas[0].projeto, legado: "", status: "Fora da extração", cliente: linhas[0].cliente, loja: "", nome: linhas[0].nome, cnpj: "",
    valor: 0, itens: 0, inclusao: "", bruto: {}, faturas: faturasDe(linhas),
  }));
  return { ...extracao, projetos, foraDaExtracao };
}