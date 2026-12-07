import { getEmpresaLabel } from "@/lib/empresaLabels";

// Mês do go-live: o que cada ficha vinha faturando no Sisloc é comparado com o que o TOTVS faturou nele.
// Só entra no "vinha faturando" a ficha cuja última fatura cobria até outubro ou novembro (ativaDesde em diante).
export const GO_LIVE = { start: "2026-11-01", end: "2026-11-30", ativaDesde: "2026-10-01", rotulo: "novembro/2026" };

// Empresa do Sisloc → filial do TOTVS (a mesma tabela usada na migração).
export const FILIAL_TOTVS = { 4: "0101", 7: "0102", 8: "0103", 9: "0104", 11: "0105", 10: "0106", 13: "0108", 12: "0201" };

export const SITUACOES = [
  { id: "sem_faturamento", label: "Sem faturamento no TOTVS", cor: "text-red-400" },
  { id: "a_menos", label: "Faturou a menos", cor: "text-red-300" },
  { id: "a_mais", label: "Faturou a mais", cor: "text-amber-400" },
  { id: "igual", label: "Sem diferença", cor: "text-green-400" },
  { id: "sem_referencia", label: "Sem valor de referência no Sisloc", cor: "text-gray-400" },
  { id: "so_totvs", label: "Só no TOTVS", cor: "text-sky-400" },
  { id: "aguardando", label: "Aguardando extração", cor: "text-gray-500" },
];
export const COM_DIFERENCA = ["sem_faturamento", "a_menos", "a_mais"];

export const CLASSE_FICHA = {
  a_faturar: "Vinha faturando",
  coberta: "Já faturada no Sisloc além do mês",
  parada: "Sem fatura desde antes de outubro",
  sem_fatura: "Nunca faturada no Sisloc",
  encerrada: "Encerrada no mês",
};

// Valor de referência da ficha: a última fatura não complementar gerada no Sisloc até o fim do mês do go-live.
function ficha(f) {
  const doMes = f.faturas.filter((x) => !x.complementar);
  const ref = doMes[doMes.length - 1] || f.fatura_anterior;
  const classe = f.situacao === "encerrada" ? "encerrada" : !ref ? "sem_fatura"
    : ref.dt_fim >= GO_LIVE.end ? "coberta" : !ref.dt_fim || ref.dt_fim < GO_LIVE.ativaDesde ? "parada" : "a_faturar";
  return {
    id: f.cd_controle, numero: f.numero, abertura: f.dt_pedido, encerramento: f.dt_enc_ficha, cobranca: f.cobranca,
    classe, valor: ref?.valor || 0, geracao: ref?.dt_geracao || null, cobreAte: ref?.dt_fim || null, par: null,
  };
}

// Cruza as fichas do Sisloc com os pedidos do TOTVS por cliente dentro da filial (código TOTVS do cliente,
// 8 primeiros dígitos). Com o Cont.Legado na extração, só os projetos importados entram na comparação; os
// demais ficam como feitos direto no TOTVS.
export function conciliar(fichas, extracao) {
  const itens = extracao?.itens || [];
  const temLegado = !!extracao?.temLegado;
  const cobertura = new Map((extracao?.cobertura || []).map((c) => [c.filial, c]));
  const filiais = new Map();
  const filial = (cod) => filiais.get(cod) || filiais.set(cod, { filial: cod, sisloc: "", totvs: cobertura.get(cod)?.nome || "", ...(cobertura.get(cod) || { ref: 0, extraidos: 0, status: "pendente" }) }).get(cod);
  const grupos = new Map();
  const grupo = (fil, cod, nome) => {
    const key = `${fil}|${cod.slice(0, 8)}`;
    return grupos.get(key) || grupos.set(key, { key, filial: fil, cod, nome, fichas: [], projetos: new Map() }).get(key);
  };

  for (const f of fichas) {
    const fil = FILIAL_TOTVS[f.cd_empresa] || `E${f.cd_empresa}`;
    filial(fil).sisloc = getEmpresaLabel(f.cd_empresa, f.nm_empresa);
    grupo(fil, f.cod_totvs || `S${f.cd_pessoa}`, f.nm_pessoa).fichas.push(ficha(f));
  }
  const filiaisDoCliente = new Map();
  for (const i of itens) {
    const fl = filial(i.filial);
    if (!fl.totvs) fl.totvs = i.filialNome;
    if (!cobertura.has(i.filial)) fl.status = "parcial";
    const g = grupo(i.filial, i.cliente, i.nome);
    if (!g.fichas.length) { g.cod = i.cliente; g.nome = i.nome; }
    const num = i.projeto || `sem nº (pedido ${i.pedido})`;
    const p = g.projetos.get(num) || g.projetos.set(num, { numero: num, legado: i.legado, mes: 0, depois: 0, itens: 0, pedidos: new Map(), par: null }).get(num);
    if (i.emissao > GO_LIVE.end) p.depois += i.valor; else p.mes += i.valor;
    p.itens++;
    p.pedidos.set(i.pedido, i.emissao);
    const k = i.cliente.slice(0, 8);
    (filiaisDoCliente.get(k) || filiaisDoCliente.set(k, new Set()).get(k)).add(i.filial);
  }

  const linhas = [...grupos.values()].map((g) => {
    const projetos = [...g.projetos.values()];
    const comparados = temLegado ? projetos.filter((p) => p.legado) : projetos;
    const esperado = g.fichas.reduce((t, f) => t + (f.classe === "a_faturar" ? f.valor : 0), 0);
    const comparado = comparados.reduce((t, p) => t + p.mes, 0);
    const novos = temLegado ? projetos.reduce((t, p) => t + (p.legado ? 0 : p.mes), 0) : 0;
    // Ficha e projeto com o mesmo valor no mês ficam marcados como par: o que sobra é onde está a diferença.
    for (const f of g.fichas) {
      const p = f.classe === "a_faturar" && comparados.find((x) => !x.par && Math.abs(x.mes - f.valor) < 0.01);
      if (p) { f.par = p.numero; p.par = f.numero; }
    }
    const completa = filial(g.filial).status === "concluida";
    const dif = comparado - esperado;
    const situacao = esperado > 0
      ? (comparado === 0 ? (completa ? "sem_faturamento" : "aguardando") : Math.abs(dif) < 0.01 ? "igual" : dif < 0 ? "a_menos" : "a_mais")
      : g.fichas.length ? "sem_referencia" : "so_totvs";
    return {
      key: g.key, filial: g.filial, cod: g.cod.startsWith("S") ? "" : g.cod, nome: g.nome, fichas: g.fichas, projetos,
      abertas: g.fichas.filter((f) => f.classe !== "encerrada").length, esperado, comparado, novos,
      depois: projetos.reduce((t, p) => t + p.depois, 0), dif, situacao, parcial: !completa,
      outrasFiliais: comparado === 0 && esperado > 0 ? [...(filiaisDoCliente.get(g.cod.slice(0, 8)) || [])].filter((x) => x !== g.filial) : [],
    };
  });
  linhas.sort((a, b) => a.dif - b.dif || a.nome.localeCompare(b.nome, "pt-BR"));
  return { linhas, temLegado, filiais: [...filiais.values()].sort((a, b) => a.filial.localeCompare(b.filial)) };
}

// Quantidade de clientes e soma da diferença de uma situação, separando as filiais com extração completa
// (conclusivo) das filiais com extração parcial (provisório).
export function somar(linhas, situacao) {
  const t = { n: 0, valor: 0, nParcial: 0, valorParcial: 0 };
  for (const l of linhas) {
    if (l.situacao !== situacao) continue;
    if (l.parcial) { t.nParcial++; t.valorParcial += l.dif; } else { t.n++; t.valor += l.dif; }
  }
  return t;
}