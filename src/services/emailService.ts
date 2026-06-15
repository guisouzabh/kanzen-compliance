import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

type PasswordRecoveryMailInput = {
  to: string;
  nome?: string | null;
  codigo: string;
  ttlMinutes: number;
};

type BrandLogoData = {
  html: string;
  attachments: Array<{ filename: string; path: string; cid: string }>;
};

function parseBooleanEnv(value: string | undefined, fallback: boolean): boolean {
  if (typeof value !== 'string') return fallback;
  const normalized = value.trim().toLowerCase();
  if (['1', 'true', 'yes', 'y', 'on'].includes(normalized)) return true;
  if (['0', 'false', 'no', 'n', 'off'].includes(normalized)) return false;
  return fallback;
}

function buildTransport() {
  const host = process.env.SMTP_HOST?.trim();
  const portRaw = process.env.SMTP_PORT?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;

  if (!host || !portRaw || !user || !pass) {
    return null;
  }

  const port = Number(portRaw);
  const secureDefault = port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure: parseBooleanEnv(process.env.SMTP_SECURE, secureDefault),
    auth: {
      user,
      pass
    }
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveLocalLogoPath(): string | null {
  const configuredPath = process.env.EMAIL_BRAND_LOGO_PATH?.trim();
  const candidates = [
    configuredPath,
    path.resolve(process.cwd(), 'rlk-front/public/Vanttagem.png'),
    path.resolve(process.cwd(), 'public/Vanttagem.png')
  ].filter((value): value is string => Boolean(value));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

function getBrandLogoData(): BrandLogoData {
  const logoUrl = process.env.EMAIL_BRAND_LOGO_URL?.trim();
  if (logoUrl) {
    const safeUrl = escapeHtml(logoUrl);
    return {
      html: `<img src="${safeUrl}" alt="Vanttagem" style="max-width: 220px; width: 100%; height: auto; display: block;" />`,
      attachments: []
    };
  }

  const localLogoPath = resolveLocalLogoPath();
  if (localLogoPath) {
    return {
      html: '<img src="cid:vanttagem-logo" alt="Vanttagem" style="max-width: 220px; width: 100%; height: auto; display: block;" />',
      attachments: [
        {
          filename: 'Vanttagem.png',
          path: localLogoPath,
          cid: 'vanttagem-logo'
        }
      ]
    };
  }

  return {
    html: '<div style="font-size: 26px; font-weight: 700; color: #0a3b8f;">Vanttagem</div>',
    attachments: []
  };
}

export async function sendPasswordRecoveryCodeEmail(input: PasswordRecoveryMailInput): Promise<void> {
  const from = process.env.SMTP_FROM?.trim();
  const transport = buildTransport();

  if (!from || !transport) {
    console.warn('SMTP não configurado. Código de recuperação gerado sem envio de e-mail.', {
      destinatario: input.to,
      codigo: input.codigo
    });
    return;
  }

  const saudacao = input.nome ? `Olá, ${input.nome}.` : 'Olá.';
  const codigoSeguro = escapeHtml(input.codigo);
  const saudacaoSegura = escapeHtml(saudacao);
  const logoData = getBrandLogoData();
  const assunto = 'Código de recuperação de senha';
  const texto = [
    saudacao,
    '',
    'Você recebeu este e-mail do sistema Vanttagem.',
    '',
    `Seu código para redefinição de senha é: ${input.codigo}`,
    `Validade: ${input.ttlMinutes} minutos.`,
    '',
    'Se você não solicitou esta ação, ignore este e-mail.'
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; background: #f3f6fb; padding: 28px 14px; color: #111827;">
      <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="padding: 20px 24px; background: linear-gradient(135deg, #eef4ff 0%, #fff8e8 100%); border-bottom: 1px solid #e5e7eb;">
          ${logoData.html}
        </div>
        <div style="padding: 24px;">
          <p style="margin: 0 0 14px;">${saudacaoSegura}</p>
          <p style="margin: 0 0 16px;">
            Você recebeu este e-mail do <strong>sistema Vanttagem</strong> para recuperação de acesso.
          </p>
          <p style="margin: 0 0 10px;">Use o código abaixo para continuar:</p>
          <div style="margin: 0 0 16px; font-size: 30px; font-weight: 700; letter-spacing: 4px; color: #0a3b8f;">
            ${codigoSeguro}
          </div>
          <p style="margin: 0 0 16px;">Validade do código: <strong>${input.ttlMinutes} minutos</strong>.</p>
          <p style="margin: 0; color: #4b5563;">
            Se você não solicitou esta ação, ignore esta mensagem.
          </p>
        </div>
      </div>
    </div>
  `;

  await transport.sendMail({
    from,
    to: input.to,
    subject: assunto,
    text: texto,
    html,
    attachments: logoData.attachments
  });
}
