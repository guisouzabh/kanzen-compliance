import { tenantExecute, tenantQuery } from '../db/tenantDb';
import { AppError } from '../errors/AppError';
import { EmpresaOnboarding, OnboardingConclusaoResultado } from '../types/EmpresaOnboarding';

interface DiagnosticoPergunta {
  id: string;
  acao: string;
}

const DIAGNOSTICO_PERGUNTAS: DiagnosticoPergunta[] = [
  { id: 'privacyByDesign', acao: 'aplicar LGPD desde o início de novos projetos' },
  { id: 'rightsProcess', acao: 'formalizar processo de atendimento aos direitos dos titulares' },
  { id: 'thirdPartyEvaluation', acao: 'avaliar terceiros e operadores que tratam dados pessoais' },
  { id: 'contractClauses', acao: 'incluir cláusulas LGPD em contratos e aditivos' },
  { id: 'securityPolicy', acao: 'publicar política de segurança da informação' },
  { id: 'securityTraining', acao: 'treinar colaboradores em segurança da informação' },
  { id: 'secureDisposal', acao: 'definir processo seguro de descarte de dados' },
  { id: 'firewallProtection', acao: 'validar proteção por firewall e controles de perímetro' },
  { id: 'incidentProcess', acao: 'estruturar processo de resposta a incidentes' },
  { id: 'cookieManagement', acao: 'implantar gestão de cookies e consentimentos' },
  { id: 'lgpdTraining', acao: 'realizar treinamento LGPD para equipes-chave' }
];

async function validarEmpresa(tenantId: number, empresaId: number) {
  const rows = await tenantQuery<{ id: number }>(
    tenantId,
    'SELECT id FROM empresas WHERE tenant_id = ? AND id = ?',
    [empresaId]
  );
  if (!rows.length) throw new AppError('Empresa inválida para este tenant', 400);
}

function parseRespostas(raw: unknown): Record<string, unknown> | null {
  if (raw == null) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return raw as Record<string, unknown>;
}

export async function obterOnboardingService(
  tenantId: number,
  empresaId: number
): Promise<EmpresaOnboarding> {
  await validarEmpresa(tenantId, empresaId);

  const rows = await tenantQuery<any>(
    tenantId,
    `
      SELECT eo.*, e.onboarding_status
        FROM empresas e
        LEFT JOIN empresa_onboarding eo ON eo.empresa_id = e.id AND eo.tenant_id = e.tenant_id
       WHERE e.tenant_id = ? AND e.id = ?
    `,
    [empresaId]
  );

  const row = rows[0];
  if (!row || !row.id) {
    return {
      empresa_id: empresaId,
      onboarding_status: row?.onboarding_status ?? 'PENDENTE',
      etapa_atual: 'welcome',
      respostas: null,
      concluido_em: null
    };
  }

  return {
    id: row.id,
    tenant_id: row.tenant_id,
    empresa_id: row.empresa_id,
    onboarding_status: row.onboarding_status,
    etapa_atual: row.etapa_atual,
    respostas: parseRespostas(row.respostas),
    concluido_em: row.concluido_em,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

export async function salvarProgressoOnboardingService(
  tenantId: number,
  empresaId: number,
  etapaAtual: string,
  respostas: Record<string, unknown> | null | undefined
): Promise<EmpresaOnboarding> {
  await validarEmpresa(tenantId, empresaId);

  await tenantExecute(
    tenantId,
    `
      INSERT INTO empresa_onboarding (tenant_id, empresa_id, etapa_atual, respostas)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        etapa_atual = VALUES(etapa_atual),
        respostas = VALUES(respostas)
    `,
    [empresaId, etapaAtual, JSON.stringify(respostas ?? {})]
  );

  await tenantExecute(
    tenantId,
    `UPDATE empresas SET onboarding_status = 'EM_ANDAMENTO' WHERE tenant_id = ? AND id = ? AND onboarding_status = 'PENDENTE'`,
    [empresaId]
  );

  return obterOnboardingService(tenantId, empresaId);
}

export async function concluirOnboardingService(
  tenantId: number,
  empresaId: number,
  usuarioId: number | undefined,
  respostas: Record<string, unknown>
): Promise<OnboardingConclusaoResultado> {
  await validarEmpresa(tenantId, empresaId);

  await tenantExecute(
    tenantId,
    `
      INSERT INTO empresa_onboarding (tenant_id, empresa_id, etapa_atual, respostas, concluido_em)
      VALUES (?, ?, 'finish', ?, NOW())
      ON DUPLICATE KEY UPDATE
        etapa_atual = VALUES(etapa_atual),
        respostas = VALUES(respostas),
        concluido_em = NOW()
    `,
    [empresaId, JSON.stringify(respostas)]
  );

  await tenantExecute(
    tenantId,
    `UPDATE empresas SET onboarding_status = 'CONCLUIDO' WHERE tenant_id = ? AND id = ?`,
    [empresaId]
  );

  const onboardingRow = await tenantQuery<{ id: number }>(
    tenantId,
    'SELECT id FROM empresa_onboarding WHERE tenant_id = ? AND empresa_id = ?',
    [empresaId]
  );
  const onboardingId = onboardingRow[0]?.id;

  const governanca = typeof respostas.governance === 'string' ? respostas.governance : null;
  const respostasDiagnostico = (respostas.answers ?? {}) as Record<string, boolean | null>;

  const acoesGeradas: string[] = [];

  if (!governanca || governanca === 'Sem estrutura de governança') {
    acoesGeradas.push('Nomear DPO ou estruturar Comitê de Privacidade');
  }
  acoesGeradas.push('Criar inventário inicial de dados pessoais');

  for (const pergunta of DIAGNOSTICO_PERGUNTAS) {
    if (respostasDiagnostico[pergunta.id] === false) {
      acoesGeradas.push(`Implementar: ${pergunta.acao}`);
    }
  }

  for (const acao of acoesGeradas) {
    await tenantExecute(
      tenantId,
      `
        INSERT INTO matriz_acoes (tenant_id, empresa_id, acao, status, prioridade, esforco, origem, origem_typ, origem_id, responsavel_id)
        VALUES (?, ?, ?, 'PLANEJADA', 3, 3, 'Gerado automaticamente pelo Onboarding LGPD', 'ONBOARDING', ?, ?)
      `,
      [empresaId, acao, onboardingId ?? null, usuarioId ?? null]
    );
  }

  const onboarding = await obterOnboardingService(tenantId, empresaId);

  const parecer =
    acoesGeradas.length > 1
      ? `Onboarding concluído. Identifiquei ${acoesGeradas.length} ações iniciais para o seu Projeto Adequação LGPD, priorizando os pontos de maior risco encontrados no pré-diagnóstico.`
      : 'Onboarding concluído. Sua empresa já cobre os pontos essenciais do pré-diagnóstico — criei uma ação inicial para dar continuidade ao seu Projeto Adequação LGPD.';

  return { onboarding, parecer, acoes_geradas: acoesGeradas };
}
