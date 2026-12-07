import * as XLSX from "xlsx";

const s = (v) => (v == null ? "" : String(v).trim());
const pad = (n) => String(n).padStart(2, "0");
const num = (v) => {
  if (typeof v === "number") return v;
  const t = s(v);
  return Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t) || 0;
};
// Data da célula em AAAA-MM-DD: número de série do Excel, texto ISO ou DD/MM/AAAA.
function dia(v) {
  if (typeof v === "number") { const d = XLSX.SSF.parse_date_code(v); return d ? `${d.y}-${pad(d.m)}-${pad(d.d)}` : ""; }
  const br = s(v).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return br ? `${br[3]}-${br[2]}-${br[1]}` : s(v).slice(0, 10);
}

// Tabela de uma aba: a primeira linha que traz, em células diferentes, todas as colunas pedidas é o cabeçalho.
// Devolve as linhas preenchidas abaixo dela, inclusive as ocultas por filtro.
function tabela(ws, colunas) {
  const linhas = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  for (let i = 0; i < linhas.length; i++) {
    const cab = linhas[i].map(s);
    const idx = colunas.map((re) => cab.findIndex((h) => re.test(h)));
    if (idx.every((x) => x >= 0) && new Set(idx).size === idx.length) {
      return { idx, col: (re) => cab.findIndex((h) => re.test(h)), linhas: linhas.slice(i + 1).filter((r) => r.some((v) => s(v) !== "")) };
    }
  }
  return null;
}

const NAO = /^(n|nao|não|0|-)$/i;

// Lê a planilha de pedidos extraída do TOTVS: os itens dos pedidos, a cobertura da extração por filial e,
// quando vier, o Cont.Legado (projeto importado do Sisloc): em coluna própria, na aba de itens ou em outra aba
// de projetos, ou como texto dentro de uma célula do item.
export function parseExtracao(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer);
  const legado = new Map();
  let temLegado = false;
  let itens = [];
  let cobertura = [];

  for (const nome of wb.SheetNames) {
    const ws = wb.Sheets[nome];
    const leg = tabela(ws, [/legado/i, /projeto/i]);
    if (leg) {
      temLegado = true;
      const [cl, cp] = leg.idx;
      const cf = leg.col(/^filial/i);
      for (const r of leg.linhas) if (s(r[cl]) && !NAO.test(s(r[cl]))) legado.set(`${cf >= 0 ? s(r[cf]).slice(0, 4) : ""}|${s(r[cp])}`, s(r[cl]));
    }
    const it = tabela(ws, [/Nro\.?\s*Projeto/i, /Vlr\.?\s*Total/i, /Pedido/i]);
    if (it && !itens.length) {
      const [cp, cv, cn] = it.idx;
      const c = { nome: it.col(/^\*?Nome/i), cliente: it.col(/^Cliente/i), emissao: it.col(/Emiss/i), filial: it.col(/^Filial/i) };
      itens = it.linhas.map((r) => {
        const item = { filial: s(r[c.filial]).slice(0, 4), filialNome: s(r[c.filial]).slice(5), projeto: s(r[cp]), nome: s(r[c.nome]), cliente: s(r[c.cliente]), valor: num(r[cv]), emissao: dia(r[c.emissao]), pedido: s(r[cn]) };
        for (const v of r) {
          const m = typeof v === "string" && v.match(/cont\.?\s*legado\W*([\w./-]+)?/i);
          if (m) { temLegado = true; legado.set(`${item.filial}|${item.projeto}`, m[1] || "sim"); }
        }
        return item;
      });
    }
    const cob = tabela(ws, [/^Filial/i, /Pedidos extra/i]);
    if (cob) {
      const [cf, ce] = cob.idx;
      const c = { ref: cob.col(/Pedidos no/i), status: cob.col(/^Cobertura/i) };
      cobertura = cob.linhas.filter((r) => /^\d{4}/.test(s(r[cf]))).map((r) => {
        const [ref, extraidos] = [num(r[c.ref]), num(r[ce])];
        const completa = /conclu/i.test(s(r[c.status])) || (ref > 0 && extraidos >= ref);
        return { filial: s(r[cf]).slice(0, 4), totvs: s(r[cf]).slice(5), ref, extraidos, status: completa ? "concluida" : extraidos > 0 ? "parcial" : "pendente" };
      });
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