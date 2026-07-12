import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/authMiddleware';
import {
  atualizarRequisito,
  criarCheckin,
  criarRequisito,
  deletarRequisito,
  listarCheckins,
  listarRequisitos,
  obterRequisito
} from '../controllers/requisitoController';
import {
  listarAtividadesDe,
  criarAtividadeDe,
  atualizarAtividade,
  deletarAtividade
} from '../controllers/atividadeController';

const router = Router();

router.use(authMiddleware); // tudo abaixo exige login

router.get('/requisitos', asyncHandler(listarRequisitos));
router.post('/requisitos', asyncHandler(criarRequisito));
router.get('/requisitos/:id', asyncHandler(obterRequisito));
router.put('/requisitos/:id', asyncHandler(atualizarRequisito));
router.delete('/requisitos/:id', asyncHandler(deletarRequisito));

router.get('/requisitos/:id/checkins', asyncHandler(listarCheckins));
router.post('/requisitos/:id/checkins', asyncHandler(criarCheckin));

router.get('/requisitos/:id/atividades', asyncHandler(listarAtividadesDe('REQUISITO', 'id')));
router.post('/requisitos/:id/atividades', asyncHandler(criarAtividadeDe('REQUISITO', 'id')));
router.put('/requisitos/:id/atividades/:atividadeId', asyncHandler(atualizarAtividade));
router.delete('/requisitos/:id/atividades/:atividadeId', asyncHandler(deletarAtividade));

export default router;
