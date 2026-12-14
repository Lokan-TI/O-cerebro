import { documento, raiz } from "./clientes";

const soma = (lista, valor) => lista.reduce((t, x) => t + valor(x), 0);
const distintos = (lista) => [...new Set(lista.filter(Boolean))];
const ultima = (datas) => datas.sort().pop() || "";
const digitos = (v) => String(v ?? "").replace(/\D/g, "");
const porValor = (a, b) => b.fatValor - a.fatValor || a.nome.localeCompare(b.nome, "pt-BR");
// Cliente do projeto: os 8 primeiros dígitos do documento, a regra da aba Clientes. Sem documento, o nome; sem
// nome, o projeto fica sozinho.
const chave = (p) => raiz(p) || (p.nome ? `N:${p.nome}` : `P:${p.filial}|${p.numero}`);
// Data dentro do período, as duas pontas inclusive. Sem período entra tudo; com período, o que não tem data sai.
const noPeriodo = (dia, { de, ate }) => (!de && !ate) || (!!dia && (!de || dia >= de) && (!ate || dia <= ate));
// Quantas faturas diferentes os projetos têm no período (a fatura que cobre dois projetos conta uma vez).
export const contarFaturas = (projetos) => new Set(projetos.flatMap((p) => p.fatFaturas.map((f) => `${p.filial}|${f.numero}`))).size;
// O projeto com as faturas dele emitidas no período: quantos itens elas trazem, quanto somam e a última emissão.
// Sem fatura no período, não há o que mostrar.
function faturadoNoPeriodo(p, periodo) {
  const fat = p.faturas.filter((f) => noPeriodo(f.emissao, periodo));
  return fat.length ? { ...p, fatFaturas: fat, fatItens: soma(fat, (f) => f.itens), fatValor: soma(fat, (f) => f.valor), fatAte: ultima(fat.map((f) => f.emissao)) } : null;
}

// Indicadores do TOTVS, no período pedido e na filial do projeto. O faturado vem do relatório de faturas emitidas,
// ligado a cada projeto da extração pela filial e pelo número dele: vale a data de emissão e o valor da fatura.
// - naoEfetivados: os projetos com status diferente de Efetivado, pelo Val. Projeto. No período vale a data de
//   inclusão do projeto.
// - efetivados: os projetos com status Efetivado e fatura emitida no período, do maior faturado ao menor: são os
//   contratos ativos gerando receita. semFaturamento conta os outros efetivados da filial.
// - clientes: o faturado, que é o desses efetivados: um por cliente, pela soma das faturas emitidas no período.
// - comOutroStatus: os projetos com fatura emitida no período e status diferente de Efetivado (em digitação ou
//   perdidos). Ficam fora dos efetivados e do faturado e saem na lista de auditoria.
// - foraDaExtracao: as faturas do período cujo projeto não está na extração (não há status para conferir).
// - naoFaturados: os projetos com status Efetivado ainda não faturados, do maior valor ao menor: os que não têm
//   nenhuma fatura emitida e os que têm item de valor fora das faturas ("pend", pelo Vr.Base). Não há data para
//   comparar: a lista não segue o período.
// Cliente legado é o que tem contrato no relatório do Sisloc ou projeto com Cont.Legado, em qualquer filial; o
// faturado dele se divide em contratos migrados (com Cont.Legado) e feitos direto no TOTVS. Cada projeto faturado
// leva "compativel": o Cont.Legado dele é o número de um contrato do relatório do Sisloc. "dados" vem de conciliar().
export function indicadores({ linhas, diretos, foraDaExtracao: semProjeto }, filial, periodo) {
  const todos = [...linhas, ...diretos].flatMap((l) => l.projetos);
  const legados = new Set([...linhas.filter((l) => l.fichas.length).map((l) => l.cod.slice(0, 8)), ...todos.filter((p) => p.legado).map(chave)].filter(Boolean));
  const compativeis = new Set(linhas.filter((l) => l.fichas.length).flatMap((l) => l.projetos));
  const daFilial = todos.filter((p) => !filial || p.filial === filial);
  const naoEfetivados = daFilial.filter((p) => p.status !== "Efetivado" && noPeriodo(p.inclusao, periodo))
    .sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR"));

  const grupos = new Map();
  const comOutroStatus = [];
  for (const p of daFilial) {
    const fat = faturadoNoPeriodo(p, periodo);
    if (!fat) continue;
    const faturado = { ...fat, compativel: compativeis.has(p) };
    if (p.status !== "Efetivado") { comOutroStatus.push(faturado); continue; }
    const k = chave(p);
    const g = grupos.get(k) || grupos.set(k, { key: k, raiz: raiz(p), legado: legados.has(k), projetos: [] }).get(k);
    g.projetos.push(faturado);
  }
  const clientes = [...grupos.values()].map((g) => {
    const nomes = distintos(g.projetos.map((p) => p.nome));
    const valorDe = (teste) => soma(g.projetos.filter(teste), (p) => p.fatValor);
    return {
      ...g, nomes, nome: nomes[0] || "Sem cliente informado", docs: distintos(g.projetos.map(documento)).sort(),
      filiais: distintos(g.projetos.map((p) => p.filial)).sort(), faturas: contarFaturas(g.projetos), ate: ultima(g.projetos.map((p) => p.fatAte)),
      valor: valorDe(() => true), migrado: valorDe((p) => p.legado), direto: valorDe((p) => !p.legado),
    };
  }).sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR"));
  const efetivados = clientes.flatMap((c) => c.projetos).sort(porValor);
  const semFaturamento = daFilial.filter((p) => p.status === "Efetivado").length - efetivados.length;
  const foraDaExtracao = semProjeto.filter((p) => !filial || p.filial === filial).map((p) => faturadoNoPeriodo(p, periodo)).filter(Boolean).sort(porValor);
  const naoFaturados = daFilial.filter((p) => p.status === "Efetivado" && (p.semFatura.length || !p.faturas.length))
    .map((p) => ({ ...p, pend: p.semFatura, pendValor: soma(p.semFatura, (i) => i.valor), pendProx: p.semFatura.map((i) => i.prox).filter(Boolean).sort()[0] || "" }))
    .sort((a, b) => b.pendValor - a.pendValor || a.nome.localeCompare(b.nome, "pt-BR"));
  // alcance: quanto do que há na filial o período cobre. As faturas emitidas (cada uma conta uma vez) com as que
  // caem no período, a primeira e a última emissão delas e os não efetivados sem olhar o período.
  const emitidas = new Map([...daFilial, ...semProjeto.filter((p) => !filial || p.filial === filial)].flatMap((p) => p.faturas.map((f) => [`${p.filial}|${f.numero}`, f.emissao])));
  const emissoes = [...emitidas.values()].filter(Boolean).sort();
  const alcance = {
    faturas: emitidas.size, noPeriodo: [...emitidas.values()].filter((d) => noPeriodo(d, periodo)).length,
    naoEfetivados: daFilial.filter((p) => p.status !== "Efetivado").length, de: emissoes[0] || "", ate: emissoes[emissoes.length - 1] || "",
  };
  return { naoEfetivados, efetivados, comOutroStatus: comOutroStatus.sort(porValor), foraDaExtracao, semFaturamento, naoFaturados, clientes, alcance };
}

// Busca das listas dos indicadores (clientes com faturamento e contratos): nome, CNPJ ou CPF (com ou sem
// pontuação), código do cliente, número do projeto ou do Cont.Legado.
export function casaIndicador(x, busca) {
  const q = busca.trim().toLowerCase();
  if (!q) return true;
  const d = /^[\d./\s-]+$/.test(q) ? digitos(q) : "";
  return (x.projetos || [x]).some((p) => p.nome.toLowerCase().includes(q) || p.numero.includes(q) || p.legado.toLowerCase().includes(q)
    || (!!d && (documento(p).includes(d) || p.cliente.includes(d))));
}