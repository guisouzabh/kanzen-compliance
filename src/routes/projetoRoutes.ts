import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/authMiddleware';
import {
  listarProjetos,
  obterProjeto,
  criarProjeto,
  atualizarProjeto,
  deletarProjeto,
  listarAcoesDeProjeto,
  criarAcaoEmProjeto,
  atualizarAcaoEmProjeto,
  deletarAcaoEmProjeto,
  listarTurmas,
  obterTurma,
  criarTurma,
  atualizarTurma,
  deletarTurma,
  listarAuditoriaItens,
  obterAuditoriaItem,
  criarAuditoriaItem,
  atualizarAuditoriaItem,
  deletarAuditoriaItem
} from '../controllers/projetoController';

const router = Router();
router.use(authMiddleware);

// ─── Projetos (CRUD) ────────────────────────────────────────────────────────────
router.get('/projetos',     asyncHandler(listarProjetos));
router.post('/projetos',    asyncHandler(criarProjeto));
router.get('/projetos/:id', asyncHandler(obterProjeto));
router.put('/projetos/:id', asyncHandler(atualizarProjeto));
router.delete('/projetos/:id', asyncHandler(deletarProjeto));

// ─── Ações (Projeto de Ações) ───────────────────────────────────────────────────
router.get('/projetos/:projetoId/acoes',              asyncHandler(listarAcoesDeProjeto));
router.post('/projetos/:projetoId/acoes',             asyncHandler(criarAcaoEmProjeto));
router.put('/projetos/:projetoId/acoes/:itemId',      asyncHandler(atualizarAcaoEmProjeto));
router.delete('/projetos/:projetoId/acoes/:itemId',   asyncHandler(deletarAcaoEmProjeto));

// ─── Turmas (Projeto de Treinamento) ────────────────────────────────────────────
router.get('/projetos/:projetoId/turmas',             asyncHandler(listarTurmas));
router.post('/projetos/:projetoId/turmas',            asyncHandler(criarTurma));
router.get('/projetos/:projetoId/turmas/:itemId',     asyncHandler(obterTurma));
router.put('/projetos/:projetoId/turmas/:itemId',     asyncHandler(atualizarTurma));
router.delete('/projetos/:projetoId/turmas/:itemId',  asyncHandler(deletarTurma));

// ─── Itens de Auditoria (Projeto de Auditoria) ─────────────────────────────────
router.get('/projetos/:projetoId/auditoria-itens',            asyncHandler(listarAuditoriaItens));
router.post('/projetos/:projetoId/auditoria-itens',           asyncHandler(criarAuditoriaItem));
router.get('/projetos/:projetoId/auditoria-itens/:itemId',    asyncHandler(obterAuditoriaItem));
router.put('/projetos/:projetoId/auditoria-itens/:itemId',    asyncHandler(atualizarAuditoriaItem));
router.delete('/projetos/:projetoId/auditoria-itens/:itemId', asyncHandler(deletarAuditoriaItem));

export default router;
