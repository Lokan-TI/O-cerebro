import { memo } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { CADASTRO } from "@/lib/goLive/regras";
import ConciliacaoDetalhe from "./ConciliacaoDetalhe";

const RESULTADO = Object.fromEntries(CADASTRO.map((c) => [c.id, c]));
const marca = "text-amber-500/80 text-xs ml-1";
const CLASSE = { situacao_ficha: "text-gray-400 whitespace-nowrap", projeto: "block min-w-[170px] text-gray-300" };

// Colunas com desenho próprio; as demais mostram o texto da coluna.
const CELULA = {
  filial: (l) => <span className="text-gray-400 whitespace-nowrap">{l.filial}</span>,
  cliente: (l) => <span className="block min-w-[240px] text-white">{l.nome}<span className="text-gray-600 text-xs ml-2">{l.cod}</span></span>,
  ficha: (l) => <span className="text-gray-200 whitespace-nowrap">{l.fichas[0].numero}</span>,
  resultado: (l) => (
    <span className={`block min-w-[220px] ${RESULTADO[l.cadastro].cor}`}>
      <span className="golive-ponto" />{RESULTADO[l.cadastro].label}
      {l.parcial && <span className={marca}>(parte dos itens sem fatura)</span>}
      {l.cadastro === "nao_efetivado" && l.ultFat && <span className={marca}>(com fatura emitida: auditar)</span>}
      {l.projetos.some((p) => p.outraFilial) && <span className={marca}>(outra filial)</span>}
      {l.clienteDiferente && <span className={marca}>(cliente diferente)</span>}
    </span>
  ),
};
function celula(c, l) {
  if (CELULA[c.id]) return CELULA[c.id](l);
  const t = c.texto(l);
  if (!t) return <span className="text-gray-600">—</span>;
  // Coluna da planilha do TOTVS: o texto longo é cortado na célula e aparece inteiro ao passar o mouse.
  if (c.totvs) return <span className="block max-w-[280px] truncate text-gray-300" title={t}>{t}</span>;
  return <span className={CLASSE[c.id] || "text-gray-300 whitespace-nowrap"}>{t}</span>;
}

// Um contrato do Sisloc na lista, nas colunas escolhidas; clicar abre o detalhe dele.
function CadastroLinha({ l, colunas, aberta, onAlternar }) {
  return (
    <>
      <tr onClick={() => onAlternar(l.key)} className="cursor-pointer">
        <td className="text-gray-400 !pr-0">{aberta ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}</td>
        {colunas.map((c) => <td key={c.id}>{celula(c, l)}</td>)}
      </tr>
      {aberta && <tr><td colSpan={colunas.length + 1} className="!p-0"><ConciliacaoDetalhe linha={l} /></td></tr>}
    </>
  );
}

export default memo(CadastroLinha);