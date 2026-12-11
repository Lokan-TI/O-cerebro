const ABAS = [["produtos", "Produtos"], ["patrimonios", "Onde estão os patrimônios"]];

// Alterna a tela entre a análise por produto e a localização de cada patrimônio.
export default function ProdutosAbas({ aba, onAba }) {
  return (
    <div className="inline-flex rounded-lg border border-gray-800 bg-gray-900 p-1 text-sm">
      {ABAS.map(([id, nome]) => (
        <button key={id} type="button" onClick={() => onAba(id)}
          className={`rounded-md px-3 py-1.5 ${aba === id ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white"}`}>
          {nome}
        </button>
      ))}
    </div>
  );
}