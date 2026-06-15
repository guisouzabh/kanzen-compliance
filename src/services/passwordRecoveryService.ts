import bcrypt from 'bcrypt';
import { createHash, randomInt } from 'crypto';
import { pool } from '../config/db';
import { AppError } from '../errors/AppError';
import { sendPasswordRecoveryCodeEmail } from './emailService';

type UsuarioLookup = {
  id: number;
  nome: string;
  email: string;
};

type ResetCodeRow = {
  id: number;
  codigo_hash: string;
  expira_em: Date | string;
  tentativas: number;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function getResetCodeTtlMinutes(): number {
  const parsed = Number(process.env.PASSWORD_RESET_CODE_TTL_MINUTES ?? 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return 10;
  return Math.min(Math.floor(parsed), 60);
}

function generateNumericCode(): string {
  return String(randomInt(100_000, 1_000_000));
}

function hashCode(code: string): string {
  return createHash('sha256').update(code).digest('hex');
}

function codeExpired(expiraEm: Date | string): boolean {
  const expira = expiraEm instanceof Date ? expiraEm : new Date(expiraEm);
  return Number.isNaN(expira.getTime()) || expira.getTime() < Date.now();
}

export async function solicitarRecuperacaoSenhaService(email: string): Promise<void> {
  const emailNormalizado = normalizeEmail(email);

  const [rows] = await pool.query(
    'SELECT id, nome, email FROM usuarios WHERE email = ? LIMIT 1',
    [emailNormalizado]
  );
  const usuarios = rows as UsuarioLookup[];

  // Segurança: resposta do endpoint sempre deve ser genérica.
  if (!usuarios.length) return;

  const usuario = usuarios[0];
  const codigo = generateNumericCode();
  const codigoHash = hashCode(codigo);
  const ttlMinutes = getResetCodeTtlMinutes();
  const expiraEm = new Date(Date.now() + ttlMinutes * 60_000);

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(
      'UPDATE password_reset_codes SET usado_em = NOW() WHERE usuario_id = ? AND usado_em IS NULL',
      [usuario.id]
    );

    await connection.query(
      `
        INSERT INTO password_reset_codes (usuario_id, codigo_hash, expira_em)
        VALUES (?, ?, ?)
      `,
      [usuario.id, codigoHash, expiraEm]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  try {
    await sendPasswordRecoveryCodeEmail({
      to: usuario.email,
      nome: usuario.nome,
      codigo,
      ttlMinutes
    });
  } catch (error) {
    console.error('Falha no envio do código de recuperação por e-mail', {
      usuarioId: usuario.id,
      email: usuario.email,
      erro: error instanceof Error ? error.message : String(error)
    });
  }
}

export async function redefinirSenhaComCodigoService(
  email: string,
  codigo: string,
  novaSenha: string
): Promise<void> {
  const emailNormalizado = normalizeEmail(email);
  const codigoNormalizado = codigo.trim();
  const novaSenhaNormalizada = novaSenha.trim();

  if (!codigoNormalizado || !novaSenhaNormalizada) {
    throw new AppError('Código e nova senha são obrigatórios', 400);
  }

  if (novaSenhaNormalizada.length < 6) {
    throw new AppError('A nova senha deve ter no mínimo 6 caracteres', 400);
  }

  const connection = await pool.getConnection();
  let committed = false;

  try {
    await connection.beginTransaction();

    const [userRows] = await connection.query(
      'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
      [emailNormalizado]
    );
    const usuarios = userRows as Array<{ id: number }>;

    if (!usuarios.length) {
      await connection.commit();
      committed = true;
      throw new AppError('Código inválido ou expirado', 400);
    }

    const usuarioId = usuarios[0].id;

    const [codeRows] = await connection.query(
      `
        SELECT id, codigo_hash, expira_em, tentativas
          FROM password_reset_codes
         WHERE usuario_id = ? AND usado_em IS NULL
         ORDER BY id DESC
         LIMIT 1
         FOR UPDATE
      `,
      [usuarioId]
    );
    const codigos = codeRows as ResetCodeRow[];

    if (!codigos.length) {
      await connection.commit();
      committed = true;
      throw new AppError('Código inválido ou expirado', 400);
    }

    const registroCodigo = codigos[0];
    const codigoHash = hashCode(codigoNormalizado);

    if (codeExpired(registroCodigo.expira_em) || registroCodigo.codigo_hash !== codigoHash) {
      const novasTentativas = registroCodigo.tentativas + 1;
      await connection.query(
        `
          UPDATE password_reset_codes
             SET tentativas = ?,
                 usado_em = CASE WHEN ? >= 5 THEN NOW() ELSE usado_em END
           WHERE id = ?
        `,
        [novasTentativas, novasTentativas, registroCodigo.id]
      );
      await connection.commit();
      committed = true;
      throw new AppError('Código inválido ou expirado', 400);
    }

    const senhaHash = await bcrypt.hash(novaSenhaNormalizada, 10);

    await connection.query(
      'UPDATE usuarios SET senha_hash = ? WHERE id = ?',
      [senhaHash, usuarioId]
    );

    await connection.query(
      `
        UPDATE password_reset_codes
           SET usado_em = NOW(),
               tentativas = tentativas + 1
         WHERE id = ?
      `,
      [registroCodigo.id]
    );

    await connection.commit();
    committed = true;
  } catch (error) {
    if (!committed) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function validarCodigoRecuperacaoService(
  email: string,
  codigo: string
): Promise<void> {
  const emailNormalizado = normalizeEmail(email);
  const codigoNormalizado = codigo.trim();

  if (!codigoNormalizado) {
    throw new AppError('Código inválido ou expirado', 400);
  }

  const connection = await pool.getConnection();
  let committed = false;

  try {
    await connection.beginTransaction();

    const [userRows] = await connection.query(
      'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
      [emailNormalizado]
    );
    const usuarios = userRows as Array<{ id: number }>;

    if (!usuarios.length) {
      await connection.commit();
      committed = true;
      throw new AppError('Código inválido ou expirado', 400);
    }

    const usuarioId = usuarios[0].id;

    const [codeRows] = await connection.query(
      `
        SELECT id, codigo_hash, expira_em, tentativas
          FROM password_reset_codes
         WHERE usuario_id = ? AND usado_em IS NULL
         ORDER BY id DESC
         LIMIT 1
         FOR UPDATE
      `,
      [usuarioId]
    );
    const codigos = codeRows as ResetCodeRow[];

    if (!codigos.length) {
      await connection.commit();
      committed = true;
      throw new AppError('Código inválido ou expirado', 400);
    }

    const registroCodigo = codigos[0];
    const codigoHash = hashCode(codigoNormalizado);
    const expirado = codeExpired(registroCodigo.expira_em);

    if (expirado || registroCodigo.codigo_hash !== codigoHash) {
      const novasTentativas = registroCodigo.tentativas + 1;
      const deveInvalidarCodigo = expirado || novasTentativas >= 5;
      await connection.query(
        `
          UPDATE password_reset_codes
             SET tentativas = ?,
                 usado_em = CASE WHEN ? THEN NOW() ELSE usado_em END
           WHERE id = ?
        `,
        [novasTentativas, deveInvalidarCodigo, registroCodigo.id]
      );

      await connection.commit();
      committed = true;
      throw new AppError('Código inválido ou expirado', 400);
    }

    await connection.commit();
    committed = true;
  } catch (error) {
    if (!committed) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
}
