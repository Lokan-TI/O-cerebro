import * as XLSX from "xlsx";

const s = (v) => (v == null ? "" : String(v).trim());
const pad = (n) => String(n).padStart(2, "0");
const num = (v) => {
  if (typeof v === "number") return v;
  const t = s(v);
  return Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t) || 0;
};
// Data da célula em AAAA-MM-DD: número de série do Excel, texto ISO ou DD/MM/AAAA. Qualquer outro conteúdo
// (vazio, "—") é célula sem data.
function dia(v) {
  if (typeof v === "number") { const d = XLSX.SSF.parse_date_code(v); return d ? `${d.y}-${pad(d.m)}-${pad(d.d)}` : ""; }
  const br = s(v).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  const iso = s(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : "";
}

// Tabela de uma aba: a primeira linha que traz todas as colunas pedidas é o cabeçalho.
function tabela(ws, colunas) {
  const linhas = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  for (let i = 0; i < linhas.length; i++) {
    const cab = linhas[i].map(s);
    if (colunas.every((re) => cab.some((h) => re.test(h)))) {
      return { col: (re) => cab.findIndex((h) => re.test(h)), linhas: linhas.slice(i + 1).filter((r) => r.some((v) => s(v) !== "")) };
    }
  }
  return null;
}

const FILIAL = /^Filial/i;
const PROJETO = /^Nro\.?\s*Projeto/i;
const chave = (filial, projeto) => `${s(filial).slice(0, 4)}|${s(projeto)}`;

// Lê a planilha de contratos do TOTVS: uma linha por projeto (Filial, Nro.Projeto, Cont.Legado, Status,
// E-Mail, Val. Projeto) e, na aba de detalhe, os itens de cada projeto com o último e o próximo faturamento
// ("faturados" = quantos itens trazem data em Ult. Faturam).
export function parseExtracao(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer);
  let projetos = [];
  let temLegado = false;
  const itens = new Map();

  for (const nome of wb.SheetNames) {
    const ws = wb.Sheets[nome];
    const cab = tabela(ws, [FILIAL, PROJETO, /^Val\.?\s*Projeto/i]);
    if (cab) {
      if (projetos.length) continue;
      const c = { filial: cab.col(FILIAL), numero: cab.col(PROJETO), legado: cab.col(/^Cont\.?\s*Legado/i), status: cab.col(/^Status/i), cliente: cab.col(/^Cliente$/i), nome: cab.col(/^Nome Cliente/i), email: cab.col(/^E-?Mail/i), valor: cab.col(/^Val\.?\s*Projeto/i) };
      temLegado = c.legado >= 0;
      projetos = cab.linhas.map((r) => ({ filial: s(r[c.filial]).slice(0, 4), numero: s(r[c.numero]), legado: s(r[c.legado]), status: s(r[c.status]), cliente: s(r[c.cliente]), nome: s(r[c.nome]), email: s(r[c.email]), valor: num(r[c.valor]) }));
      continue;
    }
    const det = tabela(ws, [FILIAL, PROJETO, /^Valor Unit/i, /^Qtd\.?\s*Base/i]);
    if (!det) continue;
    const c = { filial: det.col(FILIAL), numero: det.col(PROJETO), qtd: det.col(/^Quantidade/i), unit: det.col(/^Valor Unit/i), base: det.col(/^Qtd\.?\s*Base/i), ult: det.col(/^Ult\.?\s*Fatur/i), prox: det.col(/Prox\.?\s*Fat/i) };
    for (const r of det.linhas) {
      const k = chave(r[c.filial], r[c.numero]);
      const t = itens.get(k) || itens.set(k, { itens: 0, faturados: 0, periodo: 0, faturadoAte: "", proxFat: "" }).get(k);
      const [ult, prox] = [dia(r[c.ult]), dia(r[c.prox])];
      t.itens++;
      if (ult) t.faturados++;
      t.periodo += num(r[c.qtd]) * num(r[c.unit]) * num(r[c.base]);
      if (ult > t.faturadoAte) t.faturadoAte = ult;
      if (prox && (!t.proxFat || prox < t.proxFat)) t.proxFat = prox;
    }
  }

  projetos = projetos.map((p) => ({ itens: 0, faturados: 0, periodo: 0, faturadoAte: "", proxFat: "", ...p, ...itens.get(chave(p.filial, p.numero)) }));
  return {
    projetos, temLegado,
    resumo: {
      projetos: projetos.length,
      comLegado: projetos.filter((p) => p.legado).length,
      itens: projetos.reduce((t, p) => t + p.itens, 0),
      valor: projetos.reduce((t, p) => t + p.valor, 0),
    },
  };
}