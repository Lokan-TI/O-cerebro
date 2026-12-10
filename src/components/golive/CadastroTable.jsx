import { useCallback, useState } from "react";
import CadastroLinha from "./CadastroLinha";

const LIMITE = 500;
const campo = "w-full min-w-[90px] rounded border border-golive-line bg-golive-bg px-2 py-1 text-xs font-normal normal-case tracking-normal text-golive-ink placeholder:text-golive-faint";

// Uma linha por contrato do Sisloc, nas colunas que o usuário escolheu (as do painel e as da planilha do TOTVS).
// O título de cada coluna pode ser arrastado para o lugar de outra; com "comFiltros", abaixo dele fica o filtro
// da coluna.
export default function CadastroTable({ linhas, colunas, filtros, comFiltros, onFiltro, onMover }) {
  const [aberta, setAberta] = useState(null);
  const alternar = useCallback((key) => setAberta((a) => (a === key ? null : key)), []);
  const largura = colunas.length + 1;
  const semLinha = comFiltros ? "!border-b-0" : "";
  return (
    <div className="golive-grade">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={semLinha} />
            {colunas.map((c) => (
              <th key={c.id} draggable title="Arraste para mudar a coluna de lugar" className={`text-left cursor-grab ${semLinha}`}
                onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)} onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); onMover(e.dataTransfer.getData("text/plain"), c.id); }}>
                {c.label}{c.totvs && <span className="text-golive-direct ml-1.5">TOTVS</span>}
              </th>
            ))}
          </tr>
          {comFiltros && (
            <tr>
              <th className="!py-1" />
              {colunas.map((c) => (
                <th key={c.id} className="!py-1 !px-2">
                  <input value={filtros[c.id] || ""} onChange={(e) => onFiltro(c.id, e.target.value)} placeholder="Filtrar" aria-label={`Filtrar ${c.label}`} className={campo} />
                </th>
              ))}
            </tr>
          )}
        </thead>
        <tbody>
          {linhas.slice(0, LIMITE).map((l) => <CadastroLinha key={l.key} l={l} colunas={colunas} aberta={aberta === l.key} onAlternar={alternar} />)}
          {linhas.length === 0 && <tr><td colSpan={largura} className="text-center text-golive-faint py-8">Nenhum contrato neste filtro.</td></tr>}
          {linhas.length > LIMITE && <tr><td colSpan={largura} className="text-center text-golive-muted py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, o resultado, a busca ou o filtro das colunas para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}