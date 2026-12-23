// Peças sem patrimônio em clientes (andaimes e escoramento): leitura do que a consulta ao Sisloc devolve.
export const FAMILIAS = [["", "Andaimes e escoramento"], ["ANDAIMES", "Andaimes"], ["ESCORAMENTO", "Escoramento"]];

const comCasas = (n) => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: n, maximumFractionDigits: n });
const TON = { 1: comCasas(1), 2: comCasas(2) };
const KG = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });
export const fmtTon = (kg, casas = 1) => `${TON[casas].format(kg / 1000)} t`;
export const fmtKg = (kg) => `${KG.format(kg)} kg`;
export const fmtDia = (iso) => (iso ? iso.split("-").reverse().join("/") : "data não informada");

// O que se soma em cada nível: peças, quilos, o que está em devolução ainda sem entrada no estoque (em peças e em
// quilos) e as peças de item sem peso no cadastro.
const MEDIDAS = ["pecas", "kg", "pendente", "pendenteKg", "semPeso"];
const novo = () => Object.fromEntries(MEDIDAS.map((m) => [m, 0]));
const somar = (alvo, l) => { for (const m of MEDIDAS) alvo[m] += l[m]; return alvo; };
const obter = (mapa, chave, criar) => mapa.get(chave) || mapa.set(chave, criar()).get(chave);
const doMaisPesado = (mapa) => [...mapa.values()].sort((a, b) => b.kg - a.kg || b.pecas - a.pecas);

// Junta os saldos (um por contrato e item) por cliente, com as peças de cada um, e por grupo de peças dentro da
// família. O que foi enviado a uma unidade do próprio grupo não está em cliente: sai à parte, em "unidades", e não
// entra nos totais. "familia" vazia traz andaimes e escoramento juntos.
export function resumir(dados, familia) {
  const itens = new Map(dados.itens.map((i) => [i.id, i]));
  const contratos = new Map(dados.contratos.map((c) => [c.id, c]));
  const clientes = new Map();
  const grupos = new Map();
  const unidades = new Map();
  const total = novo();
  const emContratos = new Set();
  const comItens = new Set();
  const semPeso = new Set();
  for (const [cdContrato, cdItem, saldo, pendente] of dados.saldos) {
    const item = itens.get(cdItem);
    const contrato = contratos.get(cdContrato);
    if (familia && item.familia !== familia) continue;
    const l = { pecas: saldo, kg: saldo * item.peso, pendente, pendenteKg: pendente * item.peso, semPeso: item.peso > 0 ? 0 : saldo };
    if (contrato.unidade) {
      somar(obter(unidades, contrato.unidade, () => ({ nome: contrato.unidade, ...novo() })), l);
      continue;
    }
    const c = obter(clientes, contrato.cd_pessoa, () => ({ id: contrato.cd_pessoa, nome: contrato.cliente, doc: contrato.doc, contratos: new Set(), itens: new Map(), ...novo() }));
    somar(c, l);
    c.contratos.add(cdContrato);
    somar(obter(c.itens, cdItem, () => ({ item, ...novo() })), l);
    somar(obter(grupos, item.cd_grupo, () => ({ id: item.cd_grupo, nome: item.grupo, familia: item.familia, ...novo() })), l);
    somar(total, l);
    emContratos.add(cdContrato);
    comItens.add(cdItem);
    if (!(item.peso > 0)) semPeso.add(cdItem);
  }
  const lista = doMaisPesado(clientes).map((c, i) => ({ ...c, posicao: i + 1, contratos: c.contratos.size, itens: doMaisPesado(c.itens) }));
  // Toneladas por cliente: a média e a mediana (metade dos clientes tem até esse peso).
  const meio = lista.length >> 1;
  const mediana = !lista.length ? 0 : lista.length % 2 ? lista[meio].kg : (lista[meio - 1].kg + lista[meio].kg) / 2;
  return {
    clientes: lista,
    familias: FAMILIAS.slice(1).map(([id, nome]) => {
      const dela = doMaisPesado(grupos).filter((g) => g.familia === id);
      return { id, nome, grupos: dela, ...dela.reduce(somar, novo()) };
    }).filter((f) => f.grupos.length),
    unidades: doMaisPesado(unidades),
    total: { ...total, clientes: lista.length, contratos: emContratos.size, itens: comItens.size, itensSemPeso: semPeso.size, media: lista.length ? total.kg / lista.length : 0, mediana },
  };
}

// Busca da lista de clientes: nome, CNPJ ou CPF (com ou sem pontuação).
export function casaCliente(c, busca) {
  const q = busca.trim().toLowerCase();
  if (!q) return true;
  const d = /^[\d./\s-]+$/.test(q) ? q.replace(/\D/g, "") : "";
  return c.nome.toLowerCase().includes(q) || (!!d && c.doc.replace(/\D/g, "").includes(d));
}