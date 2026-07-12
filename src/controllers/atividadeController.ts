import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppError } from '../errors/AppError';
import {
  listarAtividadesService,
  listarAtividadesDeAcoesPorEmpresaService,
  obterAtividadePorIdService,
  criarAtividadeService,
  atualizarAtividadeService,
  deletarAtividadeService
} from '../services/atividadeService';
import { atividadeSchema } from '../validation/atividadeSchema';
import { usuarioTemAcessoRequisito } from '../services/requisitoService';

function parseId(value: unknown, label: string): number {
  const id = Number(value);
  if (Number.isNaN(id)) throw new AppError(`${label} inválido`, 400);
  return id;
}

async function verificarAcessoOrigem(
  req: AuthRequest,
  origemTyp: string,
  origemId: number
): Promise<void> {
  if (origemTyp === 'REQUISITO' && req.usuario?.role === 'USUARIO_TAREFA') {
    const permitido = await usuarioTemAcessoRequisito(req.usuario.tenantId, origemId, req.usuario.id);
    if (!permitido) throw new AppError('Acesso negado', 403);
  }
}

export async function listarAtividadesDeAcoesPorEmpresa(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const empresaId = parseId(req.query.empresa_id, 'empresa_id');
  const dados = await listarAtividadesDeAcoesPorEmpresaService(tenantId, empresaId);
  return res.json(dados);
}

export function listarAtividadesDe(origemTyp: string, paramName: string) {
  return async (req: AuthRequest, res: Response) => {
    const tenantId = req.usuario!.tenantId;
    const origemId = parseId(req.params[paramName], paramName);
    await verificarAcessoOrigem(req, origemTyp, origemId);

    const dados = await listarAtividadesService(tenantId, origemTyp, origemId);
    return res.json(dados);
  };
}

export function criarAtividadeDe(origemTyp: string, paramName: string) {
  return async (req: AuthRequest, res: Response) => {
    const tenantId = req.usuario!.tenantId;
    const origemId = parseId(req.params[paramName], paramName);
    await verificarAcessoOrigem(req, origemTyp, origemId);

    const parseResult = atividadeSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
    }

    const nova = await criarAtividadeService(origemTyp, origemId, parseResult.data as any, tenantId);
    return res.status(201).json(nova);
  };
}

export async function atualizarAtividade(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = parseId(req.params.atividadeId, 'atividadeId');

  const existente = await obterAtividadePorIdService(id, tenantId);
  if (!existente) throw new AppError('Atividade não encontrada', 404);
  await verificarAcessoOrigem(req, existente.origem_typ, existente.origem_id);

  const parseResult = atividadeSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }

  const atualizada = await atualizarAtividadeService(id, parseResult.data as any, tenantId);
  if (!atualizada) throw new AppError('Atividade não encontrada', 404);
  return res.json(atualizada);
}

export async function deletarAtividade(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = parseId(req.params.atividadeId, 'atividadeId');

  const existente = await obterAtividadePorIdService(id, tenantId);
  if (!existente) throw new AppError('Atividade não encontrada', 404);
  await verificarAcessoOrigem(req, existente.origem_typ, existente.origem_id);

  const ok = await deletarAtividadeService(id, tenantId);
  if (!ok) throw new AppError('Atividade não encontrada', 404);
  return res.status(204).send();
}
