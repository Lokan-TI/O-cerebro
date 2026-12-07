import { getEmpresaLabel } from "@/lib/empresaLabels";
import { CLASSES_FICHA, FILIAL_TOTVS, GO_LIVE, TOLERANCIA } from "./regras";

const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);

// Valor de referência da ficha: a última fatura não complementar gerada no Sisloc até o fim do mês do go-live.
// Ficha com fatura gerada no próprio Sisloc dentro do mês já teve o mês faturado lá.
function ficha(f) {
  const noMes = f.faturas.filter((x) => !x.complementar);
  const ref = noMes[noMes.length - 1] || f.fatura_anterior;
  const classe = f.situacao === "encerrada" ? "encerrada" : noMes.length ? "faturada_sisloc" : !ref ? "sem_fatura"
    : ref.dt_fim >= GO_LIVE.end ? "coberta" : !ref.dt_fim || ref.dt_fim < GO_LIVE.ativaDesde ? "parada" : "a_faturar";
  return {
    id: f.cd_controle, numero: f.numero, encerramento: f.dt_enc_ficha, cobranca: f.cobranca, classe,
    valor: ref?.valor || 0, geracao: ref?.dt_geracao || null, cobreAte: ref?.dt_fim || null, par: null,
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
  const filial = (cod) => filiais.get(cod) || filiais.set(cod, { filial: cod, sisloc: "", totvs: "", ref: 0, extraidos: 0, status: "pendente", ...cobertura.get(cod) }).get(cod);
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
    const p = g.projetos.get(num) || g.projetos.set(num, { numero: num, legado: i.legado, mes: 0, depois: 0, pedidos: new Map(), par: null }).get(num);
    if (i.emissao > GO_LIVE.end) p.depois += i.valor; else p.mes += i.valor;
    p.pedidos.set(i.pedido, i.emissao);
    const k = i.cliente.slice(0, 8);
    (filiaisDoCliente.get(k) || filiaisDoCliente.set(k, new Set()).get(k)).add(i.filial);
  }

  const linhas = [...grupos.values()].map((g) => {
    const projetos = [...g.projetos.values()];
    const comparados = temLegado ? projetos.filter((p) => p.legado) : projetos;
    const esperado = soma(g.fichas.filter((f) => f.classe === "a_faturar"), "valor");
    const comparado = soma(comparados, "mes");
    const depois = soma(comparados, "depois");
    // Ficha e projeto com o mesmo valor no mês ficam marcados como par: o que sobra é onde está a diferença.
    for (const f of g.fichas) {
      const p = f.classe === "a_faturar" && comparados.find((x) => !x.par && Math.abs(x.mes - f.valor) <= TOLERANCIA);
      if (p) { f.par = p.numero; p.par = f.numero; }
    }
    const completa = filial(g.filial).status === "concluida";
    const dif = comparado - esperado;
    const situacao = esperado > 0
      ? (comparado > 0 ? (Math.abs(dif) <= TOLERANCIA ? "igual" : dif < 0 ? "a_menos" : "a_mais") : depois > 0 ? "faturado_depois" : completa ? "sem_faturamento" : "aguardando")
      : g.fichas.length ? "sem_referencia" : "so_totvs";
    return {
      key: g.key, filial: g.filial, cod: g.cod.startsWith("S") ? "" : g.cod, nome: g.nome, fichas: g.fichas, projetos,
      abertas: g.fichas.filter((f) => f.classe !== "encerrada").length, esperado, comparado, depois, dif, situacao, parcial: !completa,
      novos: temLegado ? soma(projetos.filter((p) => !p.legado), "mes") : 0,
      outrasFiliais: comparado === 0 && esperado > 0 ? [...(filiaisDoCliente.get(g.cod.slice(0, 8)) || [])].filter((x) => x !== g.filial) : [],
    };
  });
  linhas.sort((a, b) => a.dif - b.dif || a.nome.localeCompare(b.nome, "pt-BR"));
  return { linhas, temLegado, filiais: [...filiais.values()].sort((a, b) => a.filial.localeCompare(b.filial)) };
}

// Clientes e soma da diferença de uma situação, separando as filiais com extração completa (conclusivo) das
// filiais com extração parcial ou sem extração (provisório).
export function somar(linhas, situacao) {
  const t = { n: 0, valor: 0, nParcial: 0, valorParcial: 0 };
  for (const l of linhas) {
    if (l.situacao !== situacao) continue;
    if (l.parcial) { t.nParcial++; t.valorParcial += l.dif; } else { t.n++; t.valor += l.dif; }
  }
  return t;
}

// Quantidade de fichas e valor da última fatura por classe: toda ficha do mês aparece em uma delas.
export function fichasPorClasse(linhas) {
  const t = Object.fromEntries(CLASSES_FICHA.map((c) => [c.id, { n: 0, valor: 0 }]));
  for (const l of linhas) for (const f of l.fichas) { t[f.classe].n++; t[f.classe].valor += f.valor; }
  return t;
}