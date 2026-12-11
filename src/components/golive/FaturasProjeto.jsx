import { fmtNum } from "@/lib/erpFormat";
import { br, brl } from "@/lib/goLive/formato";

const linha = "flex flex-wrap gap-x-5 gap-y-0.5 border-b border-golive-line/70 py-1.5 text-xs";
const fraco = "text-golive-muted";

// As faturas do projeto emitidas no período, como estão no relatório de faturas emitidas do TOTVS: é o que se
// confere no TOTVS, fatura por fatura.
export default function FaturasProjeto({ projeto }) {
  return (
    <div className="bg-golive-raised p-6">
      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-golive-faint">Faturas emitidas no TOTVS</p>
      {projeto.fatFaturas.map((f) => (
        <div key={f.numero} className={linha}>
          <span className="font-medium text-golive-ink">Fatura {f.numero}</span>
          <span className={fraco}>Emitida em {br(f.emissao)}</span>
          <span className={fraco}>Vencimento {br(f.vencimento)}</span>
          <span className={fraco}>Pedido {f.pedidos.join(", ") || "—"}</span>
          <span className={fraco}>{fmtNum(f.itens)} {f.itens === 1 ? "item" : "itens"}</span>
          <span className="ml-auto font-semibold text-golive-ink">{brl(f.valor)}</span>
        </div>
      ))}
    </div>
  );
}