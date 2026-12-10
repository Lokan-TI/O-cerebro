import { numero, rotulo } from "@/lib/goLive/estilo";

// Um bloco da faixa de resumo: o rótulo, o número grande e, abaixo, as linhas dele. "lado" fica à direita do número.
// "arrasto" é o que o bloco recebe para mudar de posição sendo arrastado.
export default function TotaisBloco({ titulo, fraco, valor, cor = "text-golive-ink", lado, arrasto, children }) {
  return (
    <div {...arrasto} className="flex items-start justify-between gap-4 md:px-8 md:first:pl-0 md:last:pr-0">
      <div className="min-w-0">
        <p className={rotulo}>{titulo} <span className="normal-case tracking-normal">· {fraco}</span></p>
        <p className={`mt-1 text-4xl xl:text-5xl ${numero} ${cor}`}>{valor}</p>
        <div className="mt-2 space-y-1 text-sm text-golive-muted">{children}</div>
      </div>
      {lado}
    </div>
  );
}