import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin } from "@/lib/access";
import { PARADO, arrasto } from "./arrasto";
import { aplicar } from "./cards";

const CHAVE = ["golive-cards"];
const carregar = async () => { const r = await base44.entities.GoLivePainelCards.list(); return r.items || r; };
const CONSULTA = { queryKey: CHAVE, queryFn: carregar, staleTime: Infinity };
// A página pede a personalização junto com as planilhas: quando os cards aparecem, ela já chegou.
export const useCardsCarga = (enabled) => useQuery({ ...CONSULTA, enabled });
// As gravações saem uma de cada vez, na ordem dos cliques: a segunda já encontra o registro que a primeira criou.
let fila = Promise.resolve();

// Cards de um grupo do painel com a personalização guardada (título, cor do número e posição). Ela vale para
// todos que abrem o painel e só administradores mudam. "salvar" recebe os cards na ordem nova, cada um com o
// título e a cor escolhidos; a lista vazia volta ao padrão. "arrastar" devolve o que o card recebe na tela para
// mudar de posição sendo arrastado até o lugar de outro.
export default function useCards(grupo, itens) {
  const { user } = useAuth();
  const [arrastando, setArrastando] = useState(PARADO);
  const qc = useQueryClient();
  const { data } = useQuery(CONSULTA);
  const cards = aplicar(itens, data?.find((r) => r.grupo === grupo)?.cards || []);
  const salvar = (novos) => {
    qc.setQueryData(CHAVE, (l) => (l.some((r) => r.grupo === grupo) ? l.map((r) => (r.grupo === grupo ? { ...r, cards: novos } : r)) : [...l, { grupo, cards: novos }]));
    const gravacao = fila.then(async () => {
      const registro = qc.getQueryData(CHAVE).find((r) => r.grupo === grupo);
      if (registro.id) return base44.entities.GoLivePainelCards.update(registro.id, { cards: novos });
      const criado = await base44.entities.GoLivePainelCards.create({ grupo, cards: novos });
      qc.setQueryData(CHAVE, (l) => l.map((r) => (r.grupo === grupo ? { ...r, id: criado.id } : r)));
    });
    // A gravação que falha desfaz a mudança na tela: a personalização guardada é lida de novo.
    fila = gravacao.catch(() => qc.invalidateQueries({ queryKey: CHAVE }));
    return gravacao;
  };
  // Só depois de a personalização guardada chegar: antes disso uma mudança gravaria por cima dela.
  const podeEditar = isAdmin(user) && !!data;
  return { cards, salvar, podeEditar, arrastar: podeEditar ? arrasto(cards, salvar, arrastando, setArrastando) : () => ({}) };
}