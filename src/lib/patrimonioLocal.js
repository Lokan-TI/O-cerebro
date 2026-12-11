import { getEmpresaLabel } from "@/lib/empresaLabels";

// Onde está cada patrimônio: a situação, a empresa, a obra e o contrato que o Sisloc guarda para ele.
const semAcento = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// A empresa com o nome que o ERP da base dá a ela; sem esse nome, vale o rótulo do Cérebro.
export const empresaDe = (a) => a.nm_empresa || (a.cd_empresa ? getEmpresaLabel(a.cd_empresa) : "");

// As empresas de uma lista de patrimônios, em ordem de nome: [código, nome].
export const empresasDe = (patrimonios) =>
  [...new Map(patrimonios.filter((a) => a.cd_empresa).map((a) => [a.cd_empresa, empresaDe(a)]))].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));

// Localização física em uma linha: logradouro com número e complemento, bairro, cidade/UF e CEP.
export const enderecoDe = (a) =>
  [a.endereco, a.bairro, [a.cidade, a.uf].filter(Boolean).join("/"), a.cep && `CEP ${a.cep}`].filter(Boolean).join(" · ");

// Cor da situação: locado, disponível, parado para algum serviço e, nas demais, fora da frota em uso.
export function corStatus(status) {
  const s = semAcento(status);
  if (s.startsWith("locado")) return "text-emerald-400";
  if (s.startsWith("disponivel")) return "text-sky-300";
  if (/manutenc|inspec|defeito|transito/.test(s)) return "text-amber-300";
  return "text-gray-500";
}

const BUSCA = ["nr_patrimonio", "nr_serie", "produto", "codigo", "status", "pessoa", "obra", "endereco", "bairro", "cidade", "contrato_atual", "os", "referencia"];
export function casaPatrimonio(a, busca) {
  const q = semAcento(busca).trim();
  return !q || BUSCA.some((campo) => semAcento(a[campo]).includes(q));
}

// As colunas da localização no Excel, na ordem em que saem: [título, patrimônio => valor].
export const COLUNAS_LOCAL = [
  ["Status", (a) => a.status],
  ["Empresa", empresaDe],
  ["Almoxarifado", (a) => a.almoxarifado],
  ["Obra", (a) => a.obra],
  ["Endereço", (a) => a.endereco],
  ["Bairro", (a) => a.bairro],
  ["Cidade", (a) => a.cidade],
  ["UF", (a) => a.uf],
  ["CEP", (a) => a.cep],
  ["Contrato", (a) => a.contrato_atual],
  ["Cliente", (a) => a.pessoa],
  ["OS", (a) => a.os],
  ["Referência", (a) => a.referencia],
];