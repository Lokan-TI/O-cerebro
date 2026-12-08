import * as XLSX from "xlsx";

// Leitura das planilhas do painel (contratos do Sisloc e extração do TOTVS): texto, número e data de uma célula
// e a tabela de uma aba.
export const s = (v) => (v == null ? "" : String(v).trim());
const pad = (n) => String(n).padStart(2, "0");
export const num = (v) => {
  if (typeof v === "number") return v;
  const t = s(v);
  return Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t) || 0;
};
// Data da célula em AAAA-MM-DD: número de série do Excel, texto ISO ou DD/MM/AAAA. Qualquer outro conteúdo
// (vazio, "—") é célula sem data.
export function dia(v) {
  if (typeof v === "number") { const d = XLSX.SSF.parse_date_code(v); return d ? `${d.y}-${pad(d.m)}-${pad(d.d)}` : ""; }
  const br = s(v).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  const iso = s(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : "";
}

// Tabela de uma aba: a primeira linha que traz todas as colunas pedidas é o cabeçalho.
export function tabela(ws, colunas) {
  const linhas = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  for (let i = 0; i < linhas.length; i++) {
    const cab = linhas[i].map(s);
    if (colunas.every((re) => cab.some((h) => re.test(h)))) {
      return { cab, col: (re) => cab.findIndex((h) => re.test(h)), linhas: linhas.slice(i + 1).filter((r) => r.some((v) => s(v) !== "")) };
    }
  }
  return null;
}