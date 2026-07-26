import { tenantExecute, tenantQuery } from '../db/tenantDb';
import { AppError } from '../errors/AppError';
import { Projeto } from '../types/Projeto';

interface ProjetoFilters {
  empresaId?: number;
  tipo?: string;
  status?: string;
  responsavelId?: number;
  q?: string;
}

async function validarEmpresa(tenantId: number, empresaId: number) {
  const rows = await tenantQuery<{ id: number }>(
    tenantId,
    'SELECT id FROM empresas WHERE tenant_id = ? AND id = ?',
    [empresaId]
  );
  if (!rows.length) throw new AppError('Empresa inválida para este tenant', 400);
}

async function validarResponsavel(tenantId: number, responsavelId: number) {
  const rows = await tenantQuery<{ id: number }>(
    tenantId,
    'SELECT id FROM usuarios WHERE tenant_id = ? AND id = ?',
    [responsavelId]
  );
  if (!rows.length) throw new AppError('Responsável inválido para este tenant', 400);
}

export async function listarProjetosService(
  tenantId: number,
  filters: ProjetoFilters = {}
): Promise<Projeto[]> {
  const conditions: string[] = ['p.tenant_id = ?'];
  const params: Array<string | number> = [tenantId];

  if (filters.empresaId) {
    conditions.push('p.empresa_id = ?');
    params.push(filters.empresaId);
  }
  if (filters.tipo) {
    conditions.push('p.tipo = ?');
    params.push(filters.tipo);
  }
  if (filters.status) {
    conditions.push('p.status = ?');
    params.push(filters.status);
  }
  if (filters.responsavelId) {
    conditions.push('p.responsavel_id = ?');
    params.push(filters.responsavelId);
  }
  if (filters.q) {
    conditions.push('(p.nome LIKE ? OR p.descricao LIKE ?)');
    params.push(`%${filters.q}%`, `%${filters.q}%`);
  }

  const sql = `
    SELECT p.*, e.nome AS empresa_nome, u.nome AS responsavel_nome
      FROM projetos p
      JOIN empresas e ON e.id = p.empresa_id AND e.tenant_id = p.tenant_id
      LEFT JOIN usuarios u ON u.id = p.responsavel_id AND u.tenant_id = p.tenant_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY p.id DESC
  `;

  return tenantQuery<Projeto>(tenantId, sql, params.slice(1));
}

export async function obterProjetoPorIdService(
  id: number,
  tenantId: number
): Promise<Projeto | null> {
  const rows = await tenantQuery<Projeto>(
    tenantId,
    `
      SELECT p.*, e.nome AS empresa_nome, u.nome AS responsavel_nome
        FROM projetos p
        JOIN empresas e ON e.id = p.empresa_id AND e.tenant_id = p.tenant_id
        LEFT JOIN usuarios u ON u.id = p.responsavel_id AND u.tenant_id = p.tenant_id
       WHERE p.tenant_id = ? AND p.id = ?
    `,
    [id]
  );
  return rows[0] ?? null;
}

export async function criarProjetoService(
  dados: Projeto,
  tenantId: number
): Promise<Projeto> {
  await validarEmpresa(tenantId, dados.empresa_id);
  if (dados.responsavel_id) {
    await validarResponsavel(tenantId, dados.responsavel_id);
  }

  const status = dados.status ?? 'RASCUNHO';

  const result = await tenantExecute(
    tenantId,
    `
      INSERT INTO projetos (tenant_id, empresa_id, tipo, nome, descricao, status, responsavel_id, data_inicio, data_fim)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      dados.empresa_id,
      dados.tipo,
      dados.nome,
      dados.descricao ?? null,
      status,
      dados.responsavel_id ?? null,
      dados.data_inicio ?? null,
      dados.data_fim ?? null
    ]
  );

  const id = (result as any).insertId;
  const criado = await obterProjetoPorIdService(id, tenantId);
  return criado!;
}

export async function atualizarProjetoService(
  id: number,
  dados: Projeto,
  tenantId: number
): Promise<Projeto | null> {
  await validarEmpresa(tenantId, dados.empresa_id);
  if (dados.responsavel_id) {
    await validarResponsavel(tenantId, dados.responsavel_id);
  }

  const status = dados.status ?? 'RASCUNHO';

  const result = await tenantExecute(
    tenantId,
    `
      UPDATE projetos
         SET tenant_id      = ?,
             empresa_id     = ?,
             tipo           = ?,
             nome           = ?,
             descricao      = ?,
             status         = ?,
             responsavel_id = ?,
             data_inicio    = ?,
             data_fim       = ?
       WHERE tenant_id = ? AND id = ?
    `,
    [
      dados.empresa_id,
      dados.tipo,
      dados.nome,
      dados.descricao ?? null,
      status,
      dados.responsavel_id ?? null,
      dados.data_inicio ?? null,
      dados.data_fim ?? null,
      tenantId,
      id
    ]
  );

  const { affectedRows } = result as any;
  if (!affectedRows) return null;

  return obterProjetoPorIdService(id, tenantId);
}

export async function deletarProjetoService(
  id: number,
  tenantId: number
): Promise<boolean> {
  const projetos = await tenantQuery<{ id: number; tipo: string }>(
    tenantId,
    'SELECT id, tipo FROM projetos WHERE tenant_id = ? AND id = ?',
    [id]
  );

  const projeto = projetos[0];
  if (!projeto) return false;

  if (projeto.tipo === 'ACOES') {
    const vinculadas = await tenantQuery<{ total: number }>(
      tenantId,
      'SELECT COUNT(*) AS total FROM matriz_acoes WHERE tenant_id = ? AND projeto_id = ?',
      [id]
    );
    const totalAcoes = Number(vinculadas[0]?.total || 0);
    if (totalAcoes > 0) {
      throw new AppError(
        'Não é possível excluir o projeto: existem ações vinculadas. Remova as ações primeiro.',
        409
      );
    }
  }

  const result = await tenantExecute(
    tenantId,
    'DELETE FROM projetos WHERE tenant_id = ? AND id = ?',
    [id]
  );
  return (result as any).affectedRows > 0;
}

export async function validarProjetoDoTenant(
  tenantId: number,
  projetoId: number,
  tipo?: string
): Promise<void> {
  const sql = tipo
    ? 'SELECT id FROM projetos WHERE tenant_id = ? AND id = ? AND tipo = ?'
    : 'SELECT id FROM projetos WHERE tenant_id = ? AND id = ?';
  const params = tipo ? [projetoId, tipo] : [projetoId];
  const rows = await tenantQuery<{ id: number }>(tenantId, sql, params);
  if (!rows.length) throw new AppError('Projeto não encontrado', 404);
}
