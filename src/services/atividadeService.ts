import { tenantExecute, tenantQuery } from '../db/tenantDb';
import { AppError } from '../errors/AppError';
import { Atividade } from '../types/Atividade';

async function validarResponsavel(tenantId: number, responsavelId: number) {
  const rows = await tenantQuery<{ id: number }>(
    tenantId,
    'SELECT id FROM usuarios WHERE tenant_id = ? AND id = ?',
    [responsavelId]
  );
  if (!rows.length) throw new AppError('Responsável inválido para este tenant', 400);
}

export async function listarAtividadesService(
  tenantId: number,
  origemTyp: string,
  origemId: number
): Promise<Atividade[]> {
  return tenantQuery<Atividade>(
    tenantId,
    `
      SELECT a.*, u.nome AS responsavel_nome
        FROM atividades a
        LEFT JOIN usuarios u ON u.id = a.responsavel_id AND u.tenant_id = a.tenant_id
       WHERE a.tenant_id = ? AND a.origem_typ = ? AND a.origem_id = ?
       ORDER BY a.id DESC
    `,
    [origemTyp, origemId]
  );
}

export async function listarAtividadesDeAcoesPorEmpresaService(
  tenantId: number,
  empresaId: number
): Promise<Array<Atividade & { acao_projeto_id: number | null; acao_titulo: string }>> {
  return tenantQuery<Atividade & { acao_projeto_id: number | null; acao_titulo: string }>(
    tenantId,
    `
      SELECT a.*, u.nome AS responsavel_nome, m.projeto_id AS acao_projeto_id, m.acao AS acao_titulo
        FROM atividades a
        JOIN matriz_acoes m ON m.id = a.origem_id AND m.tenant_id = a.tenant_id
        LEFT JOIN usuarios u ON u.id = a.responsavel_id AND u.tenant_id = a.tenant_id
       WHERE a.tenant_id = ? AND a.origem_typ = 'ACAO' AND m.empresa_id = ?
       ORDER BY a.id DESC
    `,
    [empresaId]
  );
}

export async function obterAtividadePorIdService(
  id: number,
  tenantId: number
): Promise<Atividade | null> {
  const rows = await tenantQuery<Atividade>(
    tenantId,
    `
      SELECT a.*, u.nome AS responsavel_nome
        FROM atividades a
        LEFT JOIN usuarios u ON u.id = a.responsavel_id AND u.tenant_id = a.tenant_id
       WHERE a.tenant_id = ? AND a.id = ?
    `,
    [id]
  );
  return rows[0] ?? null;
}

export async function criarAtividadeService(
  origemTyp: string,
  origemId: number,
  dados: Atividade,
  tenantId: number
): Promise<Atividade> {
  if (dados.responsavel_id) {
    await validarResponsavel(tenantId, dados.responsavel_id);
  }

  const status = dados.status ?? 'PLANEJADA';
  const dataConclusao = status === 'CONCLUIDA' ? new Date() : null;

  const result = await tenantExecute(
    tenantId,
    `
      INSERT INTO atividades (
        tenant_id, origem_typ, origem_id, titulo, descricao, status, problema, prazo, data_conclusao, responsavel_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      origemTyp,
      origemId,
      dados.titulo,
      dados.descricao ?? null,
      status,
      dados.problema ?? false,
      dados.prazo ?? null,
      dataConclusao,
      dados.responsavel_id ?? null
    ]
  );

  const id = (result as any).insertId;
  const criada = await obterAtividadePorIdService(id, tenantId);
  return (
    criada ?? {
      ...dados,
      id,
      tenant_id: tenantId,
      origem_typ: origemTyp,
      origem_id: origemId,
      status,
      data_conclusao: dataConclusao
    }
  );
}

export async function atualizarAtividadeService(
  id: number,
  dados: Atividade,
  tenantId: number
): Promise<Atividade | null> {
  if (dados.responsavel_id) {
    await validarResponsavel(tenantId, dados.responsavel_id);
  }

  const status = dados.status ?? 'PLANEJADA';

  const result = await tenantExecute(
    tenantId,
    `
      UPDATE atividades
         SET tenant_id = ?,
             data_conclusao = CASE
               WHEN ? = 'CONCLUIDA' AND status <> 'CONCLUIDA' THEN NOW()
               WHEN ? <> 'CONCLUIDA' THEN NULL
               ELSE data_conclusao
             END,
             titulo = ?,
             descricao = ?,
             status = ?,
             problema = ?,
             prazo = ?,
             responsavel_id = ?
       WHERE tenant_id = ? AND id = ?
    `,
    [
      status,
      status,
      dados.titulo,
      dados.descricao ?? null,
      status,
      dados.problema ?? false,
      dados.prazo ?? null,
      dados.responsavel_id ?? null,
      tenantId,
      id
    ]
  );

  const { affectedRows } = result as any;
  if (!affectedRows) return null;

  return obterAtividadePorIdService(id, tenantId);
}

export async function deletarAtividadeService(id: number, tenantId: number): Promise<boolean> {
  const result = await tenantExecute(
    tenantId,
    'DELETE FROM atividades WHERE tenant_id = ? AND id = ?',
    [id]
  );
  return (result as any).affectedRows > 0;
}
