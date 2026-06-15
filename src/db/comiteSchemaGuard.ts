import { pool } from '../config/db';
import { RowDataPacket } from 'mysql2/promise';
import { AppError } from '../errors/AppError';

type CountRow = RowDataPacket & { total: number };
type ColumnMetaRow = RowDataPacket & { is_nullable: 'YES' | 'NO' };
type PresenceRow = RowDataPacket & { present: number };

let ensureComitesSchemaPromise: Promise<void> | null = null;

async function getEmpresaIdColumnMeta(): Promise<ColumnMetaRow | null> {
  const [rows] = await pool.query<ColumnMetaRow[]>(
    `
      SELECT is_nullable
        FROM information_schema.columns
       WHERE table_schema = DATABASE()
         AND table_name = 'comites'
         AND column_name = 'empresa_id'
       LIMIT 1
    `
  );

  return rows[0] ?? null;
}

async function indexExists(indexName: string): Promise<boolean> {
  const [rows] = await pool.query<PresenceRow[]>(
    `
      SELECT 1 AS present
        FROM information_schema.statistics
       WHERE table_schema = DATABASE()
         AND table_name = 'comites'
         AND index_name = ?
       LIMIT 1
    `,
    [indexName]
  );

  return rows.length > 0;
}

async function empresaForeignKeyExists(): Promise<boolean> {
  const [rows] = await pool.query<PresenceRow[]>(
    `
      SELECT 1 AS present
        FROM information_schema.key_column_usage
       WHERE table_schema = DATABASE()
         AND table_name = 'comites'
         AND column_name = 'empresa_id'
         AND referenced_table_name = 'empresas'
       LIMIT 1
    `
  );

  return rows.length > 0;
}

async function runEnsureComitesSchema(): Promise<void> {
  const empresaIdColumn = await getEmpresaIdColumnMeta();

  if (!empresaIdColumn) {
    await pool.query('ALTER TABLE comites ADD COLUMN empresa_id int NULL AFTER tenant_id');
  }

  await pool.query(`
    UPDATE comites c
    JOIN (
      SELECT tenant_id, MIN(id) AS empresa_id
        FROM empresas
       GROUP BY tenant_id
    ) e ON e.tenant_id = c.tenant_id
     SET c.empresa_id = e.empresa_id
   WHERE c.empresa_id IS NULL
  `);

  const [nullRows] = await pool.query<CountRow[]>(
    'SELECT COUNT(*) AS total FROM comites WHERE empresa_id IS NULL'
  );
  const nullCount = Number(nullRows[0]?.total ?? 0);
  if (nullCount > 0) {
    throw new AppError(
      'Não foi possível associar empresa_id a todos os comitês existentes. Verifique a tabela empresas para cada tenant.',
      500
    );
  }

  const empresaIdColumnAfterBackfill = await getEmpresaIdColumnMeta();
  if (empresaIdColumnAfterBackfill?.is_nullable === 'YES') {
    await pool.query('ALTER TABLE comites MODIFY COLUMN empresa_id int NOT NULL');
  }

  if (!(await indexExists('idx_comites_empresa'))) {
    await pool.query('ALTER TABLE comites ADD KEY idx_comites_empresa (empresa_id)');
  }

  if (!(await empresaForeignKeyExists())) {
    await pool.query(
      'ALTER TABLE comites ADD CONSTRAINT fk_comites_empresa FOREIGN KEY (empresa_id) REFERENCES empresas (id) ON DELETE CASCADE'
    );
  }

  if (!(await indexExists('uk_comites_tenant_empresa_nome'))) {
    if (await indexExists('uk_comites_tenant_nome')) {
      await pool.query('ALTER TABLE comites DROP INDEX uk_comites_tenant_nome');
    }
    await pool.query(
      'ALTER TABLE comites ADD UNIQUE KEY uk_comites_tenant_empresa_nome (tenant_id, empresa_id, nome)'
    );
  }
}

export async function ensureComitesSchema(): Promise<void> {
  if (!ensureComitesSchemaPromise) {
    ensureComitesSchemaPromise = runEnsureComitesSchema().catch((error) => {
      ensureComitesSchemaPromise = null;
      throw error;
    });
  }

  await ensureComitesSchemaPromise;
}
