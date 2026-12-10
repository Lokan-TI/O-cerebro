import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isAdmin } from "@/lib/access";
import { aplicar } from "./cards";

const CHAVE = ["golive-cards"];
const carregar = async () => { const r = await base44.entities.GoLivePainelCards.list(); return r.items || r; };
// As gravações saem uma de cada vez, na ordem dos cliques: a segunda já encontra o registro que a primeira criou.
let fila = Promise.resolve();

// Cards de um grupo do painel com a personalização guardada (título, cor do número e posição). Ela vale para
// todos que abrem o painel e só administradores mudam. "salvar" recebe os cards na ordem nova, cada um com o
// título e a cor escolhidos; a lista vazia volta ao padrão.
export default function useCards(grupo, itens) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: CHAVE, queryFn: carregar, staleTime: Infinity });
  const cards = aplicar(itens, data?.find((r) => r.grupo === grupo)?.cards || []);
  const salvar = (novos) => {
    qc.setQueryData(CHAVE, (l) => (l.some((r) => r.grupo === grupo) ? l.map((r) => (r.grupo === grupo ? { ...r, cards: novos } : r)) : [...l, { grupo, cards: novos }]));
    const gravacao = fila.then(async () => {
      const registro = qc.getQueryData(CHAVE).find((r) => r.grupo === grupo);
      if (registro.id) return base44.entities.GoLivePainelCards.update(registro.id, { cards: novos });
      const criado = await base44.entities.GoLivePainelCards.create({ grupo, cards: novos });
      qc.setQueryData(CHAVE, (l) => l.map((r) => (r.grupo === grupo ? { ...r, id: criado.id } : r)));
    });
    fila = gravacao.catch(() => {});
    return gravacao;
  };
  // Só depois de a personalização guardada chegar: antes disso uma mudança gravaria por cima dela.
  return { cards, salvar, podeEditar: isAdmin(user) && !!data };
}