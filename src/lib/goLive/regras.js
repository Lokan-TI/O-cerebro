// Mês do go-live: o que cada ficha vinha faturando no Sisloc é comparado com o valor do projeto importado no TOTVS.
// Só serve de base a ficha cuja última fatura cobria até outubro ou depois (ativaDesde em diante).
export const GO_LIVE = { start: "2026-11-01", end: "2026-11-30", ativaDesde: "2026-10-01", rotulo: "novembro/2026" };

// Diferença de até R$ 1,00 é arredondamento dos itens na importação, não diferença de contrato.
export const TOLERANCIA = 1;

// Empresa do Sisloc → filial do TOTVS (a mesma tabela usada na migração).
export const FILIAL_TOTVS = { 4: "0101", 7: "0102", 8: "0103", 9: "0104", 11: "0105", 10: "0106", 13: "0108", 12: "0201" };

// Situação de cada contrato: a ficha do Sisloc contra o projeto do TOTVS que traz o número dela no Cont.Legado.
export const SITUACOES = [
  { id: "sem_projeto", label: "Sem projeto no TOTVS", cor: "text-red-400" },
  { id: "nao_efetivado", label: "Projeto em digitação ou perdido", cor: "text-red-300" },
  { id: "a_menor", label: "Importado a menor", cor: "text-red-300" },
  { id: "a_maior", label: "Importado a maior", cor: "text-amber-400" },
  { id: "igual", label: "Sem diferença", cor: "text-green-400" },
  { id: "sem_referencia", label: "Sem fatura recente no Sisloc", cor: "text-gray-400" },
  { id: "encerrada", label: "Encerrada no mês, sem projeto", cor: "text-gray-500" },
  { id: "sem_ficha", label: "Cont.Legado sem ficha de locação", cor: "text-sky-400" },
];
export const COM_DIFERENCA = ["sem_projeto", "nao_efetivado", "a_menor", "a_maior"];

// Classe de cada ficha do Sisloc no mês, pela última fatura dela.
export const CLASSES_FICHA = [
  { id: "a_faturar", label: "Vinha faturando" },
  { id: "faturada_sisloc", label: "Faturada no Sisloc no mês" },
  { id: "coberta", label: "Coberta pelo Sisloc até o fim do mês" },
  { id: "parada", label: "Sem fatura desde antes de outubro" },
  { id: "sem_fatura", label: "Nunca faturada no Sisloc" },
  { id: "encerrada", label: "Encerrada no mês" },
];