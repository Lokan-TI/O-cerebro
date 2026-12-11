import { baixar, nomeArquivo, texto } from "@/lib/goLive/excel";
import { COLUNAS_LOCAL } from "@/lib/patrimonioLocal";

const COLUNAS = [
  ["Patrimônio", (a) => a.nr_patrimonio], ["Série", (a) => a.nr_serie], ["Código produto", (a) => a.cd_equipto],
  ["Produto", (a) => a.produto], ["Grupo", (a) => a.grupo], ...COLUNAS_LOCAL,
].map(([titulo, valor]) => [titulo, (a) => texto(valor(a))]);

// Baixa a lista de localização que está na tela, inteira: uma linha por patrimônio, com filtro no cabeçalho.
export const exportPatrimoniosLocalXlsx = (patrimonios) =>
  baixar(nomeArquivo("patrimonios_localizacao"), [{ nome: "Localização", colunas: COLUNAS, linhas: patrimonios }]);