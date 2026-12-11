import { base44 } from "@/api/base44Client";

const PARTS = [
  ["catalogo", "Carregando catálogo de produtos..."],
  ["saldos", "Calculando saldos de estoque..."],
  ["ativos", "Analisando patrimônios, locações e receita..."],
  ["manutencao", "Somando custos de manutenção..."],
  ["local", "Localizando cada patrimônio..."],
];

// Resultado guardado em memória por fonte durante a sessão: reabrir a tela é instantâneo.
const cache = new Map();

export async function loadProdutos(sourceId, onProgress, { force = false } = {}) {
  const key = sourceId || "default";
  if (!force && cache.has(key)) return cache.get(key);
  // Sequencial: consultas simultâneas sobrecarregam o ERP e geram 504.
  const results = [];
  for (const [part, msg] of PARTS) {
    onProgress?.(msg);
    const payload = { part };
    if (sourceId) payload.source_id = sourceId;
    const res = await base44.functions.invoke("analyzeProdutos", payload);
    results.push([part, res.data]);
  }
  const familias = await base44.entities.GrupoFamilia.list("-created_date", 1000);
  const out = Object.fromEntries(results.map(([p, d]) => [p, d.rows]));
  const result = { ...merge(out, familias), queries: results.map(([, d]) => d.query) };
  cache.set(key, result);
  return result;
}

function merge({ catalogo, saldos, ativos, manutencao, local }, familias) {
  const famByGrupo = new Map(familias.map((f) => [Number(f.cd_grupo), f.familia]));
  const saldoBy = new Map(saldos.map((s) => [s.cd_equipto, s]));
  const manutBy = new Map(manutencao.map((m) => [m.cd_patrimonio, m]));
  const localBy = new Map(local.map((l) => [l.cd_patrimonio, l]));
  const catBy = new Map(catalogo.map((p) => [p.cd_equipto, p]));
  const patsBy = new Map();
  const patrimonios = [];
  for (const a of ativos) {
    const m = manutBy.get(a.cd_patrimonio);
    const p = catBy.get(a.cd_equipto);
    // A situação, o cliente, o contrato e o endereço valem os do local do patrimônio no Sisloc, que vêm por
    // cima do que a remessa sem devolução sugere.
    const pat = {
      ...a, status: "Sem situação", ...localBy.get(a.cd_patrimonio),
      produto: p?.nm_equipto || "", codigo: p?.codigo || "", grupo: p?.grupo || "",
      qtd_os: m?.qtd_os || 0, manut_material: m?.material || 0, manut_servico: m?.servico || 0,
      manut_terceiro: m?.terceiro || 0, manutencao: m?.custo || 0, ultima_os: m?.ultima_os || null,
    };
    pat.resultado = pat.receita - pat.manutencao;
    patrimonios.push(pat);
    if (!patsBy.has(a.cd_equipto)) patsBy.set(a.cd_equipto, []);
    patsBy.get(a.cd_equipto).push(pat);
  }
  const produtos = catalogo.map((p) => {
    const s = saldoBy.get(p.cd_equipto);
    const pats = (patsBy.get(p.cd_equipto) || []).sort((a, b) => b.receita - a.receita);
    const saldo = s?.saldo || 0;
    const sum = (k) => pats.reduce((t, x) => t + x[k], 0);
    return {
      ...p,
      familia: famByGrupo.get(p.cd_grupo) || "NÃO CLASSIFICADO",
      saldo,
      custo_medio: s?.custo_medio || 0,
      valor_estoque: Math.max(saldo, 0) * (s?.custo_medio || p.vl_compra || 0),
      patrimonios: pats,
      qtd_patrimonios: pats.length,
      qtd_locados: pats.filter((x) => x.em_locacao).length,
      receita: sum("receita"),
      manutencao: sum("manutencao"),
    };
  });
  for (const p of produtos) p.resultado = p.receita - p.manutencao;
  return { produtos, patrimonios };
}