import { EMAILS } from "./regras";

// Endereços de um campo de e-mail: a lista separada por ; , espaço / | ou %, comparada em minúsculas.
const partes = (v) => String(v || "").toLowerCase().split(/[;,\s/|%]+/).filter(Boolean);
const valido = (e) => /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e) && !e.includes("..");
const enderecos = (v) => [...new Set(partes(v).filter(valido))];
const ORDEM = Object.fromEntries(EMAILS.map((e, i) => [e.id, i]));

// Compara o E-Mail do projeto no TOTVS com os e-mails do contrato no Sisloc (cobrança e contato da ficha).
export function compararEmail(totvs, ficha) {
  const cobranca = enderecos(ficha.emailCobranca);
  const contato = enderecos(ficha.emailContato);
  const contrato = new Set([...cobranca, ...contato]);
  const lidos = partes(totvs);
  const cortado = lidos.some((e) => !valido(e));
  // O campo do TOTVS corta a lista: o endereço cortado conta como o endereço do contrato que começa igual.
  const inteiro = (e) => (valido(e) ? e : e.length >= 4 && [...contrato].find((x) => x.startsWith(e)));
  const meus = [...new Set(lidos.map(inteiro).filter(Boolean))];
  const comuns = meus.filter((e) => contrato.has(e)).length;
  const cobre = (lista) => lista.length > 0 && lista.every((e) => meus.includes(e));
  const resultado = !meus.length ? "invalido" : !contrato.size ? "sem_sisloc" : !comuns ? "diferente"
    : comuns < meus.length ? "parcial" : !cortado && (cobre(cobranca) || cobre(contato)) ? "igual" : "faltando";
  return {
    resultado,
    incompleto: cortado && resultado !== "invalido",
    noCadastro: resultado === "diferente" && enderecos(ficha.emailCadastro).some((e) => meus.includes(e)),
  };
}

// Um par por projeto do TOTVS ligado a uma ficha do Sisloc, com o resultado da comparação de e-mail.
export function paresEmail(linhas) {
  return linhas.flatMap((l) => l.fichas.flatMap((f) => l.projetos.map((p) => (
    { key: `${l.key}|${p.filial}|${p.numero}`, linha: l, ficha: f, projeto: p, ...compararEmail(p.email, f) }
  ))));
}

// Um cliente por linha, com os projetos dele e o pior resultado entre eles (EMAILS vai do pior ao melhor).
export function clientesEmail(pares) {
  const mapa = new Map();
  for (const p of pares) {
    const k = `${p.linha.cod}|${p.linha.nome}`;
    (mapa.get(k) || mapa.set(k, { key: k, cod: p.linha.cod, nome: p.linha.nome, pares: [] }).get(k)).pares.push(p);
  }
  const clientes = [...mapa.values()].map((c) => ({ ...c, resultado: EMAILS.find((e) => c.pares.some((p) => p.resultado === e.id)).id }));
  return clientes.sort((a, b) => ORDEM[a.resultado] - ORDEM[b.resultado] || a.nome.localeCompare(b.nome, "pt-BR"));
}