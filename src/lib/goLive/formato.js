export const brl = (v) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);
export const br = (d) => (d ? d.split("-").reverse().join("/") : "—");
export const erroMsg = (e) => e?.response?.data?.error || e?.message || String(e);