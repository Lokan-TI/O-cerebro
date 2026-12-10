import { fmtDoc } from "@/lib/erpFormat";
import { documento } from "@/lib/goLive/clientes";
import { br, brl } from "@/lib/goLive/formato";
import { CADASTRO, CLASSES_FICHA } from "@/lib/goLive/regras";

const CLASSE = Object.fromEntries(CLASSES_FICHA.map((c) => [c.id, c.label]));
const RESULTADO = Object.fromEntries(CADASTRO.map((c) => [c.id, c]));
const item = "text-xs border-b border-gray-800/70 py-1.5 flex flex-wrap gap-x-4 gap-y-0.5";

// Os contratos do cliente nos dois sistemas, lado a lado: as fichas do Sisloc e os projetos do TOTVS.
export default function ClientesDetalhe({ cliente }) {
  return (
    <div className="grid lg:grid-cols-2 gap-6 p-6 bg-golive-raised">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-golive-faint">Contratos no Sisloc</p>
        {cliente.nomes.length > 1 && <p className="text-xs text-gray-500 mb-1">Nomes neste documento: {cliente.nomes.join(" · ")}</p>}
        {cliente.linhas.map((l) => {
          const f = l.fichas[0];
          return (
            <div key={l.key} className={item}>
              <span className="text-white font-medium">Ficha {f.numero}</span>
              <span className="text-gray-500">Filial {f.filial}</span>
              <span className="text-gray-400">{CLASSE[f.classe]}{f.encerramento ? ` (${br(f.encerramento)})` : ""}</span>
              <span className="text-gray-200">{brl(f.valor)}</span>
              <span className={RESULTADO[l.cadastro].cor}>{RESULTADO[l.cadastro].label}</span>
            </div>
          );
        })}
      </div>
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-golive-faint">Contratos no TOTVS</p>
        {cliente.projetos.length === 0 && <p className="text-xs text-gray-500">Nenhum projeto com o documento deste cliente nem com o número dos contratos dele no Cont.Legado.</p>}
        {cliente.projetos.map((p) => {
          const doc = documento(p);
          // Projeto ligado a um contrato do cliente pelo Cont.Legado, mas lançado no TOTVS com outro documento.
          const outro = !!doc && !doc.startsWith(cliente.raiz);
          return (
            <div key={`${p.filial}|${p.numero}`} className={item}>
              <span className="text-white font-medium">Projeto {p.numero}</span>
              <span className="text-gray-500">Filial {p.filial}</span>
              <span className={p.status === "Efetivado" ? "text-gray-400" : "text-red-300"}>{p.status}</span>
              <span className={p.legado ? "text-gray-500" : "text-sky-400"}>{p.legado ? `Cont.Legado ${p.legado}` : "Feito direto no TOTVS"}</span>
              <span className="text-gray-200">{brl(p.valor)}</span>
              <span className={outro ? "text-amber-400" : "text-gray-500"}>{doc ? fmtDoc(doc) : "Sem documento"}{outro && ` · outro cliente no TOTVS: ${p.nome}`}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}