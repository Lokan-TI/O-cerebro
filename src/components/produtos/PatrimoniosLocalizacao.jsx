import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { fmtNum } from "@/lib/erpFormat";
import { casaPatrimonio, empresaDe } from "@/lib/patrimonioLocal";
import { exportPatrimoniosLocalXlsx } from "./patrimoniosLocalExport";
import PatrimoniosStatusCards from "./PatrimoniosStatusCards";
import PatrimoniosLocalTable from "./PatrimoniosLocalTable";

const campo = "bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-2 text-sm text-white";
const porNumero = (a, b) => a.nr_patrimonio.localeCompare(b.nr_patrimonio, "pt-BR", { numeric: true });

// Onde está cada patrimônio: a situação dele no Sisloc, a empresa, a obra com o endereço e o contrato. Os cards
// contam por situação e filtram a lista; a busca e a empresa valem para os cards e para a lista. "Exportar Excel"
// baixa a lista que está na tela, inteira.
export default function PatrimoniosLocalizacao({ patrimonios }) {
  const [busca, setBusca] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [status, setStatus] = useState("");

  const todos = useMemo(() => [...patrimonios].sort(porNumero), [patrimonios]);
  const empresas = useMemo(() => [...new Map(todos.filter((a) => a.cd_empresa).map((a) => [a.cd_empresa, empresaDe(a)]))]
    .sort((a, b) => a[1].localeCompare(b[1], "pt-BR")), [todos]);
  const naBusca = useMemo(() => todos.filter((a) => (!empresa || a.cd_empresa === empresa) && casaPatrimonio(a, busca)), [todos, empresa, busca]);
  const linhas = useMemo(() => (status ? naBusca.filter((a) => a.status === status) : naBusca), [naBusca, status]);

  return (
    <div className="space-y-4">
      <PatrimoniosStatusCards patrimonios={naBusca} status={status} onStatus={setStatus} />
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Patrimônio, produto, cliente, obra, cidade ou contrato…" className={`${campo} pl-8 w-96 max-w-full`} />
        </div>
        <select value={empresa} onChange={(e) => setEmpresa(e.target.value)} className={campo}>
          <option value="">Todas as empresas</option>{empresas.map(([cd, nome]) => <option key={cd} value={cd}>{nome}</option>)}
        </select>
        <span className="text-xs text-gray-500">{fmtNum(linhas.length)} de {fmtNum(todos.length)} patrimônios · situação e local como estão no Sisloc</span>
        <button type="button" onClick={() => exportPatrimoniosLocalXlsx(linhas)} disabled={!linhas.length}
          className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-white text-sm font-medium disabled:opacity-50">
          <Download className="w-4 h-4" /> Exportar Excel
        </button>
      </div>
      <PatrimoniosLocalTable key={`${empresa}|${status}|${busca}`} patrimonios={linhas} />
    </div>
  );
}