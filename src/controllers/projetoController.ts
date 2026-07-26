import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppError } from '../errors/AppError';

import { projetoSchema } from '../validation/projetoSchema';
import { turmaTreinamentoSchema } from '../validation/turmaTreinamentoSchema';
import { auditoriaItemSchema } from '../validation/auditoriaItemSchema';
import { matrizAcaoSchema } from '../validation/matrizAcaoSchema';

import {
  listarProjetosService,
  obterProjetoPorIdService,
  criarProjetoService,
  atualizarProjetoService,
  deletarProjetoService
} from '../services/projetoService';
import {
  listarTurmasService,
  obterTurmaPorIdService,
  criarTurmaService,
  atualizarTurmaService,
  deletarTurmaService
} from '../services/turmaTreinamentoService';
import {
  listarAuditoriaItensService,
  obterAuditoriaItemPorIdService,
  criarAuditoriaItemService,
  atualizarAuditoriaItemService,
  deletarAuditoriaItemService
} from '../services/auditoriaItemService';
import {
  listarMatrizAcoesService,
  criarMatrizAcaoService,
  atualizarMatrizAcaoService,
  deletarMatrizAcaoService
} from '../services/matrizAcaoService';

function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
}

function parseProjetoId(req: AuthRequest): number {
  const id = Number(req.params.projetoId);
  if (Number.isNaN(id)) throw new AppError('projetoId inválido', 400);
  return id;
}

function parseItemId(req: AuthRequest): number {
  const id = Number(req.params.itemId);
  if (Number.isNaN(id)) throw new AppError('itemId inválido', 400);
  return id;
}

// ─── Projetos ──────────────────────────────────────────────────────────────────

export async function listarProjetos(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const filters = {
    empresaId:     toNumber(req.query.empresa_id),
    tipo:          req.query.tipo ? String(req.query.tipo) : undefined,
    status:        req.query.status ? String(req.query.status) : undefined,
    responsavelId: toNumber(req.query.responsavel_id),
    q:             req.query.q ? String(req.query.q) : undefined
  };
  const dados = await listarProjetosService(tenantId, filters);
  return res.json(dados);
}

export async function obterProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new AppError('ID inválido', 400);
  const dado = await obterProjetoPorIdService(id, tenantId);
  if (!dado) throw new AppError('Projeto não encontrado', 404);
  return res.json(dado);
}

export async function criarProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const parseResult = projetoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const novo = await criarProjetoService(parseResult.data as any, tenantId);
  return res.status(201).json(novo);
}

export async function atualizarProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new AppError('ID inválido', 400);
  const parseResult = projetoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const atualizado = await atualizarProjetoService(id, parseResult.data as any, tenantId);
  if (!atualizado) throw new AppError('Projeto não encontrado', 404);
  return res.json(atualizado);
}

export async function deletarProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new AppError('ID inválido', 400);
  const ok = await deletarProjetoService(id, tenantId);
  if (!ok) throw new AppError('Projeto não encontrado', 404);
  return res.status(204).send();
}

// ─── Ações (sub-recurso de Projeto de Ações) ───────────────────────────────────

export async function listarAcoesDeProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const dados = await listarMatrizAcoesService(tenantId, { projetoId });
  return res.json(dados);
}

export async function criarAcaoEmProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const parseResult = matrizAcaoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const novo = await criarMatrizAcaoService({ ...parseResult.data, projeto_id: projetoId } as any, tenantId);
  return res.status(201).json(novo);
}

export async function atualizarAcaoEmProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const itemId = parseItemId(req);
  const parseResult = matrizAcaoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const atualizado = await atualizarMatrizAcaoService(itemId, { ...parseResult.data, projeto_id: projetoId } as any, tenantId);
  if (!atualizado) throw new AppError('Ação não encontrada', 404);
  return res.json(atualizado);
}

export async function deletarAcaoEmProjeto(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  parseProjetoId(req);
  const itemId = parseItemId(req);
  const ok = await deletarMatrizAcaoService(itemId, tenantId);
  if (!ok) throw new AppError('Ação não encontrada', 404);
  return res.status(204).send();
}

// ─── Turmas de Treinamento ────────────────────────────────────────────────────

export async function listarTurmas(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const dados = await listarTurmasService(tenantId, projetoId);
  return res.json(dados);
}

export async function criarTurma(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const parseResult = turmaTreinamentoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const nova = await criarTurmaService(parseResult.data as any, tenantId, projetoId);
  return res.status(201).json(nova);
}

export async function atualizarTurma(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const itemId = parseItemId(req);
  const parseResult = turmaTreinamentoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const atualizada = await atualizarTurmaService(itemId, parseResult.data as any, tenantId, projetoId);
  if (!atualizada) throw new AppError('Turma não encontrada', 404);
  return res.json(atualizada);
}

export async function deletarTurma(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const itemId = parseItemId(req);
  const ok = await deletarTurmaService(itemId, tenantId, projetoId);
  if (!ok) throw new AppError('Turma não encontrada', 404);
  return res.status(204).send();
}

export async function obterTurma(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const itemId = parseItemId(req);
  const dado = await obterTurmaPorIdService(itemId, tenantId, projetoId);
  if (!dado) throw new AppError('Turma não encontrada', 404);
  return res.json(dado);
}

// ─── Itens de Auditoria ───────────────────────────────────────────────────────

export async function listarAuditoriaItens(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const dados = await listarAuditoriaItensService(tenantId, projetoId);
  return res.json(dados);
}

export async function criarAuditoriaItem(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const parseResult = auditoriaItemSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const novo = await criarAuditoriaItemService(parseResult.data as any, tenantId, projetoId);
  return res.status(201).json(novo);
}

export async function atualizarAuditoriaItem(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const itemId = parseItemId(req);
  const parseResult = auditoriaItemSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: parseResult.error.issues });
  }
  const atualizado = await atualizarAuditoriaItemService(itemId, parseResult.data as any, tenantId, projetoId);
  if (!atualizado) throw new AppError('Item de auditoria não encontrado', 404);
  return res.json(atualizado);
}

export async function deletarAuditoriaItem(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const itemId = parseItemId(req);
  const ok = await deletarAuditoriaItemService(itemId, tenantId, projetoId);
  if (!ok) throw new AppError('Item de auditoria não encontrado', 404);
  return res.status(204).send();
}

export async function obterAuditoriaItem(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const projetoId = parseProjetoId(req);
  const itemId = parseItemId(req);
  const dado = await obterAuditoriaItemPorIdService(itemId, tenantId, projetoId);
  if (!dado) throw new AppError('Item de auditoria não encontrado', 404);
  return res.json(dado);
}
