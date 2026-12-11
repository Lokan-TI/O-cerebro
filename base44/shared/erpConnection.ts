import sql from 'npm:mssql@10.0.1';

// Conexão por fonte carregada no pedido: a chave é o próprio objeto da fonte, que cada pedido monta
// para si. As consultas de um mesmo pedido reaproveitam a conexão e um pedido nunca usa a conexão
// aberta por outro, o que a plataforma não permite ("Cannot perform I/O on behalf of a different
// request"). Por isso não se usa sql.connect, que guarda uma conexão global para todos os pedidos.
const sessions = new WeakMap();

// O pool do mssql abre uma conexão só para testar a configuração e a fecha antes da primeira
// consulta. Aqui essa conexão é aproveitada, e cada pedido abre uma conexão em vez de duas.
class RequestPool extends sql.ConnectionPool {
  _poolDestroy(connection) {
    if (this._connecting) {
      this._probe = connection;
      return Promise.resolve();
    }
    return super._poolDestroy(connection);
  }

  _poolCreate() {
    const probe = this._probe;
    if (!probe) return super._poolCreate();
    this._probe = null;
    return Promise.resolve(probe);
  }
}

// P0-01 — credential resolution order:
//   1. password_secret_name → platform secret (correct form)
//   2. source.password      → DEPRECATED plaintext column, kept only for sources
//                             not yet migrated. Logged so the migration is visible.
export function resolvePassword(source) {
  const secretName = (source?.password_secret_name || '').trim();
  if (secretName) {
    const fromSecret = Deno.env.get(secretName);
    if (!fromSecret) {
      throw new Error(`O secret "${secretName}" não está configurado na plataforma para esta fonte.`);
    }
    return fromSecret;
  }
  if (source?.password) {
    console.warn(`[P0-01] Fonte "${source?.name || source?.id}" ainda usa senha armazenada na entidade. Migrar para password_secret_name.`);
    return source.password;
  }
  return null;
}

// Reports how a source's credential is resolved — used by the UI, never exposes the value.
export function credentialOrigin(source) {
  if (source?.credential_reference === 'env') return 'env';
  if ((source?.password_secret_name || '').trim()) return 'secret';
  if (source?.password) return 'entity_legacy';
  return 'missing';
}

// Build a mssql connection config + DW_API client id from a source record.
// credential_reference "env" → uses platform environment variables (Matriz).
// Otherwise → uses the entity-stored connection fields.
export function buildConfig(source) {
  if (!source) return null;
  if (source.credential_reference === 'env') {
    // O Client ID DW_API identifica a unidade no wrapper SISLOC — quando a fonte
    // declara o seu, ele prevalece sobre o da Matriz (variável de ambiente).
    const clientId = (source.dw_api_client_id || '').trim() || Deno.env.get('DW_API_CLIENT_ID');
    const host = Deno.env.get('SQL_SERVER_HOST');
    if (!clientId || !host) return null;
    return {
      config: {
        server: host,
        port: parseInt(Deno.env.get('SQL_SERVER_PORT') || '1433'),
        database: Deno.env.get('SQL_SERVER_DATABASE'),
        user: Deno.env.get('SQL_SERVER_USER'),
        password: Deno.env.get('SQL_SERVER_PASSWORD'),
        options: { encrypt: false, trustServerCertificate: true },
        requestTimeout: 15000,
      },
      clientId,
    };
  }
  if (!source.host || !source.database_name) return null;
  const password = resolvePassword(source);
  if (password == null) return null;
  return {
    config: {
      server: source.host,
      port: parseInt(source.port) || 1433,
      database: source.database_name,
      user: source.username,
      password,
      options: { encrypt: !!source.use_ssl, trustServerCertificate: true },
      requestTimeout: (source.connection_timeout || 25) * 1000,
    },
    clientId: source.dw_api_client_id || null,
  };
}

function openPool(source, config) {
  let entry = sessions.get(source);
  if (!entry) {
    const pool = new RequestPool({
      ...config,
      connectionTimeout: 10000,
      pool: { max: 1, min: 0, idleTimeoutMillis: 30000 },
    });
    // Sem ouvinte, um erro de rede na conexão derrubaria a função; ele já chega a quem fez a consulta.
    pool.on('error', () => {});
    entry = pool.connect();
    sessions.set(source, entry);
  }
  return entry;
}

// Fecha a conexão da fonte e a esquece, para a próxima consulta abrir uma nova.
async function discard(source) {
  const entry = sessions.get(source);
  if (!entry) return;
  sessions.delete(source);
  let timer;
  await Promise.race([
    entry.then((pool) => pool.close()).catch(() => {}),
    new Promise((resolve) => { timer = setTimeout(resolve, 2000); }),
  ]);
  clearTimeout(timer);
}

// Hard wall-clock limit: mssql's requestTimeout does not cover pool connect, so a wedged
// connection could hang the worker indefinitely.
function withDeadline(promise, ms, label) {
  let timer;
  const guard = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${label}: o banco não respondeu em ${Math.round(ms / 1000)}s.`)),
      ms,
    );
  });
  return Promise.race([promise, guard]).finally(() => clearTimeout(timer));
}

// Run a query on the connection this request holds for the source.
// Optional `timeoutMs` overrides the pool's default requestTimeout (heavy ETL queries
// can afford longer limits since refreshErpData is fire-and-forget with status polling).
export async function runQuery(source, execSql, timeoutMs) {
  const built = buildConfig(source);
  if (!built) throw new Error('Configuração de conexão incompleta para a fonte selecionada.');
  const limit = timeoutMs && timeoutMs > 0 ? timeoutMs : 30000;
  const attempt = () => {
    let request;
    return withDeadline(
      (async () => {
        const pool = await openPool(source, built.config);
        request = pool.request();
        request.requestTimeout = limit;
        return await request.query(execSql);
      })(),
      limit,
      'Consulta ao ERP',
    ).catch(async (e) => {
      // Erro devolvido pelo próprio SQL Server (EREQUEST): a conexão está boa e continua em uso.
      // Nos demais (rede, tempo esgotado), fecha para a próxima tentativa abrir outra em vez de
      // reusar uma conexão travada.
      if (e?.code !== 'EREQUEST') {
        try { request?.cancel(); } catch {}
        await discard(source);
      }
      throw e;
    });
  };

  // A primeira falha é repetida uma vez, já com conexão nova (o wrapper DW_API às vezes encerra
  // a sessão entre consultas).
  return await attempt().catch(() => attempt());
}

// Runs a read query respecting the DW_API wrapper when the source has a client id (SISLOC).
export async function execRead(source, querySql, timeoutMs) {
  const built = buildConfig(source);
  if (!built) throw new Error('Configuração de conexão incompleta para a fonte selecionada.');
  const escaped = querySql.replace(/'/g, "''");
  const execSql = built.clientId ? `EXEC DW_API '${built.clientId}', '${escaped}'` : querySql;
  return await runQuery(source, execSql, timeoutMs);
}

export async function closePool(source) {
  await discard(source);
}