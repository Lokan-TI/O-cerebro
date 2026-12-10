import { fmtDoc } from "@/lib/erpFormat";
import { documento } from "./clientes";
import { CAMPOS_EMAIL, cadastrosEmail } from "./emails";
import { baixar, nomeArquivo, numero, texto } from "./excel";
import { EMAILS, EMAIL_DIVERGENTE } from "./regras";

// A conferência de e-mail em Excel, para corrigir no TOTVS projeto por projeto e cadastro por cadastro. O cadastro
// do cliente no TOTVS é o código com a loja, como estão na extração. Cada coluna é [título, registro => célula].
const ROTULO = Object.fromEntries(EMAILS.map((e) => [e.id, e.label]));
const doc = (p) => fmtDoc(documento(p.projeto));
// O que a tela avisa ao abrir o cliente.
const observacao = (p) => [
  p.incompleto && "Endereço cortado ou inválido no TOTVS",
  p.noCadastro && "Igual ao cadastro do cliente no Sisloc",
  p.projeto.outroCliente && `Cliente diferente do contrato no Sisloc: ${p.linha.nome} (${p.linha.cod})`,
  p.projeto.outraFilial && `Contrato do Sisloc na filial ${p.linha.filial}`,
].filter(Boolean).join(" · ");
// Os valores diferentes de um campo entre os projetos do cadastro (sem contar maiúsculas e minúsculas), na mesma célula.
const todos = (valor) => (c) => texto([...new Map(c.pares.map(valor).filter(Boolean).map((v) => [v.toLowerCase(), v])).values()].join(" | "));

// Um projeto do TOTVS por linha, com o e-mail dele ao lado dos e-mails do contrato no Sisloc.
const PROJETOS = [
  ["Resultado", (p) => texto(ROTULO[p.resultado])], ["Filial", (p) => texto(p.projeto.filial)], ["Projeto", (p) => texto(p.projeto.numero)], ["Status", (p) => texto(p.projeto.status)],
  ["Cód. cliente TOTVS", (p) => texto(p.projeto.cliente)], ["Loja", (p) => texto(p.projeto.loja)], ["Cliente", (p) => texto(p.projeto.nome)], ["CNPJ / CPF", (p) => texto(doc(p))],
  ["Ficha Sisloc", (p) => texto(p.ficha.numero)], ...CAMPOS_EMAIL.map(([titulo, valor]) => [titulo, (p) => texto(valor(p))]), ["Observação", (p) => texto(observacao(p))],
];

// Um cadastro do TOTVS por linha, com os projetos dele e o pior resultado entre eles. O número do projeto se
// repete entre as filiais: cada um sai com a filial dele.
const CADASTROS = [
  ["Cód. cliente TOTVS", (c) => texto(c.cod)], ["Loja", (c) => texto(c.loja)], ["Cliente", todos((p) => p.projeto.nome)], ["CNPJ / CPF", todos(doc)],
  ["Resultado", (c) => texto(ROTULO[c.resultado])], ["Projetos", (c) => numero(c.pares.length)], ["Projetos com divergência", (c) => numero(c.pares.filter((p) => EMAIL_DIVERGENTE.includes(p.resultado)).length)],
  ["Projetos (filial e nº)", (c) => texto(c.pares.map((p) => `${p.projeto.filial} ${p.projeto.numero}`).join(", "))], ...CAMPOS_EMAIL.map(([titulo, valor]) => [titulo, todos(valor)]),
];

// As tabelas do Excel, uma por aba, com todos os projetos dos clientes da lista.
export function tabelasEmails(clientes) {
  const pares = clientes.flatMap((c) => c.pares);
  return [{ nome: "Projetos", colunas: PROJETOS, linhas: pares }, { nome: "Cadastros", colunas: CADASTROS, linhas: cadastrosEmail(pares) }];
}

// Baixa a lista aberta inteira (todos os clientes dela, não só os que a tela mostra), no resultado, na filial e na
// busca que estão valendo.
export const exportarEmails = (clientes, filtro, filial) => baixar(nomeArquivo(`emails_${filtro}`, filial), tabelasEmails(clientes));