import * as XLSX from "xlsx";
import { EMPRESA_LABELS } from "@/lib/empresaLabels";
import { dia, num, s, tabela } from "./planilha";

const FILIAL = /^Filial/i;
const NUMERO = /^(Cont\.?\s*Legado|N\S*\s*ficha)/i;
const ID = /^ID ficha/i;
const SITUACAO = /^Situa/i;
const GERADAS = /^Faturas geradas/i;
const ANT_GERACAO = /\(gera/i;
const ANT_VALOR = /^Vl\.?\s*\S+ltima fatura/i;
const ID_FATURA = /^ID fatura/i;
const VL_FATURA = /^Vl\.?\s*fatura$/i;

// "001 - PEMT" → empresa do Sisloc, pelo número que abre o nome da filial.
const EMPRESA = Object.fromEntries(Object.entries(EMPRESA_LABELS).map(([cd, rotulo]) => [rotulo.slice(0, 3), Number(cd)]));
// O código do cliente no TOTVS tem 8 dígitos: a célula que o Excel guardou como número perdeu os zeros à esquerda.
const cod8 = (v) => (typeof v === "number" ? String(v).padStart(8, "0") : s(v));

// Lê a planilha de contratos do Sisloc (contratos legados): na aba de fichas, uma linha por ficha de locação
// aberta ou encerrada no mês, com a última fatura gerada antes dele; na aba de faturas, as faturas geradas no
// mês. Devolve cada ficha com os campos que o cruzamento usa. Os e-mails do contrato só entram quando a
// planilha traz a coluna de e-mail de cobrança ou a de contato.
export function parseContratos(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer);
  let fichas = [];
  let temEmails = false;
  const faturas = new Map();

  for (const nome of wb.SheetNames) {
    const ws = wb.Sheets[nome];
    const fat = tabela(ws, [ID, ID_FATURA, VL_FATURA]);
    if (fat) {
      const c = { id: fat.col(ID), fatura: fat.col(ID_FATURA), geracao: fat.col(/^Gera/i), fim: fat.col(/^Per\S+odo fim/i), valor: fat.col(VL_FATURA), complementar: fat.col(/^Complementar/i) };
      for (const r of fat.linhas) {
        const id = Number(r[c.id]);
        (faturas.get(id) || faturas.set(id, []).get(id)).push({
          id: Number(r[c.fatura]), dt_geracao: dia(r[c.geracao]), dt_fim: dia(r[c.fim]), valor: num(r[c.valor]), complementar: /^s/i.test(s(r[c.complementar])),
        });
      }
      continue;
    }
    const cab = !fichas.length && tabela(ws, [FILIAL, NUMERO, ID, SITUACAO, GERADAS, ANT_GERACAO, ANT_VALOR]);
    if (!cab) continue;
    const c = {
      filial: cab.col(FILIAL), numero: cab.col(NUMERO), id: cab.col(ID), situacao: cab.col(SITUACAO), totvs: cab.col(/^C\S+\s*cliente\s+TOTVS/i),
      nome: cab.col(/^Cliente$/i), encerramento: cab.col(/^Encerramento/i), cobranca: cab.col(/^Modalidade/i), geradas: cab.col(GERADAS),
      antGeracao: cab.col(ANT_GERACAO), antFim: cab.col(/\(cobre/i), antValor: cab.col(ANT_VALOR),
      emailCobranca: cab.col(/^E-?mail.*cobran/i), emailContato: cab.col(/^E-?mail.*contato/i), emailCadastro: cab.col(/^E-?mail.*cadastro/i),
    };
    temEmails = c.emailCobranca >= 0 || c.emailContato >= 0;
    fichas = cab.linhas.map((r) => {
      const geracao = dia(r[c.antGeracao]);
      return {
        cd_controle: Number(r[c.id]), numero: s(r[c.numero]), cd_empresa: EMPRESA[s(r[c.filial]).slice(0, 3)], nm_empresa: s(r[c.filial]),
        situacao: /^encerrad/i.test(s(r[c.situacao])) ? "encerrada" : "aberta", cod_totvs: cod8(r[c.totvs]), nm_pessoa: s(r[c.nome]),
        dt_enc_ficha: dia(r[c.encerramento]), cobranca: s(r[c.cobranca]), faturas_geradas: num(r[c.geradas]),
        email_cobranca: s(r[c.emailCobranca]), email_contato: s(r[c.emailContato]), email_cadastro: s(r[c.emailCadastro]),
        fatura_anterior: geracao ? { dt_geracao: geracao, dt_fim: dia(r[c.antFim]), valor: num(r[c.antValor]) } : null,
      };
    });
  }

  // A última fatura do mês é a de geração mais recente.
  for (const lista of faturas.values()) lista.sort((a, b) => a.dt_geracao.localeCompare(b.dt_geracao) || a.id - b.id);
  fichas = fichas.map((f) => ({ ...f, faturas: faturas.get(f.cd_controle) || [] }));
  const encerradas = fichas.filter((f) => f.situacao === "encerrada").length;
  return {
    fichas, temEmails,
    resumo: { fichas: fichas.length, abertas: fichas.length - encerradas, encerradas, faturas: fichas.reduce((t, f) => t + f.faturas.length, 0) },
  };
}