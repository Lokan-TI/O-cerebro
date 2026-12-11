import { corStatus, empresaDe } from "@/lib/patrimonioLocal";
import PatrimonioOnde from "./PatrimonioOnde";
import PatrimonioContrato from "./PatrimonioContrato";

// Um patrimônio da lista de localização: a situação, a empresa, onde está e o contrato.
export default function PatrimonioLocalLinha({ a }) {
  return (
    <tr>
      <td className="font-mono text-gray-200 whitespace-nowrap">
        {a.nr_patrimonio}{a.nr_serie && <div className="text-[11px] text-gray-500">{a.nr_serie}</div>}
      </td>
      <td className="text-white">{a.produto || "—"}<div className="text-xs text-gray-500">{a.grupo}</div></td>
      <td className={`whitespace-nowrap font-medium ${corStatus(a.status)}`}>{a.status}</td>
      <td className="text-gray-300">{empresaDe(a) || "—"}</td>
      <td><PatrimonioOnde a={a} /></td>
      <td><PatrimonioContrato a={a} /></td>
    </tr>
  );
}