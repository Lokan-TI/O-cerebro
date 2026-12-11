import { getEmpresaLabel } from "@/lib/empresaLabels";
import { CLASSES_FICHA, COM_DIFERENCA, FILIAL_TOTVS, GO_LIVE, TOLERANCIA } from "./regras";

const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);
const soNumero = (v) => String(v ?? "").replace(/\D/g, "").replace(/^0+/, "");
const igual = (a, b) => Math.abs(a - b) <= TOLERANCIA;
const cod8 = (v) => String(v || "").slice(0, 8);

// Valor de referência da ficha: a última fatura não complementar gerada no Sisloc até o fim do mês do go-live.
// "Antiga" marca a fatura que cobria só até antes de outubro: entra na comparação, mas fica sinalizada.
function ficha(f) {
  const noMes = f.faturas.filter((x) => !x.complementar);
  const ref = noMes[noMes.length - 1] || f.fatura_anterior;
  const classe = f.situacao === "encerrada" ? "encerrada" : noMes.length ? "faturada_sisloc" : !ref ? "sem_fatura"
    : ref.dt_fim >= GO_LIVE.end ? "coberta" : !ref.dt_fim || ref.dt_fim < GO_LIVE.ativaDesde ? "parada" : "a_faturar";
  const temValor = ref?.valor > 0;
  return {
    id: f.cd_controle, numero: f.numero, filial: FILIAL_TOTVS[f.cd_empresa] || `E${f.cd_empresa}`, cod: f.cod_totvs || "", nome: f.nm_pessoa,
    encerrada: f.situacao === "encerrada", encerramento: f.dt_enc_ficha, cobranca: f.cobranca, classe, valor: ref?.valor || 0, temValor,
    geracao: ref?.dt_geracao || null, cobreAte: ref?.dt_fim || null, antiga: temValor && (!ref.dt_fim || ref.dt_fim < GO_LIVE.ativaDesde), projetos: [],
    emailCobranca: f.email_cobranca || "", emailContato: f.email_contato || "", emailCadastro: f.email_cadastro || "",
  };
}

// Uma linha do painel: a ficha do Sisloc (ou nenhuma) com os projetos do TOTVS que trazem o número dela no Cont.Legado.
function linha(f, projetos, dataRef) {
  const ef = projetos.filter((p) => p.status === "Efetivado");
  const esperado = f?.temValor ? f.valor : 0;
  const comparado = soma(ef, "valor");
  const situacao = !f ? "sem_ficha" : !f.temValor ? "sem_valor"
    : ef.length ? (igual(comparado, esperado) ? "igual" : comparado < esperado ? "a_menor" : "a_maior")
    : projetos.length ? "nao_efetivado" : "sem_projeto";
  const comparavel = ["igual", "a_menor", "a_maior"].includes(situacao);
  // Faturado no TOTVS = projeto com fatura no relatório de faturas emitidas (vem de vincularFaturas).
  const nunca = ef.filter((p) => !p.faturas.length);
  const proxFat = nunca.map((p) => p.proxFat).filter(Boolean).sort()[0] || "";
  // Cadastro do contrato no TOTVS: sem projeto, só em digitação/perdido ou efetivado. No efetivado, a fatura
  // emitida diz se ele já foi faturado no TOTVS.
  const faturado = nunca.length < ef.length;
  const cadastro = !f ? null : !projetos.length ? "nao_cadastrado" : !ef.length ? "nao_efetivado" : faturado ? "faturado" : "sem_faturamento";
  return {
    key: f ? `F${f.id}` : `P${projetos[0].filial}|${projetos[0].numero}`, filial: f ? f.filial : projetos[0].filial,
    cod: f ? f.cod : projetos[0].cliente, nome: f ? f.nome : projetos[0].nome, fichas: f ? [f] : [], projetos,
    esperado, comparado, situacao, dif: comparavel ? comparado - esperado : esperado ? -esperado : 0,
    encerrada: !!f?.encerrada, antiga: !!f?.antiga,
    cadastro, parcial: faturado && ef.some((p) => p.semFatura.length),
    ultFat: (ef.length ? ef : projetos).flatMap((p) => p.faturas.map((x) => x.emissao)).sort().pop() || "",
    itensConferem: ["a_menor", "a_maior"].includes(situacao) && igual(soma(ef, "periodo"), esperado),
    naoFaturado: soma(nunca, "valor"), proxFat, vencido: !!proxFat && proxFat < dataRef,
    clienteDiferente: projetos.some((p) => p.outroCliente),
  };
}

// Cruza contrato a contrato: o Cont.Legado do projeto do TOTVS é o número da ficha de locação do Sisloc, dentro
// da filial. Projeto sem Cont.Legado foi feito direto no TOTVS e fica fora da comparação (sai à parte, em
// diretos). Só projeto efetivado conta como valor do TOTVS. Toda ficha do Sisloc com valor faturado entra, aberta
// ou encerrada no mês.
export function conciliar(fichasSisloc, extracao) {
  const dataRef = (extracao?.registro?.created_date || new Date().toISOString()).slice(0, 10);
  const filiais = new Map();
  const filial = (cod) => filiais.get(cod) || filiais.set(cod, { filial: cod, sisloc: "", fichas: 0, importados: 0, novos: 0, novosValor: 0 }).get(cod);
  const todas = [];
  const porChave = new Map();
  const porNumero = new Map();
  for (const bruto of fichasSisloc) {
    const f = ficha(bruto);
    todas.push(f);
    const fl = filial(f.filial);
    fl.sisloc = getEmpresaLabel(bruto.cd_empresa, bruto.nm_empresa);
    fl.fichas++;
    const n = soNumero(f.numero);
    porChave.set(`${f.filial}|${n}`, f);
    (porNumero.get(n) || porNumero.set(n, []).get(n)).push(f);
  }

  const semFicha = [];
  const diretos = [];
  for (const p of extracao?.projetos || []) {
    const fl = filial(p.filial);
    if (!p.legado) { fl.novos++; fl.novosValor += p.valor; diretos.push({ ...linha(null, [p], dataRef), situacao: "direto" }); continue; }
    fl.importados++;
    const n = /^\d+$/.test(p.legado) ? soNumero(p.legado) : "";
    // Ficha da própria filial; se não houver, a ficha de mesmo número e mesmo cliente em outra filial.
    const outras = n ? (porNumero.get(n) || []).filter((f) => f.cod && cod8(f.cod) === cod8(p.cliente)) : [];
    const f = (n && porChave.get(`${p.filial}|${n}`)) || (outras.length === 1 ? outras[0] : null);
    if (f) f.projetos.push({ ...p, outraFilial: f.filial !== p.filial, outroCliente: !!f.cod && cod8(p.cliente) !== cod8(f.cod) }); else semFicha.push(p);
  }

  const ordem = (a, b) => a.dif - b.dif || a.nome.localeCompare(b.nome, "pt-BR");
  const linhas = todas.map((f) => linha(f, f.projetos, dataRef)).concat(semFicha.map((p) => linha(null, [p], dataRef))).sort(ordem);
  // foraDaExtracao: as faturas emitidas cujo projeto não está na extração (vêm de vincularFaturas).
  return { linhas, diretos: diretos.sort(ordem), foraDaExtracao: extracao?.foraDaExtracao || [], temLegado: !!extracao?.temLegado, filiais: [...filiais.values()].sort((a, b) => a.filial.localeCompare(b.filial)) };
}

// Busca do painel: cliente, código do cliente, número da ficha ou do projeto.
export function casaBusca(l, busca) {
  const q = busca.trim().toLowerCase();
  return !q || l.nome.toLowerCase().includes(q) || l.cod.includes(q) || l.fichas.some((f) => String(f.numero).includes(q)) || l.projetos.some((p) => p.numero.includes(q));
}

// Recorte da lista de valores, o mesmo de cada card: uma situação, as situações com diferença ou os contratos com
// projeto efetivado ainda sem faturamento no TOTVS.
export function recorte(linhas, filtro) {
  if (filtro === "todas") return linhas;
  if (filtro === "diferenca") return linhas.filter((l) => COM_DIFERENCA.includes(l.situacao));
  if (filtro === "sem_faturamento") return linhas.filter((l) => l.naoFaturado > 0);
  return linhas.filter((l) => l.situacao === filtro);
}

// Linhas e soma da diferença de uma situação.
export function somar(linhas, situacao) {
  const t = { n: 0, valor: 0 };
  for (const l of linhas) if (l.situacao === situacao) { t.n++; t.valor += l.dif; }
  return t;
}

// Quantidade de fichas e valor da última fatura por classe: toda ficha do mês aparece em uma delas.
export function fichasPorClasse(linhas) {
  const t = Object.fromEntries(CLASSES_FICHA.map((c) => [c.id, { n: 0, valor: 0 }]));
  for (const l of linhas) for (const f of l.fichas) { t[f.classe].n++; t[f.classe].valor += f.valor; }
  return t;
}