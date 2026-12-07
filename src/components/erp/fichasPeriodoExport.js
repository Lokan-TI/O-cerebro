import * as XLSX from "xlsx";
import { compareEmpresa, getEmpresaLabel } from "@/lib/empresaLabels";
import { brDate } from "./clientesAtivosExport";
import { invokeFichasStatus } from "./fichasStatusApi";
import { toSheet } from "./patrimonioExport";

const SITUACAO = { aberta: "Aberta", encerrada: "Encerrada" };
const cmp = (a, b) => a.localeCompare(b, "pt-BR");

// Relatório para a análise de faturamento de um período: as fichas de locação que seguiam abertas no fim dele
// (deveriam estar sendo renovadas) e as encerradas dentro dele, uma linha por ficha com o valor das faturas
// geradas no período e o da última fatura anterior a ele (o que a ficha vinha faturando e até quando estava
// coberta). A segunda aba traz as faturas do período uma a uma. O cliente sai também com o código do TOTVS
// (8 primeiros dígitos do CNPJ ou 9 primeiros do CPF), para localizá-lo no Protheus.
export async function exportFichasPeriodo(sourceId, cdEmpresa, start, end, onProgress) {
  const fichas = [];
  for (let after = 0, more = true; more;) {
    const payload = { mode: "periodo", start, end, after, limit: 2000 };
    if (sourceId) payload.source_id = sourceId;
    if (cdEmpresa != null) payload.cd_empresa = cdEmpresa;
    const data = await invokeFichasStatus(payload);
    fichas.push(...data.rows);
    after = data.next_after; more = data.has_more;
    onProgress(fichas.length);
  }
  const resumo = { fichas: fichas.length, abertas: 0, encerradas: 0, faturas: 0, valor: 0 };
  if (!fichas.length) return resumo;

  fichas.sort((a, b) => compareEmpresa(a.cd_empresa, b.cd_empresa) || cmp(a.situacao, b.situacao) || cmp(a.nm_pessoa, b.nm_pessoa) || a.cd_controle - b.cd_controle);
  const linhas = [];
  const faturas = [];
  for (const f of fichas) {
    const ficha = {
      "Filial": getEmpresaLabel(f.cd_empresa, f.nm_empresa), "Nº ficha": f.numero, "ID ficha": f.cd_controle,
      "Situação no período": SITUACAO[f.situacao], "Cód. cliente": f.cd_pessoa, "Cód. cliente TOTVS": f.cod_totvs, "Cliente": f.nm_pessoa,
    };
    const valor = f.faturas.reduce((s, x) => s + x.valor, 0);
    linhas.push({
      ...ficha, "Abertura": brDate(f.dt_pedido), "Encerramento": brDate(f.dt_enc_ficha), "Modalidade de cobrança": f.cobranca,
      "Faturas geradas no período": f.faturas.length, "Vl. faturas geradas no período": valor,
      "Última fatura antes do período (geração)": brDate(f.fatura_anterior?.dt_geracao),
      "Última fatura antes do período (cobre até)": brDate(f.fatura_anterior?.dt_fim),
      "Vl. última fatura antes do período": f.fatura_anterior ? f.fatura_anterior.valor : "",
    });
    for (const x of f.faturas) {
      faturas.push({
        ...ficha, "ID fatura": x.cd_flfatura, "Geração": brDate(x.dt_geracao), "Período início": brDate(x.dt_inicio),
        "Período fim": brDate(x.dt_fim), "Vl. fatura": x.valor, "Complementar": x.complementar ? "Sim" : "Não", "NF": x.nr_nf,
      });
    }
    resumo[f.situacao === "aberta" ? "abertas" : "encerradas"]++;
    resumo.valor += valor;
  }
  resumo.faturas = faturas.length;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, toSheet(linhas), "Fichas");
  if (faturas.length) XLSX.utils.book_append_sheet(wb, toSheet(faturas), "Faturas do período");
  XLSX.writeFile(wb, `fichas_abertas_encerradas_${start}_a_${end}.xlsx`);
  return resumo;
}