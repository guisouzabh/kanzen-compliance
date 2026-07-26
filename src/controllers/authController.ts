import { Request, Response } from 'express';
import { registrarUsuarioService, loginService } from '../services/authService';
import {
  redefinirSenhaComCodigoService,
  solicitarRecuperacaoSenhaService,
  validarCodigoRecuperacaoService
} from '../services/passwordRecoveryService';
import { asyncHandler } from '../utils/asyncHandler';

export const registrarUsuario = asyncHandler(async (req: Request, res: Response) => {
  const { nome, email, senha, foto_url, tenant_id, empresa_id, area_id } = req.body;

  if (!nome || !email || !senha || !tenant_id) {
    return res.status(400).json({ erro: 'nome, email, senha e tenantId são obrigatórios' });
  }

  const usuario = await registrarUsuarioService({
    nome,
    email,
    senha,
    foto_url,
    tenant_id,
    empresa_id,
    area_id
  });
  return res.status(201).json(usuario);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ erro: 'email e senha são obrigatórios' });
  }

  const { token, empresas } = await loginService(email, senha);

  return res.json({ token, empresas });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ erro: 'email é obrigatório' });
  }

  await solicitarRecuperacaoSenhaService(email);

  return res.json({
    mensagem:
      'Se o e-mail estiver cadastrado, você receberá um código para redefinir a senha.'
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email, codigo, novaSenha } = req.body;

  if (!email || !codigo || !novaSenha) {
    return res.status(400).json({ erro: 'email, codigo e novaSenha são obrigatórios' });
  }

  await redefinirSenhaComCodigoService(email, codigo, novaSenha);

  return res.json({ mensagem: 'Senha redefinida com sucesso.' });
});

export const verifyResetCode = asyncHandler(async (req: Request, res: Response) => {
  const { email, codigo } = req.body;

  if (!email || !codigo) {
    return res.status(400).json({ erro: 'email e codigo são obrigatórios' });
  }

  await validarCodigoRecuperacaoService(email, codigo);

  return res.json({ mensagem: 'Código validado com sucesso.' });
});
