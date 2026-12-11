import { enderecoDe } from "@/lib/patrimonioLocal";

// Onde o patrimônio está: a obra com o endereço ou, fora de obra, o almoxarifado da empresa.
export default function PatrimonioOnde({ a }) {
  if (!a.obra && !a.endereco) return <span className="text-gray-500">{a.almoxarifado ? `Almoxarifado: ${a.almoxarifado}` : "—"}</span>;
  return (
    <>
      <div className="text-white">{a.obra || "—"}</div>
      <div className="text-xs text-gray-400">{enderecoDe(a)}</div>
    </>
  );
}