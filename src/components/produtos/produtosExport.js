import * as XLSX from "xlsx-js-style";
import { COLUNAS_LOCAL, empresaDe } from "@/lib/patrimonioLocal";

// A aba de patrimônios já traz a empresa, o cliente e o contrato: da localização entram as demais colunas.
const ONDE = COLUNAS_LOCAL.filter(([titulo]) => !["Empresa", "Contrato", "Cliente"].includes(titulo));

const txt = (v) => ({ v: String(v ?? ""), t: "s" });
const num = (v) => ({ v: Number(v || 0), t: "n", z: "#,##0.00" });

function sheet(headers, rows) {
  const head = headers.map((h) => ({ v: h, t: "s", s: { font: { bold: true, color: { rgb: "FFFFFF" } }, fill: { fgColor: { rgb: "4C1D95" } } } }));
  const ws = XLSX.utils.aoa_to_sheet([head, ...rows]);
  ws["!cols"] = headers.map((h) => ({ wch: Math.max(12, h.length + 2) }));
  return ws;
}

export function exportProdutosXlsx(produtos) {
  const wb = XLSX.utils.book_new();
  const br = (d) => (d ? d.split("-").reverse().join("/") : "");
  // Layout TOTVS (SB1, igual à aba "Planilha2" da base) + valores e datas do Sisloc (equipto).
  XLSX.utils.book_append_sheet(wb, sheet(
    ["Grupo", "Codigo", "Descricao", "Tipo", "Unidade", "Armazem Pad.", "Cod.Referenc", "Fator Conv.", "Pos.IPI/NCM", "Tipo de Conv", "Origem", "Aliq. IPI", "Seg.Un.Medi.", "Cod.Serv.ISS", "Grupo Trib.", "Cont desp", "Alterado Por", "Incluido Por",
      "Última compra / Produção", "Valor de compra / Produção", "Valor fabricante", "Valor indenização", "Valor venda usado", "Peso líquido", "Peso bruto"],
    produtos.map((p) => [txt(p.cd_grupo || ""), txt(p.cd_equipto), txt(p.nm_equipto), txt(""), txt("UN"), txt("01"), txt(p.codigo),
      ...Array(11).fill(0).map(() => txt("")),
      txt(br(p.dt_ult_compra)), num(p.vl_compra), num(p.vl_fabricante), num(p.vl_indenizacao), num(p.vl_venda_usado),
      { v: Number(p.peso_liquido || 0), t: "n", z: "#,##0.000" }, { v: Number(p.peso_bruto || 0), t: "n", z: "#,##0.000" }])
  ), "Produtos TOTVS");
  XLSX.utils.book_append_sheet(wb, sheet(
    ["Código produto", "Código", "Produto", "Grupo", "Família", "Ativo", "Saldo estoque", "Custo médio", "Valor estoque", "Patrimônios", "Locados agora", "Receita estimada", "Custo manutenção", "Resultado"],
    produtos.map((p) => [txt(p.cd_equipto), txt(p.codigo), txt(p.nm_equipto), txt(p.grupo), txt(p.familia), txt(p.ativo ? "Sim" : "Não"),
      num(p.saldo), num(p.custo_medio), num(p.valor_estoque), num(p.qtd_patrimonios), num(p.qtd_locados), num(p.receita), num(p.manutencao), num(p.resultado)])
  ), "Produtos");

  const pats = produtos.flatMap((p) => p.patrimonios.map((a) => ({ p, a })));
  XLSX.utils.book_append_sheet(wb, sheet(
    ["Patrimônio", "Série", "Código produto", "Produto", "Grupo", "Empresa", "Aquisição", "Valor aquisição", "Vendido", "Em locação", "Cliente atual", "Contrato atual", ...ONDE.map(([titulo]) => titulo)],
    pats.map(({ p, a }) => [txt(a.nr_patrimonio), txt(a.nr_serie), txt(p.cd_equipto), txt(p.nm_equipto), txt(p.grupo), txt(empresaDe(a)),
      txt(a.dt_aquisicao), num(a.vl_aquisicao), txt(a.vendido ? "Sim" : "Não"), txt(a.em_locacao ? "Sim" : "Não"), txt(a.cliente_atual), txt(a.contrato_atual),
      ...ONDE.map(([, valor]) => txt(valor(a)))])
  ), "Patrimônios");

  XLSX.utils.book_append_sheet(wb, sheet(
    ["Patrimônio", "Produto", "Locações", "Dias locados", "Última saída", "Receita estimada"],
    pats.map(({ p, a }) => [txt(a.nr_patrimonio), txt(p.nm_equipto), num(a.qtd_locacoes), num(a.dias_locados), txt(a.ultima_saida), num(a.receita)])
  ), "Receita por ativo");

  XLSX.utils.book_append_sheet(wb, sheet(
    ["Patrimônio", "Produto", "Qtd OS", "Material", "Serviço", "Terceiros", "Custo total", "Última OS", "Receita estimada", "Resultado"],
    pats.map(({ p, a }) => [txt(a.nr_patrimonio), txt(p.nm_equipto), num(a.qtd_os), num(a.manut_material), num(a.manut_servico), num(a.manut_terceiro), num(a.manutencao), txt(a.ultima_os), num(a.receita), num(a.resultado)])
  ), "Manutenção por ativo");

  XLSX.writeFile(wb, `produtos_estoque_${new Date().toISOString().slice(0, 10)}.xlsx`);
}