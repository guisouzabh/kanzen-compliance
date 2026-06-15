export type StatusSecaoProcesso = 'OK' | 'PARCIAL' | 'PENDENTE';

export interface DetalheSecaoProcesso {
  status: StatusSecaoProcesso;
  resumo: string;
  responsavel: string;
  atualizadoEm: string;
}

export interface DetalhesSecoesProcesso {
  compartilhamento: DetalheSecaoProcesso;
  retencao: DetalheSecaoProcesso;
  seguranca: DetalheSecaoProcesso;
  evidencias: DetalheSecaoProcesso;
}

export const DETALHES_SECOES_MOCK: Record<string, DetalhesSecoesProcesso> = {
  'RH-001': {
    compartilhamento: {
      status: 'PARCIAL',
      resumo: 'Clínica ocupacional mapeada; pendente revisar operador de assinatura digital.',
      responsavel: 'Recursos Humanos',
      atualizadoEm: '2026-04-18',
    },
    retencao: {
      status: 'OK',
      resumo: 'Prazo alinhado à política trabalhista e previdenciária.',
      responsavel: 'Jurídico',
      atualizadoEm: '2026-04-12',
    },
    seguranca: {
      status: 'OK',
      resumo: 'Acesso restrito por perfil, MFA e trilha de auditoria no sistema de RH.',
      responsavel: 'Tecnologia',
      atualizadoEm: '2026-04-15',
    },
    evidencias: {
      status: 'PARCIAL',
      resumo: 'Política anexada; pendente evidência de treinamento do responsável.',
      responsavel: 'DPO',
      atualizadoEm: '2026-04-20',
    },
  },
  'RH-002': {
    compartilhamento: {
      status: 'OK',
      resumo: 'Banco, contabilidade e operador de benefícios documentados.',
      responsavel: 'Financeiro',
      atualizadoEm: '2026-03-22',
    },
    retencao: {
      status: 'OK',
      resumo: 'Retenção definida conforme obrigações fiscais e trabalhistas.',
      responsavel: 'Jurídico',
      atualizadoEm: '2026-03-19',
    },
    seguranca: {
      status: 'OK',
      resumo: 'Criptografia em repouso, segregação de acesso e revisão mensal.',
      responsavel: 'Tecnologia',
      atualizadoEm: '2026-03-21',
    },
    evidencias: {
      status: 'OK',
      resumo: 'Contrato, política de retenção e registro de acesso anexados.',
      responsavel: 'DPO',
      atualizadoEm: '2026-03-22',
    },
  },
  'FIN-002': {
    compartilhamento: {
      status: 'PARCIAL',
      resumo: 'Bureau de crédito mapeado; pendente validar régua de cobrança terceirizada.',
      responsavel: 'Financeiro',
      atualizadoEm: '2026-04-30',
    },
    retencao: {
      status: 'PENDENTE',
      resumo: 'Prazo de retenção de histórico de inadimplência ainda não definido.',
      responsavel: 'Financeiro',
      atualizadoEm: '2026-04-30',
    },
    seguranca: {
      status: 'OK',
      resumo: 'Acesso restrito à equipe financeira e logs no ERP.',
      responsavel: 'Tecnologia',
      atualizadoEm: '2026-04-28',
    },
    evidencias: {
      status: 'PENDENTE',
      resumo: 'Não há evidências anexadas para este processo.',
      responsavel: 'DPO',
      atualizadoEm: '2026-04-30',
    },
  },
};

export const DETALHE_SECAO_PADRAO: DetalhesSecoesProcesso = {
  compartilhamento: {
    status: 'PENDENTE',
    resumo: 'Compartilhamentos ainda não mapeados.',
    responsavel: 'Responsável do processo',
    atualizadoEm: '-',
  },
  retencao: {
    status: 'PENDENTE',
    resumo: 'Política e prazo de retenção ainda não informados.',
    responsavel: 'Responsável do processo',
    atualizadoEm: '-',
  },
  seguranca: {
    status: 'PENDENTE',
    resumo: 'Medidas de segurança ainda não documentadas.',
    responsavel: 'Responsável do processo',
    atualizadoEm: '-',
  },
  evidencias: {
    status: 'PENDENTE',
    resumo: 'Evidências ainda não anexadas.',
    responsavel: 'Responsável do processo',
    atualizadoEm: '-',
  },
};
