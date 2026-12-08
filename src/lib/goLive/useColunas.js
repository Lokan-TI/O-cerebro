import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const CHAVE = ["golive-colunas"];

// Colunas que o usuário escolheu ver na lista de contratos, na ordem dele. A escolha fica guardada no próprio
// usuário e vale para ele em qualquer computador; quem nunca escolheu vê todas as colunas. Parte do usuário já
// carregado no login e guarda a escolha nova enquanto a página estiver aberta.
export default function useColunas(todas) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: eu } = useQuery({ queryKey: CHAVE, queryFn: () => base44.auth.me(), initialData: user, staleTime: Infinity, gcTime: Infinity });
  const ids = useMemo(() => {
    const salvas = (eu?.golive_colunas || []).filter((id) => todas.some((c) => c.id === id));
    return salvas.length ? salvas : todas.map((c) => c.id);
  }, [eu?.golive_colunas, todas]);
  const salvar = (novas) => {
    qc.setQueryData(CHAVE, (atual) => ({ ...atual, golive_colunas: novas }));
    return base44.auth.updateMe({ golive_colunas: novas });
  };
  return [ids, salvar];
}