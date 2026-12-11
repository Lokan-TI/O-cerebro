// O contrato em que o patrimônio está, com o cliente. Sem contrato, sai o que o Sisloc guarda no lugar: a OS
// aberta ou a referência da venda, da inspeção ou do trânsito.
export default function PatrimonioContrato({ a }) {
  if (!a.contrato_atual && !a.os && !a.referencia && !a.pessoa) return <span className="text-gray-600">—</span>;
  return (
    <>
      {a.contrato_atual && <div className="font-mono text-white whitespace-nowrap">{a.contrato_atual}</div>}
      {a.os && <div className="text-xs text-amber-300 whitespace-nowrap">OS {a.os}</div>}
      {a.referencia && <div className="text-xs text-gray-400">Ref. {a.referencia}</div>}
      {a.pessoa && <div className="text-xs text-gray-400">{a.pessoa}</div>}
    </>
  );
}