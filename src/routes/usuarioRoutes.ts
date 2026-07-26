import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/authMiddleware';
import { requireRoles } from '../middleware/roleMiddleware';
import {
  listarUsuarios,
  criarUsuario,
  obterMeuPerfil,
  atualizarMeuPerfil,
  trocarMinhaSenha,
  listarMinhasEmpresas,
  trocarMinhaEmpresa
} from '../controllers/usuarioController';

const router = Router();

router.use(authMiddleware);

router.get('/usuarios/me', asyncHandler(obterMeuPerfil));
router.put('/usuarios/me', asyncHandler(atualizarMeuPerfil));
router.post('/usuarios/me/trocar-senha', asyncHandler(trocarMinhaSenha));
router.get('/usuarios/me/empresas', asyncHandler(listarMinhasEmpresas));
router.post('/usuarios/me/trocar-empresa', asyncHandler(trocarMinhaEmpresa));

router.get('/usuarios', asyncHandler(listarUsuarios));
router.post('/usuarios', requireRoles(['GESTOR']), asyncHandler(criarUsuario));

export default router;
