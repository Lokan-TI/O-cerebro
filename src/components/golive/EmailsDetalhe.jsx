import { EMAILS } from "@/lib/goLive/regras";

const RESULTADO = Object.fromEntries(EMAILS.map((e) => [e.id, e]));
const CAMPOS = [
  ["E-mail no TOTVS", (p) => p.projeto.email],
  ["Cobrança da ficha (Sisloc)", (p) => p.ficha.emailCobranca],
  ["Contato da ficha (Sisloc)", (p) => p.ficha.emailContato],
  ["Cadastro do cliente (Sisloc)", (p) => p.ficha.emailCadastro],
];

// Os contratos do cliente: o e-mail do projeto no TOTVS ao lado dos e-mails da ficha e do cadastro no Sisloc.
export default function EmailsDetalhe({ cliente }) {
  return (
    <div className="space-y-3 bg-golive-raised p-6">
      {cliente.pares.map((p) => (
        <div key={p.key} className="text-xs border-b border-gray-800/70 pb-3 space-y-2">
          <p className="flex flex-wrap gap-x-4 gap-y-0.5">
            <span className="text-white font-medium">Ficha {p.ficha.numero}</span>
            <span className="text-gray-400">Projeto {p.projeto.numero} ({p.projeto.status}) · filial {p.projeto.filial}</span>
            <span className={RESULTADO[p.resultado].cor}>{RESULTADO[p.resultado].label}</span>
            {p.incompleto && <span className="text-amber-400">Endereço cortado ou inválido no TOTVS</span>}
            {p.noCadastro && <span className="text-gray-400">Igual ao cadastro do cliente no Sisloc</span>}
            {p.projeto.outroCliente && <span className="text-amber-400">Cliente diferente no TOTVS: {p.projeto.nome} ({p.projeto.cliente})</span>}
          </p>
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
            {CAMPOS.map(([rotulo, valor]) => (
              <div key={rotulo} className="min-w-0">
                <p className="text-gray-500">{rotulo}</p>
                <p className="text-gray-200 break-all">{valor(p) || "—"}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}