import { tenantExecute, tenantQuery } from '../db/tenantDb';
import { AppError } from '../errors/AppError';
import { Empresa } from '../types/Empresa';
import { gerarTokenParaUsuarioService } from './authService';

async function possuiVinculos(tenantId: number, usuarioId: number): Promise<boolean> {
  const rows = await tenantQuery<{ id: number }>(
    tenantId,
    'SELECT id FROM usuario_empresas WHERE tenant_id = ? AND usuario_id = ? LIMIT 1',
    [usuarioId]
  );
  return rows.length > 0;
}

export async function listarEmpresasDoUsuarioService(
  tenantId: number,
  usuarioId: number
): Promise<Empresa[]> {
  const vinculadas = await tenantQuery<Empresa>(
    tenantId,
    `
      SELECT e.*
        FROM empresas e
        JOIN usuario_empresas ue ON ue.empresa_id = e.id AND ue.tenant_id = e.tenant_id
       WHERE ue.tenant_id = ? AND ue.usuario_id = ?
       ORDER BY e.nome
    `,
    [usuarioId]
  );

  if (vinculadas.length) return vinculadas;

  // Usuário ainda sem vínculo explícito (ex.: criado antes do recurso de multi-empresa):
  // mantém o comportamento anterior de enxergar todas as empresas do tenant.
  return tenantQuery<Empresa>(tenantId, 'SELECT * FROM empresas WHERE tenant_id = ? ORDER BY nome', []);
}

export async function trocarEmpresaAtivaService(
  tenantId: number,
  usuarioId: number,
  empresaId: number
): Promise<{ token: string }> {
  const vinculo = await tenantQuery<{ id: number }>(
    tenantId,
    'SELECT id FROM usuario_empresas WHERE tenant_id = ? AND usuario_id = ? AND empresa_id = ?',
    [usuarioId, empresaId]
  );

  if (!vinculo.length) {
    const temAlgumVinculo = await possuiVinculos(tenantId, usuarioId);
    if (temAlgumVinculo) {
      throw new AppError('Você não tem acesso a esta empresa', 403);
    }

    const empresaDoTenant = await tenantQuery<{ id: number }>(
      tenantId,
      'SELECT id FROM empresas WHERE tenant_id = ? AND id = ?',
      [empresaId]
    );
    if (!empresaDoTenant.length) {
      throw new AppError('Você não tem acesso a esta empresa', 403);
    }
  }

  await tenantExecute(
    tenantId,
    'UPDATE usuarios SET tenant_id = ?, empresa_id = ? WHERE tenant_id = ? AND id = ?',
    [empresaId, tenantId, usuarioId]
  );

  const token = await gerarTokenParaUsuarioService(usuarioId);
  return { token };
}
