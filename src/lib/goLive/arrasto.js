import { guardaveis, mover } from "./cards";

export const PARADO = { id: null, alvo: null };
// O que o card leva no arrasto só serve para o navegador dar início a ele: solto num campo de texto ou no
// cabeçalho de uma coluna, não vira nada.
const TIPO = "application/x-golive-card";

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
      "data-arrasto": !estado.id ? undefined : estado.id === card.id ? "origem" : estado.alvo === card.id ? "alvo" : "livre",
      // O card só é marcado depois de o arrasto começar: assim a imagem que acompanha o cursor sai nítida.
      onDragStart: (e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData(TIPO, card.id); setTimeout(() => setEstado({ id: card.id, alvo: null })); },
      onDragOver: (e) => { if (!aceita) return; e.preventDefault(); setEstado((s) => (s.alvo === card.id ? s : { ...s, alvo: card.id })); },
      onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setEstado((s) => (s.alvo === card.id ? { ...s, alvo: null } : s)); },
      onDrop: (e) => {
        if (!aceita) return;
        e.preventDefault();
        const novos = mover(cards, estado.id, card.id);
        if (novos) salvar(guardaveis(novos));
        setEstado(PARADO);
      },
      // Também em seguida: o arrasto que acaba antes de o card ser marcado não deixa a marca presa.
      onDragEnd: () => setTimeout(() => setEstado(PARADO)),
    };
  };
}