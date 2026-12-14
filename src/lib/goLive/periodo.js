// Período dos indicadores: { de, ate } em AAAA-MM-DD. A ponta vazia fica em aberto.

// A data de um campo como ela vale. O ano digitado com 2 dígitos (26) é 2026; com 3 (o campo passa por 0202
// enquanto o ano de 4 dígitos é digitado) ainda não é data.
function inteira(dia) {
  const ano = Number(dia.slice(0, 4));
  return !dia || (ano >= 100 && ano < 1000) ? "" : ano < 100 ? `20${dia.slice(2)}` : dia;
}

// O período que vale para as datas dos dois campos: da mais antiga à mais recente, em qualquer campo que cada uma
// esteja. Assim um campo não trava o outro e o período nunca fica invertido, sem nada dentro.
export function emOrdem({ de, ate }) {
  const [a, b] = [inteira(de), inteira(ate)];
  return a && b && a > b ? { de: b, ate: a } : { de: a, ate: b };
}