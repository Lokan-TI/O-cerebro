// Mês do go-live: o que cada ficha vinha faturando no Sisloc é comparado com o que o TOTVS faturou nele.
// Só conta como "vinha faturando" a ficha cuja última fatura cobria até outubro ou novembro (ativaDesde em diante).
export const GO_LIVE = { start: "2026-11-01", end: "2026-11-30", ativaDesde: "2026-10-01", rotulo: "novembro/2026" };

// Diferença de até R$ 1,00 é arredondamento dos itens na importação, não diferença de contrato.
export const TOLERANCIA = 1;

// Empresa do Sisloc → filial do TOTVS (a mesma tabela usada na migração).
export const FILIAL_TOTVS = { 4: "0101", 7: "0102", 8: "0103", 9: "0104", 11: "0105", 10: "0106", 13: "0108", 12: "0201" };

export const SITUACOES = [
  { id: "sem_faturamento", label: "Sem faturamento no TOTVS", cor: "text-red-400" },
  { id: "a_menos", label: "Faturou a menos", cor: "text-red-300" },
  { id: "faturado_depois", label: "Faturado só depois do mês", cor: "text-amber-300" },
  { id: "a_mais", label: "Faturou a mais", cor: "text-amber-400" },
  { id: "igual", label: "Sem diferença", cor: "text-green-400" },
  { id: "sem_referencia", label: "Sem valor de referência no Sisloc", cor: "text-gray-400" },
  { id: "so_totvs", label: "Só no TOTVS", cor: "text-sky-400" },
  { id: "aguardando", label: "Aguardando extração", cor: "text-gray-500" },
];
export const COM_DIFERENCA = ["sem_faturamento", "a_menos", "faturado_depois", "a_mais"];

// Classe de cada ficha do Sisloc no mês: só "a_faturar" entra no valor comparado com o TOTVS.
export const CLASSES_FICHA = [
  { id: "a_faturar", label: "Vinha faturando" },
  { id: "faturada_sisloc", label: "Faturada no Sisloc no mês" },
  { id: "coberta", label: "Coberta pelo Sisloc até o fim do mês" },
  { id: "parada", label: "Sem fatura desde antes de outubro" },
  { id: "sem_fatura", label: "Nunca faturada no Sisloc" },
  { id: "encerrada", label: "Encerrada no mês" },
];