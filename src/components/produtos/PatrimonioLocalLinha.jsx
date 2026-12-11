import { corStatus, empresaDe, enderecoDe } from "@/lib/patrimonioLocal";

// Um patrimônio: a situação, a empresa, onde está (a obra com o endereço ou, fora de obra, o almoxarifado) e o
// contrato com o cliente. Sem contrato, sai o que o Sisloc guarda no lugar: a OS aberta ou a referência da
// venda, da inspeção ou do trânsito.
export default function PatrimonioLocalLinha({ a }) {
  const semReferencia = !a.contrato_atual && !a.os && !a.referencia && !a.pessoa;
  return (
    <tr>
      <td className="font-mono text-gray-200 whitespace-nowrap">
        {a.nr_patrimonio}{a.nr_serie && <div className="text-[11px] text-gray-500">{a.nr_serie}</div>}
      </td>
      <td className="text-white">{a.produto || "—"}<div className="text-xs text-gray-500">{a.grupo}</div></td>
      <td className={`whitespace-nowrap font-medium ${corStatus(a.status)}`}>{a.status}</td>
      <td className="text-gray-300">{empresaDe(a) || "—"}</td>
      <td>
        {a.obra || a.endereco ? (
          <>
            <div className="text-white">{a.obra || "—"}</div>
            <div className="text-xs text-gray-400">{enderecoDe(a)}</div>
          </>
        ) : <span className="text-gray-500">{a.almoxarifado ? `Almoxarifado: ${a.almoxarifado}` : "—"}</span>}
      </td>
      <td>
        {a.contrato_atual && <div className="font-mono text-white whitespace-nowrap">{a.contrato_atual}</div>}
        {a.os && <div className="text-xs text-amber-300 whitespace-nowrap">OS {a.os}</div>}
        {a.referencia && <div className="text-xs text-gray-400">Ref. {a.referencia}</div>}
        {a.pessoa && <div className="text-xs text-gray-400">{a.pessoa}</div>}
        {semReferencia && <span className="text-gray-600">—</span>}
      </td>
    </tr>
  );
}