import * as XLSX from "xlsx";

const s = (v) => (v == null ? "" : String(v).trim());
const num = (v) => (typeof v === "number" ? v : Number(v) || 0);
// Datas do Excel chegam como Date; soma meio dia para o fuso não jogar a emissão para o dia anterior.
const dia = (v) => (v instanceof Date ? new Date(v.getTime() + 12 * 3600 * 1000).toISOString().slice(0, 10) : s(v).slice(0, 10));

// Tabela de uma aba: acha a linha de cabeçalho pela coluna-chave e devolve as linhas preenchidas abaixo dela
// (inclusive as ocultas por filtro).
function tabela(ws, chave) {
  const linhas = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  const i = linhas.findIndex((r) => r.some((v) => chave.test(s(v))));
  if (i < 0) return null;
  const cab = linhas[i].map(s);
  return { col: (re) => cab.findIndex((h) => re.test(h)), linhas: linhas.slice(i + 1).filter((r) => r.some((v) => s(v) !== "")) };
}

// Lê a planilha de pedidos extraída do TOTVS: os itens dos pedidos, a cobertura da extração por filial e,
// quando vier, a coluna Cont.Legado (projeto importado do Sisloc), na aba de itens ou em outra aba de projetos.
export function parseExtracao(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { cellDates: true });
  const legado = new Map();
  let temLegado = false;
  let itens = [];
  let cobertura = [];

  for (const nome of wb.SheetNames) {
    const ws = wb.Sheets[nome];
    const leg = tabela(ws, /legado/i);
    if (leg && leg.col(/projeto/i) >= 0) {
      temLegado = true;
      const [cp, cf, cl] = [leg.col(/projeto/i), leg.col(/^filial/i), leg.col(/legado/i)];
      for (const r of leg.linhas) if (s(r[cl])) legado.set(`${cf >= 0 ? s(r[cf]).slice(0, 4) : ""}|${s(r[cp])}`, s(r[cl]));
    }
    const it = tabela(ws, /Nro\.?\s*Projeto/i);
    if (it && !itens.length && it.col(/Vlr\.?\s*Total/i) >= 0) {
      const c = { projeto: it.col(/Nro\.?\s*Projeto/i), nome: it.col(/^\*?Nome/i), cliente: it.col(/^Cliente/i), descricao: it.col(/Descri/i), valor: it.col(/Vlr\.?\s*Total/i), emissao: it.col(/Emiss/i), filial: it.col(/^Filial/i), pedido: it.col(/Pedido/i) };
      itens = it.linhas.map((r) => ({
        filial: s(r[c.filial]).slice(0, 4), filialNome: s(r[c.filial]).slice(5), projeto: s(r[c.projeto]), nome: s(r[c.nome]), cliente: s(r[c.cliente]),
        descricao: s(r[c.descricao]), valor: num(r[c.valor]), emissao: dia(r[c.emissao]), pedido: s(r[c.pedido]),
      }));
    }
    const cob = tabela(ws, /Pedidos extra/i);
    if (cob) {
      const c = { filial: cob.col(/^Filial/i), ref: cob.col(/Pedidos no/i), ext: cob.col(/Pedidos extra/i), status: cob.col(/^Cobertura/i) };
      cobertura = cob.linhas.filter((r) => /^\d{4}/.test(s(r[c.filial]))).map((r) => ({
        filial: s(r[c.filial]).slice(0, 4), nome: s(r[c.filial]).slice(5), ref: num(r[c.ref]), extraidos: num(r[c.ext]),
        status: /conclu/i.test(s(r[c.status])) ? "concluida" : num(r[c.ext]) > 0 ? "parcial" : "pendente",
      }));
    }
  }

  for (const i of itens) i.legado = legado.get(`${i.filial}|${i.projeto}`) || legado.get(`|${i.projeto}`) || "";
  return {
    itens, cobertura, temLegado,
    resumo: {
      itens: itens.length,
      pedidos: new Set(itens.map((i) => `${i.filial}|${i.pedido}`)).size,
      projetos: new Set(itens.filter((i) => i.projeto).map((i) => `${i.filial}|${i.projeto}`)).size,
      valor: itens.reduce((t, i) => t + i.valor, 0),
    },
  };
}