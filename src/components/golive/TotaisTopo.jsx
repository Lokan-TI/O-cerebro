import { useMemo } from "react";
import { fmtNum } from "@/lib/erpFormat";
import { GO_LIVE } from "@/lib/goLive/regras";
import { resumoTotvs } from "@/lib/goLive/resumoTotvs";

const pct = (n, total) => (total ? `${((100 * n) / total).toFixed(1).replace(".", ",")}%` : "—");
const rotulo = "text-xs text-gray-500 uppercase mb-1";
const fraco = "normal-case text-gray-600";
const linha = "text-xs text-gray-400 mt-1";
const efetivacao = (g) => `${fmtNum(g.efetivados)} efetivados · ${fmtNum(g.total - g.efetivados)} não efetivados`;

// Topo do painel: os contratos do TOTVS conferidos com os do Sisloc, que é a referência. São três cards: o do
// Sisloc, o do TOTVS (só os projetos efetivados) e, dentro dele, o dos migrados (validados pelo número, em
// qualquer status). Acompanham a filial selecionada.
export default function TotaisTopo({ dados, filial }) {
  const { sisloc, totvs, migrados } = useMemo(() => resumoTotvs(dados, filial), [dados, filial]);
  const legado = dados.temLegado;
  const faltam = sisloc.total - sisloc.noTotvs;
  return (
    <section className="space-y-2">
      <p className="text-xs text-gray-500">Totais · {filial ? `filial ${filial}` : "todas as filiais"}</p>
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <div className={rotulo}>Contratos no Sisloc <span className={fraco}>· referência</span></div>
          <div className="text-3xl font-bold text-gray-200">{fmtNum(sisloc.total)}</div>
          <div className={linha}>{fmtNum(sisloc.total - sisloc.encerrados)} abertos · {fmtNum(sisloc.encerrados)} encerrados em {GO_LIVE.rotulo}</div>
        </div>
        <div className="lg:col-span-2 bg-gray-900 border border-purple-500/50 rounded-xl p-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div className={rotulo}>Contratos no TOTVS <span className={fraco}>· efetivados</span></div>
            <div className="text-3xl font-bold text-white">{fmtNum(totvs.efetivados)}</div>
            <div className={linha}>{fmtNum(totvs.total - totvs.efetivados)} não efetivados</div>
            {legado && <div className={linha}>{fmtNum(migrados.efetivados)} efetivados com Cont.Legado compatível com ficha do Sisloc</div>}
            {legado && <div className="text-xs text-sky-400/80 mt-1">{fmtNum(totvs.diretosEfetivados)} efetivados sem Cont.Legado</div>}
          </div>
          {legado && (
            <div className="bg-gray-950 border border-gray-800 rounded-lg p-4">
              <div className={rotulo}>Migrados do Sisloc <span className={fraco}>· validados pelo número</span></div>
              <div className="text-3xl font-bold text-green-400">
                {fmtNum(migrados.total)}
                <span className="text-xs text-gray-500 font-normal ml-2">{pct(migrados.total, totvs.total)} dos {fmtNum(totvs.total)} contratos do TOTVS, em qualquer status</span>
              </div>
              <div className={linha}>{efetivacao(migrados)}</div>
              <div className={linha}>
                No Sisloc, {fmtNum(sisloc.noTotvs)} de {fmtNum(sisloc.total)} contratos têm contrato no TOTVS ({pct(sisloc.noTotvs, sisloc.total)})
                {faltam > 0 && <span className="text-amber-400"> · faltam {fmtNum(faltam)}</span>}
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-500">
        Contratos no TOTVS = projetos da extração com status Efetivado; os de qualquer outro status são os não efetivados. Cont.Legado compatível = o Cont.Legado do contrato no TOTVS é o número de um contrato do Sisloc da mesma filial (ou, quando não há, de mesmo número e mesmo cliente em outra filial); é o mesmo critério dos migrados, que contam todos os status. Efetivado com Cont.Legado que não bate com nenhum contrato do Sisloc não entra nas duas linhas de baixo. Um contrato do Sisloc pode ter virado mais de um no TOTVS.
      </p>
    </section>
  );
}