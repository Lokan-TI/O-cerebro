import { fmtNum } from "@/lib/erpFormat";
import { br, brl } from "@/lib/goLive/formato";

const linha = "flex flex-wrap gap-x-5 gap-y-0.5 border-b border-golive-line/70 py-1.5 text-xs";
const fraco = "text-golive-muted";

// Os itens do contrato que ainda não foram faturados: os que têm valor e estão sem data em Ult. Faturam.
export default function NaoFaturadosItens({ projeto }) {
  const semValor = projeto.semData.length - projeto.pend.length;
  return (
    <div className="bg-golive-raised p-6">
      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-golive-faint">Itens sem data de último faturamento</p>
      {projeto.pend.map((i, n) => (
        <div key={n} className={linha}>
          <span className="font-semibold text-golive-problem"><span className="golive-ponto" />Ainda não faturado</span>
          <span className="font-medium text-golive-ink">Produto {i.produto || "—"}</span>
          {i.equipamento && <span className="text-golive-ink/80">Equipamento {i.equipamento}</span>}
          <span className={fraco}>{i.tipo || "—"}</span>
          <span className={fraco}>Quantidade {fmtNum(i.qtd)}</span>
          <span className={fraco}>Início {br(i.inicio)}</span>
          <span className={fraco}>Próximo faturamento {br(i.prox)}</span>
          <span className="ml-auto font-semibold text-golive-ink">{brl(i.valor)}</span>
        </div>
      ))}
      {projeto.pend.length === 0 && <p className={`text-xs ${fraco}`}>O contrato não tem data de último faturamento em nenhum item, e nenhum item dele tem valor.</p>}
      {semValor > 0 && <p className="mt-2 text-xs text-golive-faint">Fora da conta: {fmtNum(semValor)} {semValor === 1 ? "item" : "itens"} sem data com Vr.Base zerado.</p>}
    </div>
  );
}