import { useCallback, useState } from "react";
import CadastroLinha from "./CadastroLinha";

const LIMITE = 500;
const campo = "w-full min-w-[90px] bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs font-normal normal-case tracking-normal text-white placeholder:text-gray-600";

// Uma linha por contrato do Sisloc, nas colunas que o usuário escolheu (as do painel e as da planilha do TOTVS).
// O título de cada coluna pode ser arrastado para o lugar de outra e, abaixo dele, fica o filtro da coluna.
export default function CadastroTable({ linhas, colunas, filtros, onFiltro, onMover }) {
  const [aberta, setAberta] = useState(null);
  const alternar = useCallback((key) => setAberta((a) => (a === key ? null : key)), []);
  const largura = colunas.length + 1;
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs">
            <th className="!border-b-0" />
            {colunas.map((c) => (
              <th key={c.id} draggable title="Arraste para mudar a coluna de lugar" className="text-left cursor-grab !border-b-0"
                onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)} onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); onMover(e.dataTransfer.getData("text/plain"), c.id); }}>
                {c.label}{c.totvs && <span className="text-sky-400/80 ml-1.5">TOTVS</span>}
              </th>
            ))}
          </tr>
          <tr>
            <th className="!py-1" />
            {colunas.map((c) => (
              <th key={c.id} className="!py-1 !px-2">
                <input value={filtros[c.id] || ""} onChange={(e) => onFiltro(c.id, e.target.value)} placeholder="Filtrar" aria-label={`Filtrar ${c.label}`} className={campo} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.slice(0, LIMITE).map((l) => <CadastroLinha key={l.key} l={l} colunas={colunas} aberta={aberta === l.key} onAlternar={alternar} />)}
          {linhas.length === 0 && <tr><td colSpan={largura} className="text-center text-gray-600 py-8">Nenhum contrato neste filtro.</td></tr>}
          {linhas.length > LIMITE && <tr><td colSpan={largura} className="text-center text-gray-500 py-3 text-xs">Mostrando os {LIMITE} primeiros. Use a filial, o resultado, a busca ou o filtro das colunas para ver os demais.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}