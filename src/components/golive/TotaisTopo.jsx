import { useMemo, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { GO_LIVE } from "@/lib/goLive/regras";
import { resumoTotvs } from "@/lib/goLive/resumoTotvs";
import { rotulo } from "@/lib/goLive/estilo";
import AnelCobertura from "./AnelCobertura";
import TotaisBloco from "./TotaisBloco";

const pct = (n, total) => (total ? `${((100 * n) / total).toFixed(1).replace(".", ",")}%` : "—");
const chip = "w-fit rounded-md px-2 py-1 text-xs";

// Faixa de totais do painel: os contratos do TOTVS conferidos com os do Sisloc, que é a referência. São três
// blocos: o do Sisloc, o do TOTVS (só os projetos efetivados e faturados) e o dos contratos legados (os efetivados e
// faturados com Cont.Legado). Acompanham a filial selecionada; os demais números e a nota abrem em "Ver detalhes".
export default function TotaisTopo({ dados, filial, onLimparFilial }) {
  const [aberto, setAberto] = useState(false);
  const { sisloc, totvs, migrados } = useMemo(() => resumoTotvs(dados, filial), [dados, filial]);
  const legado = dados.temLegado;
  const faltam = sisloc.total - sisloc.noTotvs;
  return (
    <section className="py-7">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className={rotulo}>Totais · Sisloc × TOTVS</h2>
        {filial
          ? <button type="button" onClick={onLimparFilial} title="Voltar a todas as filiais" className="inline-flex items-center gap-1 rounded-full bg-golive-accent/15 px-2.5 py-1 text-xs text-golive-ink">Filial {filial} <X className="h-3 w-3" /></button>
          : <span className="text-xs text-golive-muted">Todas as filiais</span>}
      </div>
      <div className="grid gap-6 md:grid-cols-3 md:divide-x md:divide-golive-line">
        <TotaisBloco titulo="Contratos no Sisloc" fraco="referência" valor={fmtNum(sisloc.total)}>
          <p>{fmtNum(sisloc.total - sisloc.encerrados)} abertos · {fmtNum(sisloc.encerrados)} encerrados em {GO_LIVE.rotulo}</p>
        </TotaisBloco>
        <TotaisBloco titulo="Projetos no TOTVS" fraco="efetivados e faturados" valor={fmtNum(totvs.faturados)}>
          {legado && <p>{fmtNum(totvs.faturadosLegado)} com número de contrato legado (Cont.Legado)</p>}
          {legado && <p className={`${chip} bg-golive-direct/15 text-golive-direct`}>{fmtNum(totvs.faturadosNovos)} novos, feitos direto no TOTVS</p>}
        </TotaisBloco>
        {legado && (
          <TotaisBloco titulo="Contratos legados" fraco="efetivados e faturados" valor={fmtNum(totvs.faturadosLegado)} cor="text-golive-ok"
            lado={<AnelCobertura parte={sisloc.noTotvs} total={sisloc.total} dica="Contratos do Sisloc que têm contrato no TOTVS" />}>
            <p>{pct(totvs.faturadosLegado, totvs.faturados)} dos {fmtNum(totvs.faturados)} projetos efetivados e faturados do TOTVS</p>
            {faltam > 0 && <p className={`${chip} bg-golive-warn/15 text-golive-warn`}>faltam {fmtNum(faltam)} contratos do Sisloc no TOTVS</p>}
          </TotaisBloco>
        )}
      </div>
      <button type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} className="mt-4 inline-flex items-center gap-1 text-xs text-golive-muted hover:text-golive-ink">
        {aberto ? "Ocultar detalhes" : "Ver detalhes"} <ChevronDown className={`h-3.5 w-3.5 transition-transform ${aberto ? "rotate-180" : ""}`} />
      </button>
      {aberto && (
        <div className="mt-3 space-y-2 rounded-2xl border border-golive-line bg-golive-surface p-5 text-sm text-golive-muted">
          {legado && <p>Migrados do Sisloc, validados pelo número, em qualquer status: {fmtNum(migrados.total)} projetos · {fmtNum(migrados.efetivados)} efetivados · {fmtNum(migrados.total - migrados.efetivados)} não efetivados.</p>}
          {legado && <p>No Sisloc, {fmtNum(sisloc.noTotvs)} de {fmtNum(sisloc.total)} contratos têm contrato no TOTVS ({pct(sisloc.noTotvs, sisloc.total)}){faltam > 0 && <span className="text-golive-warn"> · faltam {fmtNum(faltam)}</span>}.</p>}
          {legado && totvs.faturadosSemContrato > 0 && <p>Contratos legados: dos {fmtNum(totvs.faturadosLegado)} efetivados e faturados com número de contrato legado, {fmtNum(totvs.faturadosSemContrato)} trazem um número que não é o de nenhum contrato do Sisloc.</p>}
          <p className="text-xs">Projetos no TOTVS = projetos da extração com status Efetivado e pelo menos um item com data de último faturamento (Ult. Faturam), em qualquer data; o bloco não segue o período da aba Indicadores. Com número de contrato legado = projetos com a coluna Cont.Legado preenchida; novos = projetos sem Cont.Legado, feitos direto no TOTVS: as duas linhas somadas dão o total do bloco, e a primeira é o número do bloco Contratos legados. Migrados do Sisloc = projetos cujo Cont.Legado é o número de um contrato do Sisloc da mesma filial (ou, quando não há, de mesmo número e mesmo cliente em outra filial), em qualquer status. Um contrato do Sisloc pode ter virado mais de um no TOTVS.</p>
        </div>
      )}
    </section>
  );
}