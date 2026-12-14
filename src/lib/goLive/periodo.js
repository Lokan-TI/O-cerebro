// Período dos indicadores: { de, ate } em AAAA-MM-DD. A ponta vazia fica em aberto.

// Enquanto o ano é digitado o campo de data passa por 0002, 0020 e 0202: data inteira é a de ano com 4 dígitos.
const inteira = (dia) => dia >= "1000-01-01";

// O período com uma das pontas ("de" ou "ate") trocada. As duas podem ser trocadas em qualquer ordem: a data nova
// que passa da outra ponta fica valendo e a outra ponta abre, em vez de o período ficar invertido e sem nada.
export function trocarPonta(periodo, ponta, dia) {
  const novo = { ...periodo, [ponta]: dia };
  if (novo.de && novo.ate && novo.de > novo.ate && inteira(dia)) novo[ponta === "de" ? "ate" : "de"] = "";
  return novo;
}