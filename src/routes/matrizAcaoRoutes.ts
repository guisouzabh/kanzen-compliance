import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/authMiddleware';
import {
  listarMatrizAcoes,
  obterMatrizAcao,
  criarMatrizAcao,
  atualizarMatrizAcao,
  duplicarMatrizAcao,
  deletarMatrizAcao
} from '../controllers/matrizAcaoController';
import {
  listarAtividadesDeAcoesPorEmpresa,
  listarAtividadesDe,
  criarAtividadeDe,
  atualizarAtividade,
  deletarAtividade
} from '../controllers/atividadeController';

const router = Router();

router.use(authMiddleware);

router.get('/matriz-acoes/atividades/resumo', asyncHandler(listarAtividadesDeAcoesPorEmpresa));

router.get('/matriz-acoes', asyncHandler(listarMatrizAcoes));
router.get('/matriz-acoes/:id', asyncHandler(obterMatrizAcao));
router.post('/matriz-acoes', asyncHandler(criarMatrizAcao));
router.put('/matriz-acoes/:id', asyncHandler(atualizarMatrizAcao));
router.post('/matriz-acoes/:id/duplicar', asyncHandler(duplicarMatrizAcao));
router.delete('/matriz-acoes/:id', asyncHandler(deletarMatrizAcao));

router.get('/matriz-acoes/:acaoId/atividades', asyncHandler(listarAtividadesDe('ACAO', 'acaoId')));
router.post('/matriz-acoes/:acaoId/atividades', asyncHandler(criarAtividadeDe('ACAO', 'acaoId')));
router.put('/matriz-acoes/:acaoId/atividades/:atividadeId', asyncHandler(atualizarAtividade));
router.delete('/matriz-acoes/:acaoId/atividades/:atividadeId', asyncHandler(deletarAtividade));

export default router;
