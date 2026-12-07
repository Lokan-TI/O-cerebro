// Menu de dados organizado por departamento
export const DEPARTMENTS = [
  {
    id: "decisao",
    label: "Painel de Decisão",
    items: [
      { label: "KPIs por departamento (inclui Growth)", to: "/PainelDecisao" },
      { label: "Previsibilidade de receita (10 anos)", to: "/ProjecaoLongoPrazo" },
      { label: "Ativos, CAPEX e OPEX", to: "/AtivosCustos" },
    ],
  },
  {
    id: "cerebro",
    label: "Cérebro",
    items: [
      { label: "Consultor IA", to: "/" },
      { label: "Produtos", to: "/Produtos" },
      { label: "Configurações", to: "/Configuracoes" },
    ],
  },
  {
    id: "growth",
    label: "Growth Marketing",
    items: [
      { label: "Visão Geral", to: "/GrowthMarketing?tab=overview" },
      { label: "Aquisição", to: "/GrowthMarketing?tab=aquisicao" },
      { label: "Conversão", to: "/GrowthMarketing?tab=conversao" },
      { label: "Retenção & Churn", to: "/GrowthMarketing?tab=churn" },
      { label: "Reativação de Carteira", to: "/GrowthMarketing?tab=reativacao" },
      { label: "Customer Health", to: "/GrowthMarketing?tab=health" },
    ],
  },
  {
    id: "comercial",
    label: "Comercial",
    items: [
      { label: "Visão Executiva", to: "/ErpCrmDashboard?tab=executiva" },
      { label: "Clientes", to: "/ErpCrmDashboard?tab=clientes_pessoa" },
      { label: "Cliente 360", to: "/ErpCrmDashboard?tab=cliente360" },
      { label: "Classificação", to: "/ErpCrmDashboard?tab=classificacao" },
      { label: "Locações", to: "/ErpCrmDashboard?tab=locacoes" },
      { label: "Clientes CAR", to: "/ErpCrmDashboard?tab=car" },
    ],
  },
  {
    id: "financeiro",
    label: "Financeiro",
    items: [
      { label: "DRE, balancete e ralos financeiros", to: "/DetalhamentoFinanceiro" },
      { label: "Financeiro (CAR/CAP)", to: "/ErpCrmDashboard?tab=financeiro" },
      { label: "Go-live TOTVS (Sisloc × TOTVS)", to: "/GoLiveTotvs", roles: ["admin", "gestor"] },
    ],
  },
  {
    id: "fiscal",
    label: "Fiscal",
    items: [{ label: "Notas fiscais", soon: true }],
  },
  {
    id: "logistica",
    label: "Logística",
    items: [{ label: "Operacional", to: "/ErpCrmDashboard?tab=operacional" }],
  },
  {
    id: "manutencao",
    label: "Manutenção",
    items: [{ label: "Frota e manutenções", soon: true }],
  },
  {
    id: "config",
    adminOnly: true,
    label: "Configuração de dados",
    items: [
      { label: "Gerenciar fontes", to: "/GerenciarFontes" },
      { label: "Arquivo integral Sisloc", to: "/ArquivoSisloc" },
      { label: "Integrações (CRM / ERP API)", to: "/Integracoes" },
      { label: "Estrutura do banco", to: "/ErpCrmDashboard?tab=estrutura" },
    ],
  },
  {
    id: "sql",
    adminOnly: true,
    label: "Querys SQL",
    items: [{ label: "Executar query", to: "/ErpCrmDashboard?tab=query" }],
  },
];