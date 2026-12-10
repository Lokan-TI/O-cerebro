import { guardaveis, mover } from "./cards";

export const PARADO = { id: null, alvo: null };

// Arrastar um card para mudar a posição dele: segurar o card, levar até outro do mesmo grupo e soltar; ele fica
// no lugar desse outro e os que estão no caminho andam uma posição. Devolve o que cada card recebe na tela.
// "estado" guarda o card que está sendo arrastado (id) e o card sobre o qual ele está (alvo). O card fixo não
// sai do lugar nem recebe outro.
export function arrasto(cards, salvar, estado, setEstado) {
  return (card) => {
    if (card.fixo) return {};
    const aceita = !!estado.id && estado.id !== card.id;
    return {
      draggable: true,
      "data-arrasto": estado.id === card.id ? "origem" : estado.alvo === card.id ? "alvo" : undefined,
      // O card só fica apagado depois de o arrasto começar: assim a imagem que acompanha o cursor sai nítida.
      onDragStart: (e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", card.id); setTimeout(() => setEstado({ id: card.id, alvo: null })); },
      onDragOver: (e) => { if (!aceita) return; e.preventDefault(); if (estado.alvo !== card.id) setEstado({ ...estado, alvo: card.id }); },
      onDragLeave: (e) => { if (estado.alvo === card.id && !e.currentTarget.contains(e.relatedTarget)) setEstado({ ...estado, alvo: null }); },
      onDrop: (e) => {
        if (!aceita) return;
        e.preventDefault();
        const novos = mover(cards, estado.id, card.id);
        if (novos) salvar(guardaveis(novos));
        setEstado(PARADO);
      },
      onDragEnd: () => setEstado(PARADO),
    };
  };
}