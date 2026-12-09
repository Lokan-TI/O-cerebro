import { CLIENTES, CLIENTE_PAROU, CLIENTE_REDUZIU, TOLERANCIA } from "./regras";

const VIVAS = ["a_faturar", "faturada_sisloc", "coberta"];
const A_EFETIVAR = ["nao_cadastrado", "nao_efetivado"];
const ORDEM = Object.fromEntries(CLIENTES.map((c, i) => [c.id, i]));
const GRUPOS = { atencao: [...CLIENTE_PAROU, ...CLIENTE_REDUZIU], parou: CLIENTE_PAROU, reduziu: CLIENTE_REDUZIU };
const digitos = (v) => String(v ?? "").replace(/\D/g, "");
const soma = (lista, valor) => lista.reduce((t, x) => t + valor(x), 0);
const distintos = (lista) => [...new Set(lista.filter(Boolean))];

// Documento do projeto do TOTVS, só os dígitos: CNPJ com 14 e CPF com 11 (a célula numérica perde os zeros à esquerda).
export function documento(p) {
  const d = digitos(p.cnpj);
  return d && d.padStart(d.length > 11 ? 14 : 11, "0");
}
// Cliente do projeto: os 8 primeiros dígitos do documento, a mesma regra do código do cliente na planilha do
// Sisloc. Sem documento, vale o código do cliente no TOTVS, que segue essa regra.
export function raiz(p) {
  const d = documento(p);
  return d ? d.slice(0, 8) : /^\d{8}/.test(p.cliente) ? p.cliente.slice(0, 8) : "";
}

function classe(c) {
  if (!c.efetivados) return !c.abertas ? "encerrado_sem" : c.projetos.length ? "nao_efetivado" : "sem_contrato";
  if (!c.valorSisloc) return "sem_valor";
  if (Math.abs(c.dif) <= TOLERANCIA) return "igual";
  return c.dif > 0 ? "maior" : c.aEfetivar ? "menor_pendente" : "menor";
}

// Um cliente por linha: todos os contratos dele no relatório do Sisloc (abertos no fim do mês e encerrados nele)
// contra os contratos dele no TOTVS, que são os projetos com o documento dele e os ligados aos contratos dele
// pelo Cont.Legado. Sisloc = última fatura de cada contrato, o mesmo valor da comparação contrato a contrato;
// TOTVS = Val. Projeto dos projetos efetivados, importados ou feitos direto. O contrato encerrado no mês entra
// dos dois lados: o que foi importado segue no TOTVS e o que não tem projeto efetivado é negócio que acabou.
// "vivas" são os contratos abertos com fatura de outubro para cá e "docs", os documentos do próprio cliente
// achados no TOTVS. Cliente que só aparece no TOTVS fica de fora. "linhas" e "diretos" vêm de conciliar().
export function porCliente(linhas, diretos) {
  const porRaiz = new Map();
  for (const p of [...linhas, ...diretos].flatMap((l) => l.projetos)) {
    const k = raiz(p);
    if (k) (porRaiz.get(k) || porRaiz.set(k, []).get(k)).push(p);
  }
  const grupos = new Map();
  for (const l of linhas) {
    if (!l.fichas.length) continue;
    // Contrato sem documento do cliente: o cliente é reconhecido só pelo nome.
    const k = l.cod.slice(0, 8) || `N:${l.nome}`;
    (grupos.get(k) || grupos.set(k, { key: k, raiz: l.cod.slice(0, 8), linhas: [] }).get(k)).linhas.push(l);
  }
  return [...grupos.values()].map((g) => {
    const projetos = [...new Set([...(porRaiz.get(g.raiz) || []), ...g.linhas.flatMap((l) => l.projetos)])];
    const efetivados = projetos.filter((p) => p.status === "Efetivado");
    const feitosDireto = efetivados.filter((p) => !p.legado);
    const abertas = g.linhas.filter((l) => !l.encerrada);
    const vivas = abertas.filter((l) => VIVAS.includes(l.fichas[0].classe));
    const c = {
      ...g, nomes: distintos(g.linhas.map((l) => l.nome)), docs: distintos(projetos.map(documento)).filter((d) => d.startsWith(g.raiz)).sort(),
      filiais: distintos([...g.linhas, ...projetos].map((x) => x.filial)).sort(), projetos,
      abertas: abertas.length, encerradas: g.linhas.length - abertas.length, aEfetivar: abertas.filter((l) => A_EFETIVAR.includes(l.cadastro)).length,
      valorSisloc: soma(g.linhas, (l) => l.esperado), vivas: vivas.length, valorVivo: soma(vivas, (l) => l.esperado),
      efetivados: efetivados.length, valorTotvs: soma(efetivados, (p) => p.valor),
      feitosDireto: feitosDireto.length, valorDireto: soma(feitosDireto, (p) => p.valor),
    };
    c.nome = c.nomes[0];
    c.dif = c.valorTotvs - c.valorSisloc;
    c.classe = classe(c);
    return c;
  }).sort((a, b) => ORDEM[a.classe] - ORDEM[b.classe] || a.dif - b.dif || a.nome.localeCompare(b.nome, "pt-BR"));
}

// Recorte da lista de clientes, o mesmo de cada card: todos, um grupo (podem ter parado, podem ter reduzido ou
// os dois) ou uma situação.
export function recorteClientes(clientes, filtro) {
  if (filtro === "todos") return clientes;
  const classes = GRUPOS[filtro] || [filtro];
  return clientes.filter((c) => classes.includes(c.classe));
}

// Busca da lista de clientes: nome, CNPJ ou CPF (com ou sem pontuação), número da ficha ou do projeto.
export function casaCliente(c, busca) {
  const q = busca.trim().toLowerCase();
  if (!q) return true;
  const d = /^[\d./\s-]+$/.test(q) ? digitos(q) : "";
  return c.nomes.some((n) => n.toLowerCase().includes(q)) || (!!d && (c.raiz.includes(d) || c.projetos.some((p) => documento(p).includes(d))))
    || c.linhas.some((l) => String(l.fichas[0].numero).includes(q)) || c.projetos.some((p) => p.numero.includes(q));
}