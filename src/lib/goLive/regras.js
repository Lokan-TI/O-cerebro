// Mês do go-live: o que cada ficha vinha faturando no Sisloc é comparado com o valor do projeto importado no TOTVS.
// Toda ficha com valor faturado entra; ativaDesde só sinaliza a que tem a última fatura cobrindo até antes de outubro.
export const GO_LIVE = { start: "2026-11-01", end: "2026-11-30", ativaDesde: "2026-10-01", rotulo: "novembro/2026" };

// Diferença de até R$ 1,00 é arredondamento dos itens na importação, não diferença de contrato.
export const TOLERANCIA = 1;

// Empresa do Sisloc → filial do TOTVS (a mesma tabela usada na migração).
export const FILIAL_TOTVS = { 4: "0101", 7: "0102", 8: "0103", 9: "0104", 11: "0105", 10: "0106", 13: "0108", 12: "0201" };

// Situação de cada contrato: a ficha do Sisloc contra o projeto do TOTVS que traz o número dela no Cont.Legado.
// "direto" é o projeto feito direto no TOTVS (sem Cont.Legado): fica fora da comparação e só aparece na lista dele.
export const SITUACOES = [
  { id: "sem_projeto", label: "Sem projeto no TOTVS", cor: "text-red-400" },
  { id: "nao_efetivado", label: "Projeto em digitação ou perdido", cor: "text-red-300" },
  { id: "a_menor", label: "Importado a menor", cor: "text-red-300" },
  { id: "a_maior", label: "Importado a maior", cor: "text-amber-400" },
  { id: "igual", label: "Sem diferença", cor: "text-green-400" },
  { id: "sem_valor", label: "Nunca faturada no Sisloc", cor: "text-gray-400" },
  { id: "sem_ficha", label: "Cont.Legado sem ficha de locação", cor: "text-sky-400" },
  { id: "direto", label: "Feito direto no TOTVS", cor: "text-sky-400" },
];
export const COM_DIFERENCA = ["sem_projeto", "nao_efetivado", "a_menor", "a_maior"];

// Conferência de cadastro: cada contrato do Sisloc (aberto ou encerrado no mês) está no TOTVS? Está efetivado?
// Tem data de último faturamento? As quatro respostas somam todos os contratos do Sisloc.
export const CADASTRO = [
  { id: "nao_cadastrado", label: "Não cadastrado no TOTVS", cor: "text-red-400" },
  { id: "nao_efetivado", label: "Cadastrado, não efetivado", cor: "text-red-300" },
  { id: "sem_faturamento", label: "Efetivado, sem data de último faturamento", cor: "text-amber-400" },
  { id: "faturado", label: "Efetivado, com data de último faturamento", cor: "text-green-400" },
];
export const CADASTRO_PENDENTE = ["nao_cadastrado", "nao_efetivado", "sem_faturamento"];

// Conferência de e-mail: o E-Mail do projeto no TOTVS contra os e-mails do contrato no Sisloc (cobrança e
// contato da ficha). O painel só marca; nada é corrigido. A lista vai do pior resultado ao melhor: o cliente
// fica com o pior entre os projetos dele.
export const EMAILS = [
  { id: "diferente", label: "Nenhum endereço em comum", cor: "text-red-400" },
  { id: "invalido", label: "Sem endereço válido no TOTVS", cor: "text-red-400" },
  { id: "parcial", label: "TOTVS com endereço fora do contrato", cor: "text-amber-400" },
  { id: "faltando", label: "TOTVS com parte dos endereços", cor: "text-amber-300" },
  { id: "igual", label: "Iguais", cor: "text-green-400" },
  { id: "sem_sisloc", label: "Contrato sem e-mail no Sisloc", cor: "text-gray-400" },
];
export const EMAIL_DIVERGENTE = ["diferente", "invalido", "parcial", "faltando"];

// Classe de cada ficha do Sisloc no mês, pela última fatura dela.
export const CLASSES_FICHA = [
  { id: "a_faturar", label: "Vinha faturando" },
  { id: "faturada_sisloc", label: "Faturada no Sisloc no mês" },
  { id: "coberta", label: "Coberta pelo Sisloc até o fim do mês" },
  { id: "parada", label: "Sem fatura desde antes de outubro" },
  { id: "sem_fatura", label: "Nunca faturada no Sisloc" },
  { id: "encerrada", label: "Encerrada no mês" },
];

// Visão por cliente: todos os contratos do cliente no relatório do Sisloc (abertos no fim do mês e encerrados
// nele) contra os projetos efetivados dele no TOTVS. A lista vai do pior ao melhor e toda situação aponta um
// candidato, não uma perda confirmada: as planilhas não dizem se o cliente saiu ou se o contrato ainda não foi
// lançado no TOTVS.
export const CLIENTES = [
  { id: "sem_contrato", label: "Sem contrato no TOTVS", cor: "text-red-400" },
  { id: "nao_efetivado", label: "Só em digitação ou perdido no TOTVS", cor: "text-red-300" },
  { id: "encerrado_sem", label: "Encerrou tudo em novembro, sem contrato efetivado no TOTVS", cor: "text-red-300" },
  { id: "menor_pendente", label: "Valor menor, com contrato aberto a cadastrar ou efetivar", cor: "text-amber-400" },
  { id: "menor", label: "Valor menor, sem contrato aberto a efetivar", cor: "text-amber-300" },
  { id: "igual", label: "Mesmo valor", cor: "text-green-400" },
  { id: "maior", label: "Valor maior", cor: "text-green-400" },
  { id: "sem_valor", label: "Efetivado, nunca faturado no Sisloc", cor: "text-gray-400" },
];
export const CLIENTE_PAROU = ["sem_contrato", "nao_efetivado", "encerrado_sem"];
export const CLIENTE_REDUZIU = ["menor_pendente", "menor"];