import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppError } from '../errors/AppError';
import {
  obterOnboardingService,
  salvarProgressoOnboardingService,
  concluirOnboardingService
} from '../services/empresaOnboardingService';
import {
  empresaOnboardingSalvarSchema,
  empresaOnboardingConcluirSchema
} from '../validation/empresaOnboardingSchema';

export async function obterOnboarding(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const empresaId = Number(req.query.empresa_id);
  if (!req.query.empresa_id || Number.isNaN(empresaId)) {
    throw new AppError('empresa_id é obrigatório', 400);
  }
  const dados = await obterOnboardingService(tenantId, empresaId);
  return res.json(dados);
}

export async function salvarProgressoOnboarding(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const parseResult = empresaOnboardingSalvarSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const { empresa_id, etapa_atual, respostas } = parseResult.data;
  const dados = await salvarProgressoOnboardingService(tenantId, empresa_id, etapa_atual, respostas);
  return res.json(dados);
}

export async function concluirOnboarding(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const usuarioId = req.usuario?.id;
  const parseResult = empresaOnboardingConcluirSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const { empresa_id, respostas } = parseResult.data;
  const resultado = await concluirOnboardingService(tenantId, empresa_id, usuarioId, respostas);
  return res.json(resultado);
}
