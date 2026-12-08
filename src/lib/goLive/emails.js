// Endereços de um campo de e-mail: separa a lista (; , espaço / | %), tira "mailto:", aspas e ponto final e
// compara em minúsculas.
const partes = (v) => String(v || "").toLowerCase().split(/[;,\s/|%]+/)
  .map((e) => e.replace(/^mailto:/, "").replace(/^["'<]+|["'>.]+$/g, "")).filter(Boolean);
const valido = (e) => /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e) && !e.includes("..");
const enderecos = (v) => [...new Set(partes(v).filter(valido))];

// Compara o E-Mail do projeto no TOTVS com os e-mails do contrato no Sisloc (cobrança e contato da ficha).
export function compararEmail(totvs, ficha) {
  const cobranca = enderecos(ficha.emailCobranca);
  const contato = enderecos(ficha.emailContato);
  const contrato = new Set([...cobranca, ...contato]);
  const lidos = partes(totvs);
  // O campo do TOTVS corta a lista: o endereço cortado conta como o endereço do contrato que começa igual.
  const inteiro = (e) => (valido(e) ? e : e.length >= 4 && [...contrato].find((x) => x.startsWith(e)));
  const meus = [...new Set(lidos.map(inteiro).filter(Boolean))];
  const comuns = meus.filter((e) => contrato.has(e)).length;
  const cobre = (lista) => lista.length > 0 && lista.every((e) => meus.includes(e));
  const resultado = !contrato.size ? "sem_sisloc" : !meus.length ? "invalido" : !comuns ? "diferente"
    : comuns < meus.length ? "parcial" : cobre(cobranca) || cobre(contato) ? "igual" : "faltando";
  return {
    resultado,
    incompleto: resultado !== "invalido" && lidos.some((e) => !valido(e)),
    noCadastro: resultado === "diferente" && enderecos(ficha.emailCadastro).some((e) => meus.includes(e)),
  };
}

// Um par por projeto do TOTVS ligado a uma ficha do Sisloc, com o resultado da comparação de e-mail.
export function paresEmail(linhas) {
  return linhas.flatMap((l) => l.fichas.flatMap((f) => l.projetos.map((p) => (
    { key: `${l.key}|${p.filial}|${p.numero}`, linha: l, ficha: f, projeto: p, ...compararEmail(p.email, f) }
  ))));
}