import { format } from "date-fns";
import { fmtDoc } from "@/lib/erpFormat";
import { documento } from "./clientes";
import { baixar, data, numero, reais, texto } from "./excel";

// As listas dos indicadores do TOTVS em Excel, para conferir contrato por contrato. As colunas são as da tela,
// com a contagem "x de y" aberta em duas colunas de número. Cada coluna é [título, registro => célula].
const FILIAL = ["Filial", (p) => texto(p.filial)];
const PROJETO = ["Projeto", (p) => texto(p.numero)];
const LEGADO = ["Cont.Legado", (p) => texto(p.legado || "Feito direto")];
const STATUS = ["Status", (p) => texto(p.status)];
const CLIENTE = ["Cliente", (p) => texto(p.nome)];
const DOC = ["CNPJ / CPF", (p) => texto(fmtDoc(documento(p)))];
const ITENS_PROJETO = ["Itens do projeto", (p) => numero(p.itens)];

const NAO_EFETIVADOS = [FILIAL, PROJETO, LEGADO, STATUS, ["Inclusão", (p) => data(p.inclusao)], CLIENTE, DOC, ["Itens", (p) => numero(p.itens)], ["Val. Projeto", (p) => reais(p.valor)]];
const FATURADOS = [FILIAL, PROJETO, LEGADO, STATUS, CLIENTE, DOC, ["Itens faturados", (p) => numero(p.fatItens)], ITENS_PROJETO, ["Faturado até", (p) => data(p.fatAte)], ["Faturado", (p) => reais(p.fatValor)]];
const A_FATURAR = [PROJETO, FILIAL, LEGADO, CLIENTE, DOC, ["Situação", (p) => texto(p.faturados ? "Faturado em parte" : "Não faturado")], ["Itens sem faturar", (p) => numero(p.pend.length)], ITENS_PROJETO,
  ["Próximo faturamento", (p) => data(p.pendProx)], ["A faturar", (p) => reais(p.pendValor)]];
// Os itens sem data de último faturamento que a tela abre ao clicar no contrato: um por linha, com o contrato dele.
const ITENS = [PROJETO, FILIAL, CLIENTE, ["Produto", (x) => texto(x.item.produto)], ["Equipamento", (x) => texto(x.item.equipamento)], ["Tipo de serviço", (x) => texto(x.item.tipo)], ["Quantidade", (x) => numero(x.item.qtd)],
  ["Início", (x) => data(x.item.inicio)], ["Próximo faturamento", (x) => data(x.item.prox)], ["A faturar", (x) => reais(x.item.valor)]];
// O cliente sai com todos os nomes e documentos que a tela resume em "(+n)".
const CLIENTES = [["Cliente", (c) => texto(c.nomes.join(" | ") || c.nome)], ["CNPJ / CPF", (c) => texto(c.docs.length ? c.docs.map(fmtDoc).join(" | ") : c.raiz)], ["Origem", (c) => texto(c.legado ? "Legado" : "Novo")],
  ["Filial", (c) => texto(c.filiais.join(", "))], ["Contratos faturados", (c) => numero(c.projetos.length)], ["Feitos direto no TOTVS", (c) => numero(c.projetos.filter((p) => !p.legado).length)],
  ["Itens", (c) => numero(c.itens)], ["Faturado até", (c) => data(c.ate)], ["Faturado", (c) => reais(c.valor)]];

const contratos = (arquivo) => ({ arquivo, tabelas: (l) => [{ nome: "Efetivados com faturamento", colunas: FATURADOS, linhas: l }] });
// O faturado por cliente leva também, na segunda aba, os contratos de cada cliente da lista.
const clientes = (arquivo) => ({ arquivo, tabelas: (l) => [{ nome: "Faturado por cliente", colunas: CLIENTES, linhas: l }, { nome: "Contratos faturados", colunas: FATURADOS, linhas: l.flatMap((c) => c.projetos) }] });

// O Excel de cada lista: o nome do arquivo e as tabelas dele, uma por aba.
const LISTAS = {
  nao_efetivados: { arquivo: "nao_efetivados", tabelas: (l) => [{ nome: "Não efetivados", colunas: NAO_EFETIVADOS, linhas: l }] },
  efetivados: contratos("efetivados_com_faturamento"),
  com_legado: contratos("efetivados_com_cont_legado"),
  sem_legado: contratos("efetivados_sem_cont_legado"),
  a_faturar: { arquivo: "ainda_nao_faturados", tabelas: (l) => [{ nome: "Ainda não faturados", colunas: A_FATURAR, linhas: l }, { nome: "Itens sem faturar", colunas: ITENS, linhas: l.flatMap((p) => p.pend.map((item) => ({ ...p, item }))) }] },
  faturado: clientes("faturado_por_cliente"),
  legado: clientes("faturado_por_cliente_legado"),
};

export const tabelasIndicador = (lista, linhas) => LISTAS[lista].tabelas(linhas);
export const arquivoIndicador = (lista, filial) => `totvs_${LISTAS[lista].arquivo}${filial ? `_filial_${filial}` : ""}_${format(new Date(), "yyyy-MM-dd")}.xlsx`;

// Baixa a lista aberta inteira (todas as linhas dela, não só as que a tela mostra), no recorte de filial, período
// e busca que está valendo.
export const exportarIndicador = (lista, linhas, filial) => baixar(arquivoIndicador(lista, filial), tabelasIndicador(lista, linhas));