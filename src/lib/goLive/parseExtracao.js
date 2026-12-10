import * as XLSX from "xlsx";
import { dia, num, s, tabela } from "./planilha";
import { br, brl } from "./formato";

// Célula da planilha como texto de tela: data em DD/MM/AAAA, total do projeto em reais, os outros números como a
// planilha os escreve (vírgula decimal) e, na célula com um item por linha, os itens separados por " · ".
const DATA = /^(Dt\.|Ult\.?\s*Fatur)/i;
const TOTAL = /^(Val\.|Tot\.|Mensal)/i;
function celula(coluna, v) {
  if (typeof v === "number") return DATA.test(coluna) ? br(dia(v)) : TOTAL.test(coluna) ? brl(v) : String(Number(v.toFixed(6))).replace(".", ",");
  return s(v).replace(/\s*\r?\n\s*/g, " · ");
}

const FILIAL = /^Filial/i;
const PROJETO = /^Nro\.?\s*Projeto/i;
const chave = (filial, projeto) => `${s(filial).slice(0, 4)}|${s(projeto)}`;

// Lê a planilha de contratos do TOTVS: uma linha por projeto (Filial, Nro.Projeto, Cont.Legado, Status,
// Cliente e Loja Cliente (o cadastro dele no TOTVS), E-Mail, CNPJ, Val. Projeto) e, na aba de detalhe, os itens de cada projeto com o último e o próximo faturamento
// ("faturados" = quantos itens trazem data em Ult. Faturam; "faturamento" = esses itens somados por data, pelo
// Vr.Base, o valor do item que fecha com o Val. Projeto). Cada projeto leva também a data de inclusão e todas as colunas da linha
// dele, como estão na planilha (bruto), e "colunas" traz os nomes delas na ordem da planilha. "semData" traz os
// itens sem data em Ult. Faturam (ainda não faturados), cada um com o Vr.Base e o próximo faturamento.
export function parseExtracao(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer);
  let projetos = [];
  let temLegado = false;
  let colunas = [];
  const itens = new Map();

  for (const nome of wb.SheetNames) {
    const ws = wb.Sheets[nome];
    const cab = tabela(ws, [FILIAL, PROJETO, /^Val\.?\s*Projeto/i]);
    if (cab) {
      if (projetos.length) continue;
      const c = { filial: cab.col(FILIAL), numero: cab.col(PROJETO), legado: cab.col(/^Cont\.?\s*Legado/i), status: cab.col(/^Status/i), cliente: cab.col(/^Cliente$/i), loja: cab.col(/^Loja/i), nome: cab.col(/^Nome Cliente/i), email: cab.col(/^E-?Mail/i), cnpj: cab.col(/^CNPJ/i), valor: cab.col(/^Val\.?\s*Projeto/i), inclusao: cab.col(/^Dt\.?\s*Inclus/i) };
      temLegado = c.legado >= 0;
      colunas = [...new Set(cab.cab.filter(Boolean))];
      projetos = cab.linhas.map((r) => ({ bruto: Object.fromEntries(cab.cab.map((h, i) => [h, celula(h, r[i])]).filter(([h]) => h)), filial: s(r[c.filial]).slice(0, 4), numero: s(r[c.numero]), legado: s(r[c.legado]), status: s(r[c.status]), cliente: s(r[c.cliente]), loja: s(r[c.loja]), nome: s(r[c.nome]), email: s(r[c.email]), cnpj: s(r[c.cnpj]), valor: num(r[c.valor]), inclusao: dia(r[c.inclusao]) }));
      continue;
    }
    const det = tabela(ws, [FILIAL, PROJETO, /^Valor Unit/i, /^Qtd\.?\s*Base/i]);
    if (!det) continue;
    const c = { filial: det.col(FILIAL), numero: det.col(PROJETO), qtd: det.col(/^Quantidade/i), unit: det.col(/^Valor Unit/i), base: det.col(/^Qtd\.?\s*Base/i), ult: det.col(/^Ult\.?\s*Fatur/i), prox: det.col(/Prox\.?\s*Fat/i), vr: det.col(/^Vr\.?\s*Base/i),
      tipo: det.col(/^Tipo Serv/i), produto: det.col(/^Produto/i), equip: det.col(/^Equipamento/i), inicio: det.col(/^Dt\.?\s*Inicio/i) };
    for (const r of det.linhas) {
      const k = chave(r[c.filial], r[c.numero]);
      const t = itens.get(k) || itens.set(k, { itens: 0, faturados: 0, periodo: 0, faturadoAte: "", proxFat: "", faturamento: [], semData: [] }).get(k);
      const [ult, prox] = [dia(r[c.ult]), dia(r[c.prox])];
      t.itens++;
      if (ult) {
        t.faturados++;
        const f = t.faturamento.find((x) => x.dia === ult) || t.faturamento[t.faturamento.push({ dia: ult, itens: 0, valor: 0 }) - 1];
        f.itens++;
        f.valor += num(r[c.vr]);
      } else {
        t.semData.push({ tipo: s(r[c.tipo]), produto: s(r[c.produto]), equipamento: s(r[c.equip]), qtd: num(r[c.qtd]), valor: num(r[c.vr]), prox, inicio: dia(r[c.inicio]) });
      }
      t.periodo += num(r[c.qtd]) * num(r[c.unit]) * num(r[c.base]);
      if (ult > t.faturadoAte) t.faturadoAte = ult;
      if (prox && (!t.proxFat || prox < t.proxFat)) t.proxFat = prox;
    }
  }

  projetos = projetos.map((p) => ({ itens: 0, faturados: 0, periodo: 0, faturadoAte: "", proxFat: "", faturamento: [], semData: [], ...p, ...itens.get(chave(p.filial, p.numero)) }));
  return {
    projetos, temLegado, colunas,
    resumo: {
      projetos: projetos.length,
      comLegado: projetos.filter((p) => p.legado).length,
      itens: projetos.reduce((t, p) => t + p.itens, 0),
      valor: projetos.reduce((t, p) => t + p.valor, 0),
    },
  };
}