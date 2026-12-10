// Totais do topo do painel, pelo lado do TOTVS, com o Sisloc como referência. Todo projeto da extração é um
// contrato do TOTVS e cai em um de três grupos: migrado (o Cont.Legado é o número de um contrato do Sisloc), com
// Cont.Legado sem contrato no Sisloc, ou feito direto no TOTVS (sem Cont.Legado). A filial do contrato do TOTVS é
// a do próprio projeto; a do contrato do Sisloc, a da ficha. O card do TOTVS conta só os projetos efetivados e
// faturados (status Efetivado e pelo menos um item com data em Ult. Faturam): no total, entre os que trazem
// Cont.Legado (migrados ou não; à parte, os de Cont.Legado sem contrato no Sisloc) e entre os feitos direto.
const efetivados = (projetos) => projetos.filter((p) => p.status === "Efetivado").length;
const faturados = (projetos) => projetos.filter((p) => p.status === "Efetivado" && p.faturados > 0).length;

export function resumoTotvs({ linhas, diretos }, filial) {
  const daFilial = (x) => !filial || x.filial === filial;
  const comFicha = linhas.filter((l) => l.fichas.length);
  const sisloc = comFicha.filter(daFilial);
  const migrados = comFicha.flatMap((l) => l.projetos).filter(daFilial);
  const semContrato = linhas.filter((l) => !l.fichas.length).flatMap((l) => l.projetos).filter(daFilial);
  const feitosDireto = diretos.flatMap((l) => l.projetos).filter(daFilial);
  const totvs = [...migrados, ...semContrato, ...feitosDireto];
  return {
    sisloc: { total: sisloc.length, encerrados: sisloc.filter((l) => l.encerrada).length, noTotvs: sisloc.filter((l) => l.projetos.length).length },
    totvs: { total: totvs.length, faturados: faturados(totvs), faturadosLegado: faturados([...migrados, ...semContrato]), faturadosSemContrato: faturados(semContrato), faturadosNovos: faturados(feitosDireto) },
    migrados: { total: migrados.length, efetivados: efetivados(migrados) },
  };
}