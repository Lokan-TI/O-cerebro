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

// Liga o relatório de faturas emitidas à extração do TOTVS pela filial e pelo número do projeto (o número se
// repete entre as filiais: vale o par). Cada projeto da extração passa a levar as faturas dele ("faturas", vazia
// quando não há nenhuma). A fatura de projeto que não está na extração não se perde: sai em "foraDaExtracao", um
// projeto por linha, com o cliente que o relatório traz e sem status, Cont.Legado nem CNPJ, que só a extração tem.
export function vincularFaturas(extracao, emitidas) {
  const porProjeto = new Map();
  for (const l of emitidas.linhas) {
    const k = chave(l.filial, l.projeto);
    (porProjeto.get(k) || porProjeto.set(k, []).get(k)).push(l);
  }
  const projetos = extracao.projetos.map((p) => ({ ...p, faturas: faturasDe(porProjeto.get(chave(p.filial, p.numero)) || []) }));
  const naExtracao = new Set(extracao.projetos.map((p) => chave(p.filial, p.numero)));
  const foraDaExtracao = [...porProjeto].filter(([k]) => !naExtracao.has(k)).map(([, linhas]) => ({
    filial: linhas[0].filial, numero: linhas[0].projeto, legado: "", status: "Fora da extração", cliente: linhas[0].cliente, loja: "", nome: linhas[0].nome, cnpj: "",
    valor: 0, itens: 0, inclusao: "", bruto: {}, faturas: faturasDe(linhas),
  }));
  return { ...extracao, projetos, foraDaExtracao };
}