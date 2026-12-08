import { execRead } from '../../shared/erpConnection.ts';
import { fmtFicha } from '../../shared/fichaLifecycle.ts';

const day = (v: unknown) => (v ? new Date(v as string).toISOString().slice(0, 10) : null);
const t = (v: unknown) => String(v ?? '').trim();
// AAAAMMDD: o SQL Server lê igual em qualquer idioma de sessão (AAAA-MM-DD depende do DATEFORMAT).
const sqlDate = (iso: string) => iso.replaceAll('-', '');
// Código do cliente no TOTVS (Protheus), regra definida pelo negócio: os 8 primeiros dígitos do CNPJ ou, sem CNPJ
// válido, do CPF — a mesma regra de identidade do saneamento (shared/totvsMigration.ts). Vazio sem documento de
// 11 ou 14 dígitos.
const codTotvs = (cnpj: unknown, cpf: unknown) => {
  const [a, b] = [cnpj, cpf].map((v) => String(v ?? '').replace(/\D/g, ''));
  const doc = a.length === 11 || a.length === 14 ? a : b;
  return doc.length === 11 || doc.length === 14 ? doc.slice(0, 8) : '';
};

/** Dia AAAA-MM-DD que existe no calendário, ou null — a data entra no SQL, então só passa data de verdade. */
export function isoDay(v: unknown) {
  const s = String(v ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null;
}

// Fichas de locação (sem orçamentos) de um período, para a análise de faturamento do mês:
//  - "aberta": seguia aberta no fim do período, ou seja, deveria estar sendo renovada;
//  - "encerrada": foi encerrada dentro do período.
// Cada ficha traz as faturas de locação geradas no período e a última fatura não complementar gerada antes
// dele: o valor que a ficha vinha faturando e até quando estava coberta. Traz também os e-mails do contrato
// (cobrança e contato da ficha) e o do cadastro do cliente, para conferir o e-mail lançado no TOTVS.
export async function fichasPeriodo(source: Record<string, unknown>, o: { start: string; end: string; scope: string; after: number; limit: number }) {
  const ini = sqlDate(o.start);
  const fim = `DATEADD(day, 1, '${sqlDate(o.end)}')`;
  const universo = `f.tp_ope_pedido IN ('L','C','E') AND f.dt_pedido < ${fim}
    AND (f.dt_enc_ficha >= '${ini}' OR (f.dt_enc_ficha IS NULL AND ISNULL(f.fl_baixada, 'N') <> 'S')) ${o.scope}`;
  const run = async (sql: string) => ((await execRead(source, sql.replace(/\s+/g, ' '), 85000)) as any)?.recordset || [];

  const fichas = await run(`SELECT TOP ${o.limit} f.cd_controle, f.numero_prefixo, f.numero, f.numero_sufixo, f.cd_empresa,
      COALESCE(NULLIF(LTRIM(RTRIM(e.nm_fan_empresa)), ''), CONCAT('Empresa ', f.cd_empresa)) AS nm_empresa, f.cd_pessoa,
      COALESCE(NULLIF(LTRIM(RTRIM(p.nm_pessoa)), ''), NULLIF(LTRIM(RTRIM(p.nm_fan_pessoa)), ''), CONCAT('Cliente ', f.cd_pessoa)) AS nm_pessoa,
      p.nr_cnpj_pessoa, p.nr_cpf_pessoa, f.dt_pedido, f.dt_enc_ficha, cf.ds_calcfat, ant.dt_geracao AS ant_geracao, ant.dt_fim AS ant_fim, ant.vl_fatura AS ant_valor,
      CAST(f.email_cobranca AS varchar(1000)) AS email_cobranca, CAST(f.email_contato AS varchar(1000)) AS email_contato, p.en_mail_pessoa AS email_cadastro
    FROM fich_loc f WITH (NOLOCK)
    LEFT JOIN pessoa p WITH (NOLOCK) ON p.cd_pessoa = f.cd_pessoa
    LEFT JOIN empresa e WITH (NOLOCK) ON e.cd_empresa = f.cd_empresa
    LEFT JOIN calcfat cf WITH (NOLOCK) ON cf.cd_calcfat = f.cd_calcfat
    OUTER APPLY (SELECT TOP 1 u.dt_geracao, u.dt_fim, u.vl_fatura FROM fl_fatura u WITH (NOLOCK)
      WHERE u.cd_controle = f.cd_controle AND ISNULL(u.fatura_complementar, 'N') <> 'S' AND u.dt_geracao < '${ini}'
      ORDER BY u.dt_geracao DESC, u.cd_flfatura DESC) ant
    WHERE f.cd_controle > ${o.after} AND ${universo}
    ORDER BY f.cd_controle`);
  if (!fichas.length) return { rows: [], next_after: o.after, has_more: false };
  const last = Number(fichas[fichas.length - 1].cd_controle);

  // Faturas geradas no período para as fichas desta página (mesmo universo, mesmo intervalo de cd_controle).
  const faturas = await run(`SELECT ft.cd_flfatura, ft.cd_controle, ft.dt_geracao, ft.dt_inicio, ft.dt_fim, ft.vl_fatura,
      ft.fatura_complementar, n.nr_nf_ini AS nr_nf
    FROM fl_fatura ft WITH (NOLOCK)
    JOIN fich_loc f WITH (NOLOCK) ON f.cd_controle = ft.cd_controle
    LEFT JOIN nf n WITH (NOLOCK) ON n.cd_nf = ft.cd_nf
    WHERE ft.dt_geracao >= '${ini}' AND ft.dt_geracao < ${fim}
      AND f.cd_controle > ${o.after} AND f.cd_controle <= ${last} AND ${universo}
    ORDER BY ft.dt_geracao, ft.cd_flfatura`);
  const porFicha = new Map<number, any[]>();
  for (const x of faturas) {
    const id = Number(x.cd_controle);
    (porFicha.get(id) || porFicha.set(id, []).get(id)!).push({
      cd_flfatura: Number(x.cd_flfatura),
      dt_geracao: day(x.dt_geracao),
      dt_inicio: day(x.dt_inicio),
      dt_fim: day(x.dt_fim),
      valor: Number(x.vl_fatura) || 0,
      complementar: t(x.fatura_complementar) === 'S',
      nr_nf: t(x.nr_nf),
    });
  }

  return {
    rows: fichas.map((r: any) => {
      const enc = day(r.dt_enc_ficha);
      return {
        cd_controle: Number(r.cd_controle),
        numero: `${t(r.numero_prefixo)}${fmtFicha(r.numero)}${t(r.numero_sufixo)}`,
        cd_empresa: Number(r.cd_empresa) || 0,
        nm_empresa: t(r.nm_empresa),
        situacao: enc && enc <= o.end ? 'encerrada' : 'aberta',
        cd_pessoa: t(r.cd_pessoa),
        cod_totvs: codTotvs(r.nr_cnpj_pessoa, r.nr_cpf_pessoa),
        nm_pessoa: t(r.nm_pessoa),
        dt_pedido: day(r.dt_pedido),
        dt_enc_ficha: enc,
        cobranca: t(r.ds_calcfat),
        email_cobranca: t(r.email_cobranca),
        email_contato: t(r.email_contato),
        email_cadastro: t(r.email_cadastro),
        fatura_anterior: r.ant_geracao ? { dt_geracao: day(r.ant_geracao), dt_fim: day(r.ant_fim), valor: Number(r.ant_valor) || 0 } : null,
        faturas: porFicha.get(Number(r.cd_controle)) || [],
      };
    }),
    next_after: last,
    has_more: fichas.length === o.limit,
  };
}