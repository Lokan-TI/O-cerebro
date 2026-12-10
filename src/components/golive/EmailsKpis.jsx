import { fmtNum } from "@/lib/erpFormat";
import { EMAILS } from "@/lib/goLive/regras";
import { cartao, numero, rotulo } from "@/lib/goLive/estilo";
import useCards from "@/lib/goLive/useCards";
import CardsMenu from "./CardsMenu";

const caixa = (ativo) => `flex flex-col text-left transition-colors ${cartao} ${ativo ? "!border-golive-accent !bg-golive-raised" : "hover:bg-golive-raised"}`;

// Clientes com contrato cadastrado no TOTVS, pelo pior resultado entre os projetos de cada um. Cada contador é
// também o filtro da lista: o maior mostra todos os clientes e os outros, os de cada resultado.
export default function EmailsKpis({ clientes, pares, selecionado, onSelecionar }) {
  // O card maior, de todos os clientes, fica sempre no lugar dele; os outros seguem a ordem escolhida.
  const painel = useCards("emails", [{ id: "todos", label: "Clientes com contrato no TOTVS", fixo: true }, ...EMAILS.map((e) => ({ ...e, n: clientes.filter((c) => c.resultado === e.id).length, projetos: pares.filter((p) => p.resultado === e.id).length }))]);
  const [todos, ...cards] = painel.cards;
  const dica = (id) => (selecionado === id ? "Voltar aos clientes com divergência" : "Ver na lista abaixo");
  return (
    <div className="grid gap-4 xl:grid-cols-4">
      <CardsMenu {...painel} className="col-span-full flex justify-end" />
      <button type="button" onClick={() => onSelecionar("todos")} aria-pressed={selecionado === "todos"} title={dica("todos")} className={`justify-center p-6 ${caixa(selecionado === "todos")}`}>
        <span className={rotulo}>{todos.label}</span>
        <span className={`mt-3 text-5xl ${todos.tom?.texto || "text-golive-ink"} ${numero}`}>{fmtNum(clientes.length)}</span>
        <span className="mt-2 text-sm text-golive-muted">{fmtNum(pares.length)} projetos</span>
      </button>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:col-span-3">
        {cards.map((c) => (
          <button key={c.id} {...painel.arrastar(c)} type="button" onClick={() => onSelecionar(c.id)} aria-pressed={selecionado === c.id} title={dica(c.id)} className={`p-4 ${caixa(selecionado === c.id)}`}>
            <span className={rotulo}>{c.label}</span>
            <span className={`mt-2 text-2xl ${numero} ${c.tom?.texto || c.cor}`}>{fmtNum(c.n)} <span className="font-sans text-xs font-normal text-golive-muted">clientes</span></span>
            <span className="mt-1 text-xs text-golive-muted">{fmtNum(c.projetos)} projetos</span>
          </button>
        ))}
      </div>
    </div>
  );
}