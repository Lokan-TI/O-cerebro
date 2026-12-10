// Personalização visual dos cards do painel: o título, a cor do número e a posição de cada um. Os valores não
// entram aqui: continuam vindo das planilhas enviadas.
export const CORES = {
  ink: { label: "Neutro", texto: "text-golive-ink", fundo: "bg-golive-ink" },
  problem: { label: "Vermelho", texto: "text-golive-problem", fundo: "bg-golive-problem" },
  warn: { label: "Amarelo", texto: "text-golive-warn", fundo: "bg-golive-warn" },
  ok: { label: "Verde", texto: "text-golive-ok", fundo: "bg-golive-ok" },
  direct: { label: "Azul", texto: "text-golive-direct", fundo: "bg-golive-direct" },
  accent: { label: "Roxo", texto: "text-golive-accent", fundo: "bg-golive-accent" },
};

// Os cards de um grupo como aparecem na tela: na ordem guardada (o card que ainda não foi guardado vai para o fim,
// na ordem original; o card fixo fica sempre na frente), com o título e a cor escolhidos. "padrao" é o título
// original e "tom" só existe quando há cor escolhida: sem ela o card segue com a cor dele.
export function aplicar(itens, salvos) {
  const pos = (c) => { if (c.fixo) return -1; const i = salvos.findIndex((s) => s.id === c.id); return i < 0 ? salvos.length : i; };
  return [...itens].sort((a, b) => pos(a) - pos(b)).map((c) => {
    const s = salvos.find((x) => x.id === c.id);
    return { ...c, label: s?.titulo || c.label, padrao: c.label, corId: CORES[s?.cor] ? s.cor : "", tom: CORES[s?.cor] };
  });
}