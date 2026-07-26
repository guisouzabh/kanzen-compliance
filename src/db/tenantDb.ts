import { pool } from '../config/db';

/**
 * Aviso (não bloqueante, apenas fora de produção) quando o SQL parece não respeitar a
 * convenção "primeira ? é sempre tenant_id" — ver `tenantQuery`/`tenantExecute` abaixo.
 *
 * Heurística: localiza a primeira ocorrência de `tenant_id = ?` (comparação, não coluna de
 * INSERT) e confere se o primeiro `?` do texto inteiro é exatamente esse. Se não for, algum
 * outro placeholder (tipicamente um `SET coluna = ?` antes do filtro de tenant) está na frente
 * e vai "roubar" o valor de tenantId que é sempre passado em primeiro lugar.
 *
 * Não se aplica a INSERTs (tenant_id normalmente é só mais uma coluna na lista, sem "= ?").
 */
function avisarSeTenantIdNaoEhPrimeiro(sql: string) {
  if (process.env.NODE_ENV === 'production') return;
  if (/^\s*insert/i.test(sql)) return;

  const primeiroPlaceholder = sql.indexOf('?');
  if (primeiroPlaceholder === -1) return;

  const match = /tenant_id\s*=\s*\?/i.exec(sql);
  if (!match) return;

  const placeholderDoTenantId = match.index + match[0].length - 1;
  if (placeholderDoTenantId !== primeiroPlaceholder) {
    console.warn(
      '[tenantDb] Possível bug de binding: o primeiro "?" desta query não é o "tenant_id = ?". ' +
        'O tenantId (sempre o primeiro valor bindado) vai cair no placeholder errado. ' +
        'Coloque "tenant_id = ?" como o primeiro placeholder do texto (em UPDATE, isso normalmente ' +
        'significa começar o SET com "SET tenant_id = ?, ..." e repassar tenantId de novo no WHERE).\nSQL:',
      sql
    );
  }
}

/**
 * SELECTs com tenant obrigatório.
 *
 * Contrato: `tenantId` é SEMPRE o primeiro valor bindado (`[tenantId, ...params]`).
 * Logo, a primeira `?` que aparecer no texto do SQL (da esquerda para a direita) TEM que ser a
 * comparação `tenant_id = ?`. Qualquer outra `?` antes dela recebe o tenantId por engano.
 *
 * Exemplo correto:
 *   tenantQuery(tenantId, 'SELECT * FROM empresas WHERE tenant_id = ? AND id = ?', [id])
 */
export async function tenantQuery<T>(
  tenantId: number,
  sql: string,
  params: any[] = []
): Promise<T[]> {
  avisarSeTenantIdNaoEhPrimeiro(sql);
  const [rows] = await pool.query(sql, [tenantId, ...params]);
  return rows as T[];
}

/**
 * INSERT/UPDATE/DELETE com tenant obrigatório.
 *
 * Mesmo contrato de `tenantQuery`. Cuidado especial em UPDATE: se o SET tiver qualquer
 * `coluna = ?` antes do WHERE, esse é o primeiro placeholder do texto — não o filtro de
 * tenant_id no WHERE. Nesses casos, repita `tenant_id = ?` também no início do SET:
 *
 *   tenantExecute(
 *     tenantId,
 *     'UPDATE foo SET tenant_id = ?, bar = ? WHERE tenant_id = ? AND id = ?',
 *     [barValue, tenantId, id]
 *   )
 *
 * (o tenantId do SET vem do prepend automático; o do WHERE precisa ser passado de novo em params)
 */
export async function tenantExecute(
  tenantId: number,
  sql: string,
  params: any[] = []
): Promise<any> {
  avisarSeTenantIdNaoEhPrimeiro(sql);
  const [result] = await pool.query(sql, [tenantId, ...params]);
  return result;
}
