import { fmtNum } from "@/lib/erpFormat";
import { CADASTRO } from "@/lib/goLive/regras";
import { cartao, numero, rotulo } from "@/lib/goLive/estilo";
import useCards from "@/lib/goLive/useCards";
import CardsMenu from "./CardsMenu";

const abertosEncerrados = (lista) => {
  const encerrados = lista.filter((l) => l.encerrada).length;
  return `${fmtNum(lista.length - encerrados)} abertos · ${fmtNum(encerrados)} encerrados em novembro`;
};
const TOM = { nao_cadastrado: ["text-golive-problem", "bg-golive-problem"], nao_efetivado: ["text-golive-problem", "bg-golive-problem"], sem_faturamento: ["text-golive-warn", "bg-golive-warn"], faturado: ["text-golive-ok", "bg-golive-ok"] };

// Leitura à parte dentro de um resultado.
const EXTRA = {
  nao_cadastrado: (x) => { const n = x.filter((l) => !l.esperado).length; return n ? `Nunca faturados no Sisloc: ${fmtNum(n)}` : null; },
  nao_efetivado: (x) => { const n = x.filter((l) => l.projetos.some((p) => p.status !== "Perdido")).length; const comFatura = x.filter((l) => l.ultFat).length; return x.length ? `${fmtNum(n)} em digitação · ${fmtNum(x.length - n)} perdidos${comFatura ? ` · ${fmtNum(comFatura)} com fatura emitida, a auditar` : ""}` : null; },
  faturado: (x) => { const n = x.filter((l) => l.parcial).length; return n ? `Parte dos itens sem fatura: ${fmtNum(n)} contratos` : null; },
};

// Todos os contratos do Sisloc, pelo cadastro no TOTVS: os quatro resultados somam o total. Cada contador é
// também o filtro da lista (o primeiro, na ordem original, mostra todos os contratos); a barra mostra a parte
// dele no total.
export default function CadastroKpis({ linhas, selecionado, onSelecionar }) {
  const painel = useCards("cadastro", [{ id: "todos", label: "Contratos do Sisloc", lista: linhas }].concat(CADASTRO.map((c) => ({ ...c, lista: linhas.filter((l) => l.cadastro === c.id) }))));
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <CardsMenu {...painel} className="col-span-full flex justify-end" />
      {painel.cards.map((c) => {
        const extra = EXTRA[c.id]?.(c.lista);
        const [cor, fundo] = c.tom ? [c.tom.texto, c.tom.fundo] : TOM[c.id] || ["text-golive-ink", "bg-golive-faint"];
        const parte = linhas.length ? (100 * c.lista.length) / linhas.length : 0;
        const ativo = selecionado === c.id;
        return (
          <button key={c.id} {...painel.arrastar(c)} type="button" onClick={() => onSelecionar(c.id)} aria-pressed={ativo} title={ativo ? "Voltar aos contratos com pendência" : "Ver na lista abaixo"}
            className={`flex flex-col p-5 text-left transition-colors ${cartao} ${ativo ? "!border-golive-accent !bg-golive-raised" : "hover:bg-golive-raised"}`}>
            <span className={rotulo}>{c.label}</span>
            <span className={`mt-2 text-3xl ${numero} ${cor}`}>
              {fmtNum(c.lista.length)}
              {c.id !== "todos" && <span className="ml-2 rounded-md bg-golive-raised px-1.5 py-0.5 align-middle font-sans text-xs font-normal text-golive-muted">{parte.toFixed(1).replace(".", ",")}%</span>}
            </span>
            <span className="mt-3 h-1 w-full overflow-hidden rounded-full bg-golive-line"><span className={`block h-full rounded-full ${fundo}`} style={{ width: `${parte}%` }} /></span>
            <span className="mt-2 text-xs text-golive-muted">{abertosEncerrados(c.lista)}</span>
            {extra && <span className="mt-2 w-fit rounded-md bg-golive-warn/15 px-2 py-1 text-xs text-golive-warn">{extra}</span>}
          </button>
        );
      })}
    </div>
  );
}