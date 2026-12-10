import { campo } from "@/lib/goLive/estilo";

// Ferramentas de uma lista do painel: o recorte dela, quantos ficaram na tela e, à direita, as ações da lista.
// A busca fica na barra das abas e vale para a aba aberta.
export default function FiltroContratos({ rotulo = "Mostrar", opcoes, valor, onValor, resumo, children }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-xs text-golive-faint">
        {rotulo}
        <select value={valor} onChange={(e) => onValor(e.target.value)} className={`${campo} max-w-[22rem]`}>
          {opcoes.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </label>
      <span className="text-xs tabular-nums text-golive-muted">{resumo}</span>
      <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}