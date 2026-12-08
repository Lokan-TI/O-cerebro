import { execRead } from '../../shared/erpConnection.ts';

const t = (v: unknown) => String(v ?? '').trim();

// Fichas por chamada: a lista de chaves entra no SQL, e o Sisloc aceita até 8.000 caracteres por consulta
// (500 chaves de até 10 dígitos ficam bem abaixo disso).
export const MAX_FICHAS = 500;

/** Chaves de ficha que podem entrar no SQL: de 1 a MAX_FICHAS números inteiros positivos. */
export function chavesValidas(ids: unknown) {
  return Array.isArray(ids) && ids.length > 0 && ids.length <= MAX_FICHAS
    && ids.every((id) => Number.isInteger(id) && id > 0 && id <= 2147483647);
}

// E-mails do contrato (cobrança e contato da ficha) e do cadastro do cliente das fichas pedidas pela chave: é o
// que a conferência de e-mail do go-live compara com o E-Mail lançado no TOTVS. Somente leitura.
export async function emailsFichas(source: Record<string, unknown>, ids: number[], scope: string) {
  const sql = `SELECT f.cd_controle, CAST(f.email_cobranca AS varchar(1000)) AS email_cobranca,
      CAST(f.email_contato AS varchar(1000)) AS email_contato, p.en_mail_pessoa AS email_cadastro
    FROM fich_loc f WITH (NOLOCK)
    LEFT JOIN pessoa p WITH (NOLOCK) ON p.cd_pessoa = f.cd_pessoa
    WHERE f.cd_controle IN (${ids.join(',')}) ${scope}`;
  const res: any = await execRead(source, sql.replace(/\s+/g, ' '), 40000);
  return (res?.recordset || []).map((r: any) => ({
    cd_controle: Number(r.cd_controle),
    email_cobranca: t(r.email_cobranca),
    email_contato: t(r.email_contato),
    email_cadastro: t(r.email_cadastro),
  }));
}