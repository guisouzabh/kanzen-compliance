import bcrypt from 'bcrypt';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { pool } from '../config/db';
import { tenantQuery } from '../db/tenantDb';
import { Usuario } from '../types/Usuario';
import { AppError } from '../errors/AppError';
import { normalizeUserRole, UserRole } from '../utils/userRole';

const JWT_SECRET: Secret = (process.env.JWT_SECRET ?? 'changeme') as Secret;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '1h'; // string mesmo

export async function registrarUsuarioService(dados: Usuario): Promise<Usuario> {
  const { nome, email, senha, foto_url, tenant_id, empresa_id, area_id, role } = dados;
  if (!tenant_id) {
    throw new AppError('tenant_id é obrigatório', 400);
  }

  if (!senha) {
    throw new AppError('Senha é obrigatória', 400);
  }

  const tenantExiste = await tenantQuery<{ id: number }>(tenant_id, 'SELECT id FROM tenants WHERE id = ?');
  if (!tenantExiste.length) {
    throw new AppError('tenant_id inválido', 400);
  }

  const roleNormalizado = normalizeUserRole(role);
  if (role && !roleNormalizado) {
    throw new AppError('Perfil inválido', 400);
  }

  // Nunca promove automaticamente a GESTOR aqui: o primeiro GESTOR de um tenant é provisionado
  // por processo interno (ver migrations/2026-03-06_bootstrap_gestor_por_tenant.sql), nunca via
  // este endpoint público — evita que qualquer pessoa vire admin de um tenant ainda vazio.
  const roleEfetivo: UserRole = roleNormalizado ?? 'COLABORADOR';

  // valida vínculos opcionais com empresa e área dentro do tenant
  if (empresa_id) {
    const empresas = await tenantQuery<{ id: number }>(
      tenant_id,
      'SELECT id FROM empresas WHERE tenant_id = ? AND id = ?',
      [empresa_id]
    );
    if (!empresas.length) {
      throw new AppError('Empresa inválida para este tenant', 400);
    }
  }

  if (area_id) {
    const areas = await tenantQuery<{ id: number }>(
      tenant_id,
      'SELECT id FROM areas WHERE tenant_id = ? AND id = ? AND ativo = 1',
      [area_id]
    );
    if (!areas.length) {
      throw new AppError('Área inválida para este tenant', 400);
    }
    if (empresa_id) {
      const vinculos = await tenantQuery<{ id: number }>(
        tenant_id,
        `
          SELECT a.id
            FROM areas a
            JOIN unidades u ON u.id = a.unidade_id AND u.tenant_id = a.tenant_id AND u.ativo = 1
           WHERE a.tenant_id = ? AND a.id = ? AND a.ativo = 1 AND u.empresa_id = ?
        `,
        [area_id, empresa_id]
      );
      if (!vinculos.length) {
        throw new AppError('Área não pertence à empresa informada', 400);
      }
    }
  }

  const senha_hash = await bcrypt.hash(senha, 10);

  const [result] = await pool.query(
    `
      INSERT INTO usuarios (nome, email, senha_hash, foto_url, tenant_id, empresa_id, area_id, role)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [nome, email, senha_hash, foto_url ?? null, tenant_id, empresa_id ?? null, area_id ?? null, roleEfetivo]
  );

  const usuarioId = (result as any).insertId;

  if (empresa_id) {
    await pool.query(
      'INSERT INTO usuario_empresas (tenant_id, usuario_id, empresa_id) VALUES (?, ?, ?)',
      [tenant_id, usuarioId, empresa_id]
    );
  }

  return {
    id: usuarioId,
    nome,
    email,
    foto_url: foto_url ?? null,
    empresa_id: empresa_id ?? undefined,
    area_id: area_id ?? undefined,
    role: roleEfetivo
  };
}

function assinarTokenUsuario(usuario: any): string {
  const role = normalizeUserRole(usuario.role) ?? 'COLABORADOR';
  const payload = {
    sub: usuario.id,
    email: usuario.email,
    nome: usuario.nome,
    fotoUrl: usuario.foto_url ?? null,
    tenantId: usuario.tenant_id,
    empresaId: usuario.empresa_id ?? null,
    areaId: usuario.area_id ?? null,
    role
  };

  const options: SignOptions = {
    expiresIn: JWT_EXPIRES_IN as any
  };

  return jwt.sign(payload, JWT_SECRET, options);
}

export async function gerarTokenParaUsuarioService(usuarioId: number): Promise<string> {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [usuarioId]);
  const usuarios = rows as any[];
  if (!usuarios.length) {
    throw new AppError('Usuário não encontrado', 404);
  }
  return assinarTokenUsuario(usuarios[0]);
}

export async function loginService(
  email: string,
  senha: string
): Promise<{ token: string; empresas: Array<{ id: number; nome: string }> }> {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
  const usuarios = rows as any[];

  if (!usuarios.length) {
    throw new AppError('Credenciais inválidas', 401);
  }

  const usuario = usuarios[0];

  if (typeof usuario.senha_hash !== 'string' || !usuario.senha_hash.trim()) {
    console.warn('Usuario com senha_hash ausente ou invalido ao autenticar', {
      email,
      usuarioId: usuario.id
    });
    throw new AppError('Credenciais inválidas', 401);
  }

  let senhaOk = false;
  try {
    senhaOk = await bcrypt.compare(senha, usuario.senha_hash);
  } catch (error) {
    console.warn('Falha ao comparar senha do usuario', {
      email,
      usuarioId: usuario.id,
      error: error instanceof Error ? error.message : String(error)
    });
    throw new AppError('Credenciais inválidas', 401);
  }

  if (!senhaOk) {
    throw new AppError('Credenciais inválidas', 401);
  }

  const token = assinarTokenUsuario(usuario);

  const empresas = await pool.query(
    `
      SELECT e.id, e.nome
        FROM empresas e
        JOIN usuario_empresas ue ON ue.empresa_id = e.id
       WHERE ue.tenant_id = ? AND ue.usuario_id = ?
       ORDER BY e.nome
    `,
    [usuario.tenant_id, usuario.id]
  );

  return { token, empresas: (empresas[0] as any[]) as Array<{ id: number; nome: string }> };
}
