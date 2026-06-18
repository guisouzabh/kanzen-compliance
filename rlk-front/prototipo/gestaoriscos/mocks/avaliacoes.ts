import type { AvaliacoesPorRisco } from '../types';

export const AVALIACOES_MOCK: AvaliacoesPorRisco = {
  'risco-001': [
    {
      id: 'aval-001-1',
      riscoId: 'risco-001',
      probabilidade: 3,
      impacto: 4,
      classificacao: 'ALTO',
      score: 12,
      justificativa:
        'Análise inicial indicou probabilidade moderada; contrato com fornecedor existe mas sem cláusula de DPA.',
      avaliadoPor: 'Mariana Costa',
      createdAt: '2026-04-18T10:30:00Z',
    },
    {
      id: 'aval-001-2',
      riscoId: 'risco-001',
      probabilidade: 4,
      impacto: 5,
      classificacao: 'CRITICO',
      score: 20,
      justificativa:
        'Reavaliado após auditoria contratual: o fornecedor não possui certificação e dados de saúde já foram compartilhados sem DPA.',
      motivoReavaliacao: 'Resultado de auditoria contratual revelou situação mais grave que o esperado.',
      avaliadoPor: 'Mariana Costa',
      createdAt: '2026-05-10T14:00:00Z',
    },
  ],
  'risco-002': [
    {
      id: 'aval-002-1',
      riscoId: 'risco-002',
      probabilidade: 3,
      impacto: 4,
      classificacao: 'ALTO',
      score: 12,
      justificativa:
        'Processo ativo com volume de dependentes cadastrados sem base legal definida. Impacto alto dado o caráter de dados de menores.',
      avaliadoPor: 'Rafael Souza',
      createdAt: '2026-05-15T11:30:00Z',
    },
  ],
  'risco-003': [
    {
      id: 'aval-003-1',
      riscoId: 'risco-003',
      probabilidade: 4,
      impacto: 3,
      classificacao: 'ALTO',
      score: 12,
      justificativa: 'Identificado que dados de mais de 200 candidatos estão há mais de 2 anos na base sem política de descarte.',
      avaliadoPor: 'Fernanda Lima',
      createdAt: '2026-03-10T08:00:00Z',
    },
    {
      id: 'aval-003-2',
      riscoId: 'risco-003',
      probabilidade: 3,
      impacto: 3,
      classificacao: 'MEDIO',
      score: 9,
      justificativa:
        'Após início do tratamento (criação da política de retenção em draft), probabilidade de concretização reduzida.',
      motivoReavaliacao: 'Ação de criação de política de retenção iniciada, reduzindo exposição imediata.',
      avaliadoPor: 'Fernanda Lima',
      createdAt: '2026-04-20T16:00:00Z',
    },
  ],
  'risco-004': [
    {
      id: 'aval-004-1',
      riscoId: 'risco-004',
      probabilidade: 2,
      impacto: 3,
      classificacao: 'MEDIO',
      score: 6,
      justificativa: 'ROPA não existe para este módulo; exposição moderada pois não há dados sensíveis envolvidos.',
      avaliadoPor: 'Carlos Mendes',
      createdAt: '2026-05-20T10:00:00Z',
    },
  ],
  'risco-005': [
    {
      id: 'aval-005-1',
      riscoId: 'risco-005',
      probabilidade: 4,
      impacto: 4,
      classificacao: 'ALTO',
      score: 16,
      justificativa:
        'Confirmado acesso de 3 DBAs a dados de saúde e biométricos sem justificativa de negócio. Sem log de auditoria de acesso.',
      avaliadoPor: 'João Alves',
      createdAt: '2026-05-22T09:00:00Z',
    },
  ],
  'risco-006': [
    {
      id: 'aval-006-1',
      riscoId: 'risco-006',
      probabilidade: 2,
      impacto: 2,
      classificacao: 'BAIXO',
      score: 4,
      justificativa:
        'Política desatualizada mas empresa tem DPO nomeado internamente; risco aceito até próxima revisão anual.',
      avaliadoPor: 'Mariana Costa',
      createdAt: '2026-04-05T17:00:00Z',
    },
  ],
  'risco-007': [
    {
      id: 'aval-007-1',
      riscoId: 'risco-007',
      probabilidade: 5,
      impacto: 5,
      classificacao: 'CRITICO',
      score: 25,
      justificativa:
        'Transferência em curso e sem qualquer salvaguarda. Dados de clientes (incluindo CPF e endereço) sendo sincronizados diariamente para bucket S3 em us-east-1.',
      avaliadoPor: 'Rafael Souza',
      createdAt: '2026-06-01T14:00:00Z',
    },
  ],
  'risco-008': [
    {
      id: 'aval-008-1',
      riscoId: 'risco-008',
      probabilidade: 3,
      impacto: 4,
      classificacao: 'ALTO',
      score: 12,
      justificativa: 'Sem processo documentado; em caso de incidente real, equipe não saberia como notificar a ANPD.',
      avaliadoPor: 'João Alves',
      createdAt: '2026-02-10T08:00:00Z',
    },
    {
      id: 'aval-008-2',
      riscoId: 'risco-008',
      probabilidade: 2,
      impacto: 4,
      classificacao: 'MEDIO',
      score: 8,
      justificativa:
        'Procedimento de resposta a incidentes aprovado e treinamento realizado. Probabilidade de não-conformidade reduzida.',
      motivoReavaliacao: 'Encerramento após conclusão das ações de tratamento.',
      avaliadoPor: 'João Alves',
      createdAt: '2026-03-15T14:00:00Z',
    },
  ],
};
