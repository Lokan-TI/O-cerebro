import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { canView, scopedEmpresa } from '../../shared/access.ts';
import { execRead } from '../../shared/erpConnection.ts';
import { empFilter } from '../../shared/empresaScope.ts';
import { isAberta, isExpedida } from '../../shared/fichaLifecycle.ts';

// Peças enviadas por quantidade, sem patrimônio, que estão em clientes: andaimes e escoramento, pela classificação
// de famílias do Cérebro (GrupoFamilia), nos contratos abertos do Sisloc.
// Saldo = remessas expedidas − devoluções com entrada no estoque, por contrato e item. É a regra do próprio Sisloc:
// enquanto a devolução não tem entrada, ele mantém o equipamento como locado. O que já tem devolução registrada e
// ainda não entrou vai em "pendente", que faz parte do saldo.
// O contrato cujo cliente é uma empresa do próprio grupo (transferência entre unidades) leva o nome dela em "unidade".
const FAMILIAS = ['ANDAIMES', 'ESCORAMENTO'];
const rs = (r: any) => (Array.isArray(r?.recordset) ? r.recordset : []);
const num = (v: unknown) => Number(v) || 0;
const txt = (v: unknown) => String(v ?? '').trim();

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!canView(user)) return Response.json({ error: 'Consulta restrita a administradores e gestores.' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    let source: any = { credential_reference: 'env' };
    if (body?.source_id) {
      source = await base44.asServiceRole.entities.ErpDataSource.get(body.source_id).catch((e: any) => (e?.status === 404 ? null : Promise.reject(e)));
      if (!source || source.is_active === false) return Response.json({ error: 'Fonte de dados indisponível.' }, { status: 404 });
    }

    const classificados = await base44.asServiceRole.entities.GrupoFamilia.filter({ familia: { $in: FAMILIAS } });
    const familiaDe = new Map<number, string>(classificados.map((g: any) => [Number(g.cd_grupo), g.familia]));
    const grupos = [...familiaDe.keys()].filter(Number.isFinite).join(',');
    if (!grupos) return Response.json({ error: 'Nenhum grupo classificado como andaime ou escoramento.' }, { status: 400 });

    // Coordenador só vê os contratos da empresa dele.
    const empresa = scopedEmpresa(user, null);
    const abertos = `${isAberta('f')} ${empFilter('f')}${empresa == null ? '' : ` AND f.cd_empresa = ${Number(empresa) || -1}`}`;

    const sqlSaldos = `SELECT f.cd_controle, e.cd_equipto,
        SUM(e.qt_remessa) - SUM(ISNULL(dv.entrou, 0)) AS saldo, SUM(ISNULL(dv.pendente, 0)) AS pendente
      FROM fich_loc f WITH (NOLOCK)
      JOIN fl_remessa r WITH (NOLOCK) ON r.cd_controle = f.cd_controle
      JOIN fl_rem_equ e WITH (NOLOCK) ON e.cd_flremessa = r.cd_flremessa
      JOIN equipto q WITH (NOLOCK) ON q.cd_equipto = e.cd_equipto
      OUTER APPLY (SELECT SUM(CASE WHEN v.dt_entrada IS NOT NULL THEN d.qt_devolucao ELSE 0 END) AS entrou,
          SUM(CASE WHEN v.dt_entrada IS NULL THEN d.qt_devolucao ELSE 0 END) AS pendente
        FROM fl_dev_equ d WITH (NOLOCK) JOIN fl_devolucao v WITH (NOLOCK) ON v.cd_fldevolucao = d.cd_fldevolucao
        WHERE d.cd_flremequ = e.cd_flremequ AND ISNULL(v.fl_dev_cancelada, 'N') = 'N') dv
      WHERE ${abertos} AND ${isExpedida('r')} AND e.cd_patrimonio IS NULL AND q.cd_grupo IN (${grupos})
      GROUP BY f.cd_controle, e.cd_equipto
      HAVING SUM(e.qt_remessa) > SUM(ISNULL(dv.entrou, 0))`;
    const sqlContratos = `SELECT f.cd_controle, f.cd_pessoa, p.nm_pessoa,
        COALESCE(NULLIF(LTRIM(RTRIM(p.nr_cnpj_pessoa)), ''), p.nr_cpf_pessoa) AS doc,
        (SELECT TOP 1 COALESCE(NULLIF(LTRIM(RTRIM(em.nm_apelido)), ''), em.nm_fan_empresa)
          FROM empresa em WITH (NOLOCK) WHERE em.cd_pessoa = f.cd_pessoa) AS unidade
      FROM fich_loc f WITH (NOLOCK) LEFT JOIN pessoa p WITH (NOLOCK) ON p.cd_pessoa = f.cd_pessoa
      WHERE ${abertos}`;
    const sqlItens = `SELECT q.cd_equipto, q.codigo, q.nm_equipto, q.cd_grupo, g.nm_grupo,
        COALESCE(NULLIF(q.peso_liquido, 0), q.peso_bruto, 0) AS peso
      FROM equipto q WITH (NOLOCK) LEFT JOIN grupo g WITH (NOLOCK) ON g.cd_grupo = q.cd_grupo
      WHERE q.cd_grupo IN (${grupos})`;
    // Até quando o Sisloc tem movimento (datas no futuro são erro de digitação e ficam de fora).
    const sqlPosicao = `SELECT CONVERT(char(10), (SELECT MAX(r.dt_saida) FROM fl_remessa r WITH (NOLOCK)
          WHERE r.dt_saida < DATEADD(day, 1, GETDATE()) AND ISNULL(r.fl_rem_cancelada, 'N') = 'N'), 120) AS ultima_saida,
        CONVERT(char(10), (SELECT MAX(d.dt_entrada) FROM fl_devolucao d WITH (NOLOCK)
          WHERE d.dt_entrada < DATEADD(day, 1, GETDATE()) AND ISNULL(d.fl_dev_cancelada, 'N') = 'N'), 120) AS ultima_entrada`;

    // Uma consulta por vez: o Sisloc não aguenta consultas simultâneas.
    const saldos = rs(await execRead(source, sqlSaldos, 60000));
    const contratos = new Map<number, any>(rs(await execRead(source, sqlContratos, 30000)).map((c: any) => [c.cd_controle, c]));
    const itens = new Map<number, any>(rs(await execRead(source, sqlItens, 30000)).map((i: any) => [i.cd_equipto, i]));
    const [posicao] = rs(await execRead(source, sqlPosicao, 30000));

    const validos = saldos.filter((s: any) => contratos.has(s.cd_controle) && itens.has(s.cd_equipto));
    const dosSaldos = (mapa: Map<number, any>, campo: string) => [...new Set(validos.map((s: any) => s[campo]))].map((id) => mapa.get(id as number));
    return Response.json({
      saldos: validos.map((s: any) => [s.cd_controle, s.cd_equipto, num(s.saldo), Math.min(num(s.pendente), num(s.saldo))]),
      contratos: dosSaldos(contratos, 'cd_controle').map((c: any) => ({
        id: c.cd_controle, cd_pessoa: c.cd_pessoa, cliente: txt(c.nm_pessoa) || 'Sem cliente informado', doc: txt(c.doc), unidade: txt(c.unidade),
      })),
      itens: dosSaldos(itens, 'cd_equipto').map((i: any) => ({
        id: i.cd_equipto, codigo: txt(i.codigo), nome: txt(i.nm_equipto), cd_grupo: num(i.cd_grupo),
        grupo: txt(i.nm_grupo) || `Grupo ${i.cd_grupo}`, familia: familiaDe.get(Number(i.cd_grupo)), peso: num(i.peso),
      })),
      posicao: { ultima_saida: txt(posicao?.ultima_saida), ultima_entrada: txt(posicao?.ultima_entrada) },
      generated_at: new Date().toISOString(),
      queries: [
        { label: 'Saldo de peças por contrato e item', description: 'fl_rem_equ sem patrimônio − fl_dev_equ com entrada, contratos abertos', sql: sqlSaldos },
        { label: 'Contratos abertos e clientes', description: 'fich_loc + pessoa; "unidade" quando o cliente é uma empresa do grupo', sql: sqlContratos },
        { label: 'Peso de cada item', description: 'equipto — peso líquido (ou o bruto, quando não há líquido)', sql: sqlItens },
        { label: 'Último movimento no Sisloc', description: 'última remessa expedida e última entrada de devolução', sql: sqlPosicao },
      ],
    });
  } catch (error) {
    return Response.json({ error: (error as Error)?.message || String(error) }, { status: 500 });
  }
}