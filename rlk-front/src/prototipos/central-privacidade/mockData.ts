import type { PrivacyCase, TipoCaso } from './types';

export const tipoCasoLabels: Record<TipoCaso, string> = {
  TITULARIDADE: 'Solicitação de Titular',
  INCIDENTE: 'Comunicação de Incidente',
  FALE_DPO: 'Fale com o DPO'
};

export const tipoCasoColors: Record<TipoCaso, string> = {
  TITULARIDADE: 'blue',
  INCIDENTE: 'volcano',
  FALE_DPO: 'purple'
};

export const workflowByTipo: Record<TipoCaso, string[]> = {
  TITULARIDADE: [
    'RECEBIDO',
    'VALIDANDO_IDENTIDADE',
    'EM_ANALISE',
    'EM_TRATATIVA',
    'AGUARDANDO_SOLICITANTE',
    'RESPONDIDO',
    'CONCLUIDO',
    'NEGADO'
  ],
  INCIDENTE: [
    'RECEBIDO',
    'TRIAGEM',
    'EM_ANALISE',
    'AGUARDANDO_SOLICITANTE',
    'INCIDENTE_CRIADO',
    'CONCLUIDO',
    'DESCARTADO'
  ],
  FALE_DPO: [
    'RECEBIDO',
    'EM_ANALISE',
    'EM_ORIENTACAO',
    'AGUARDANDO_SOLICITANTE',
    'RESPONDIDO',
    'CONCLUIDO',
    'REDIRECIONADO',
    'DESCARTADO'
  ]
};

export const statusColors: Record<string, string> = {
  RECEBIDO: 'blue',
  VALIDANDO_IDENTIDADE: 'cyan',
  EM_ANALISE: 'gold',
  EM_TRATATIVA: 'orange',
  AGUARDANDO_SOLICITANTE: 'magenta',
  RESPONDIDO: 'geekblue',
  CONCLUIDO: 'green',
  NEGADO: 'red',
  TRIAGEM: 'blue',
  INCIDENTE_CRIADO: 'red',
  DESCARTADO: 'default',
  EM_ORIENTACAO: 'cyan',
  REDIRECIONADO: 'purple'
};

export const formatEnum = (value?: string) =>
  value ? value.replaceAll('_', ' ').toLocaleLowerCase('pt-BR').replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase('pt-BR')) : '-';

export const initialPrivacyCases: PrivacyCase[] = [
  {
    id: 'case-1',
    tenantId: 1,
    empresaId: 1,
    tipoCaso: 'TITULARIDADE',
    protocolo: 'TIT-2026-0001',
    status: 'EM_ANALISE',
    createdAt: '2026-05-18T10:20:00.000Z',
    updatedAt: '2026-05-21T14:10:00.000Z',
    nomeSolicitante: 'Marina Alves',
    emailSolicitante: 'marina.alves@example.com',
    telefone: '(11) 99999-1100',
    empresaRelacionada: 'Vanttagem LGPD',
    relacaoComEmpresa: 'Cliente',
    assunto: 'Acesso aos meus dados cadastrais',
    descricao: 'Gostaria de receber a cópia dos dados pessoais mantidos nos sistemas de atendimento.',
    canalResposta: 'PORTAL',
    responsavelInterno: 'Ana DPO',
    anexos: ['comprovante-cadastro.pdf'],
    messages: [
      {
        id: 'msg-1-2',
        data: '2026-05-21T14:10:00.000Z',
        autor: 'DPO',
        texto: 'Recebemos sua solicitação e estamos verificando a identidade antes de consolidar a resposta.',
        visibilidade: 'PUBLICA'
      },
      {
        id: 'msg-1-1',
        data: '2026-05-18T10:20:00.000Z',
        autor: 'SOLICITANTE',
        texto: 'Solicitação registrada pelo portal.',
        visibilidade: 'PUBLICA'
      }
    ],
    internalNotes: [
      {
        id: 'note-1-1',
        data: '2026-05-21T13:50:00.000Z',
        responsavelInterno: 'Ana DPO',
        tipoNota: 'TRIAGEM',
        resumo: 'Solicitação classificada como acesso. Conferir base cadastral e CRM.',
        proximaAcao: 'Validar identidade e acionar responsáveis dos sistemas.',
        prazoProximaAcao: '2026-05-23'
      }
    ],
    workflowLogs: [
      {
        id: 'log-1-1',
        data: '2026-05-21T13:45:00.000Z',
        responsavelInterno: 'Ana DPO',
        acao: 'Status alterado',
        de: 'VALIDANDO_IDENTIDADE',
        para: 'EM_ANALISE'
      }
    ],
    detalhes: {
      tipoDireito: 'ACESSO',
      identificadorInterno: 'CLI-7782',
      categoriasDados: ['Cadastro', 'Histórico de atendimento'],
      sistemasRelacionados: ['CRM', 'Portal do Cliente'],
      verificacaoIdentidadeStatus: 'VALIDADA',
      prazoResposta: '7 dias',
      declaracaoVeracidade: true,
      cientePrazo: true,
      autorizacaoUsoDados: true
    }
  },
  {
    id: 'case-2',
    tenantId: 1,
    empresaId: 1,
    tipoCaso: 'TITULARIDADE',
    protocolo: 'TIT-2026-0002',
    status: 'AGUARDANDO_SOLICITANTE',
    createdAt: '2026-05-20T09:05:00.000Z',
    updatedAt: '2026-05-22T11:25:00.000Z',
    nomeSolicitante: 'Rafael Pereira',
    emailSolicitante: 'rafael.pereira@example.com',
    empresaRelacionada: 'Vanttagem LGPD',
    relacaoComEmpresa: 'Ex-cliente',
    assunto: 'Correção de telefone',
    descricao: 'Solicito a correção do meu telefone de contato nos cadastros ativos.',
    canalResposta: 'PORTAL',
    responsavelInterno: 'Bruno Comitê',
    anexos: [],
    messages: [
      {
        id: 'msg-2-2',
        data: '2026-05-22T11:25:00.000Z',
        autor: 'DPO',
        texto: 'Precisamos que informe qual telefone deve substituir o cadastro atual.',
        visibilidade: 'PUBLICA'
      },
      {
        id: 'msg-2-1',
        data: '2026-05-20T09:05:00.000Z',
        autor: 'SOLICITANTE',
        texto: 'Solicitação registrada pelo portal.',
        visibilidade: 'PUBLICA'
      }
    ],
    internalNotes: [
      {
        id: 'note-2-1',
        data: '2026-05-22T11:20:00.000Z',
        responsavelInterno: 'Bruno Comitê',
        tipoNota: 'OBSERVACAO',
        resumo: 'Pedido simples, mas sem o novo telefone.',
        proximaAcao: 'Aguardar complemento do solicitante.'
      }
    ],
    workflowLogs: [
      {
        id: 'log-2-1',
        data: '2026-05-22T11:23:00.000Z',
        responsavelInterno: 'Bruno Comitê',
        acao: 'Status alterado',
        de: 'EM_ANALISE',
        para: 'AGUARDANDO_SOLICITANTE'
      }
    ],
    detalhes: {
      tipoDireito: 'CORRECAO',
      categoriasDados: ['Cadastro'],
      sistemasRelacionados: ['ERP', 'CRM'],
      verificacaoIdentidadeStatus: 'PENDENTE',
      prazoResposta: '7 dias',
      declaracaoVeracidade: true,
      cientePrazo: true,
      autorizacaoUsoDados: true
    }
  },
  {
    id: 'case-3',
    tenantId: 1,
    empresaId: 1,
    tipoCaso: 'INCIDENTE',
    protocolo: 'INC-2026-0001',
    status: 'EM_ANALISE',
    createdAt: '2026-05-19T16:30:00.000Z',
    updatedAt: '2026-05-22T17:15:00.000Z',
    nomeSolicitante: 'Carla Souza',
    emailSolicitante: 'carla.souza@example.com',
    telefone: '(21) 98888-2200',
    empresaRelacionada: 'Vanttagem LGPD',
    relacaoComEmpresa: 'Colaboradora',
    assunto: 'Planilha enviada para destinatário incorreto',
    descricao: 'Uma planilha com dados de clientes foi enviada por engano a fornecedor não relacionado.',
    canalResposta: 'PORTAL',
    responsavelInterno: 'Ana DPO',
    anexos: ['evidencia-envio.png', 'cabecalho-email.txt'],
    messages: [
      {
        id: 'msg-3-2',
        data: '2026-05-22T17:15:00.000Z',
        autor: 'DPO',
        texto: 'O comitê iniciou a avaliação de risco e medidas de contenção. Manteremos atualizações por este portal.',
        visibilidade: 'PUBLICA'
      },
      {
        id: 'msg-3-1',
        data: '2026-05-19T16:30:00.000Z',
        autor: 'SOLICITANTE',
        texto: 'Comunicação registrada pelo portal.',
        visibilidade: 'PUBLICA'
      }
    ],
    internalNotes: [
      {
        id: 'note-3-1',
        data: '2026-05-22T16:40:00.000Z',
        responsavelInterno: 'Ana DPO',
        tipoNota: 'DECISAO',
        resumo: 'Risco preliminar alto. Comunicação deve virar cadastro formal de incidente.',
        proximaAcao: 'Criar incidente a partir da comunicação e seguir investigação no módulo próprio.',
        prazoProximaAcao: '2026-05-23'
      }
    ],
    workflowLogs: [
      {
        id: 'log-3-1',
        data: '2026-05-22T16:30:00.000Z',
        responsavelInterno: 'Ana DPO',
        acao: 'Status alterado',
        de: 'TRIAGEM',
        para: 'EM_ANALISE'
      }
    ],
    detalhes: {
      comunicanteEhTitular: 'NAO',
      dataOcorrencia: '2026-05-18',
      dataCiencia: '2026-05-19',
      naturezaIncidente: 'Compartilhamento indevido',
      descricaoImpacto: 'Possível exposição de contatos comerciais e histórico de relacionamento.',
      dadosPossivelmenteAfetados: ['Nome', 'E-mail', 'Telefone', 'Histórico comercial'],
      titularesAfetadosEstimado: '120',
      medidasJaTomadas: 'Solicitada exclusão ao destinatário e bloqueado reencaminhamento.',
      riscoPreliminar: 'ALTO'
    }
  },
  {
    id: 'case-4',
    tenantId: 1,
    empresaId: 1,
    tipoCaso: 'INCIDENTE',
    protocolo: 'INC-2026-0002',
    status: 'TRIAGEM',
    createdAt: '2026-05-23T08:10:00.000Z',
    updatedAt: '2026-05-23T09:00:00.000Z',
    nomeSolicitante: 'Diego Martins',
    emailSolicitante: 'diego.martins@example.com',
    empresaRelacionada: 'Vanttagem LGPD',
    relacaoComEmpresa: 'Parceiro',
    assunto: 'Suspeita de acesso indevido',
    descricao: 'Identifiquei login fora do horário padrão em ambiente compartilhado.',
    canalResposta: 'PORTAL',
    responsavelInterno: 'Núcleo Segurança',
    anexos: ['print-log-acesso.png'],
    messages: [
      {
        id: 'msg-4-1',
        data: '2026-05-23T08:10:00.000Z',
        autor: 'SOLICITANTE',
        texto: 'Comunicação registrada pelo portal.',
        visibilidade: 'PUBLICA'
      }
    ],
    internalNotes: [
      {
        id: 'note-4-1',
        data: '2026-05-23T08:55:00.000Z',
        responsavelInterno: 'Núcleo Segurança',
        tipoNota: 'TRIAGEM',
        resumo: 'Evidência recebida. Verificar logs de autenticação.',
        proximaAcao: 'Cruzar IP, usuário e horário.'
      }
    ],
    workflowLogs: [
      {
        id: 'log-4-1',
        data: '2026-05-23T09:00:00.000Z',
        responsavelInterno: 'Núcleo Segurança',
        acao: 'Caso em triagem',
        para: 'TRIAGEM'
      }
    ],
    detalhes: {
      comunicanteEhTitular: 'NAO_SEI',
      dataOcorrencia: '2026-05-22',
      dataCiencia: '2026-05-23',
      naturezaIncidente: 'Acesso indevido',
      descricaoImpacto: 'Ainda não confirmado.',
      dadosPossivelmenteAfetados: ['Credenciais', 'Logs de acesso'],
      titularesAfetadosEstimado: 'Indefinido',
      medidasJaTomadas: 'Senha rotacionada.',
      riscoPreliminar: 'MEDIO'
    }
  },
  {
    id: 'case-5',
    tenantId: 1,
    empresaId: 1,
    tipoCaso: 'FALE_DPO',
    protocolo: 'DPO-2026-0001',
    status: 'EM_ORIENTACAO',
    createdAt: '2026-05-17T12:00:00.000Z',
    updatedAt: '2026-05-20T15:40:00.000Z',
    nomeSolicitante: 'Fernanda Lima',
    emailSolicitante: 'fernanda.lima@example.com',
    empresaRelacionada: 'Vanttagem LGPD',
    relacaoComEmpresa: 'Colaboradora',
    assunto: 'Dúvida sobre base legal',
    descricao: 'Preciso de orientação sobre base legal para campanha de relacionamento.',
    canalResposta: 'PORTAL',
    responsavelInterno: 'Ana DPO',
    anexos: ['rascunho-campanha.pdf'],
    messages: [
      {
        id: 'msg-5-2',
        data: '2026-05-20T15:40:00.000Z',
        autor: 'DPO',
        texto: 'Vamos orientar a área de marketing com base no fluxo de finalidade, transparência e opt-out.',
        visibilidade: 'PUBLICA'
      },
      {
        id: 'msg-5-1',
        data: '2026-05-17T12:00:00.000Z',
        autor: 'SOLICITANTE',
        texto: 'Contato registrado pelo portal.',
        visibilidade: 'PUBLICA'
      }
    ],
    internalNotes: [
      {
        id: 'note-5-1',
        data: '2026-05-20T15:10:00.000Z',
        responsavelInterno: 'Ana DPO',
        tipoNota: 'ORIENTACAO_INTERNA',
        resumo: 'Contato é orientação consultiva, não titularidade nem incidente.',
        proximaAcao: 'Preparar resposta com critérios de base legal.'
      }
    ],
    workflowLogs: [
      {
        id: 'log-5-1',
        data: '2026-05-20T15:30:00.000Z',
        responsavelInterno: 'Ana DPO',
        acao: 'Status alterado',
        de: 'EM_ANALISE',
        para: 'EM_ORIENTACAO'
      }
    ],
    detalhes: {
      tipoContato: 'ORIENTACAO',
      declaracaoNaoTitularidadeIncidente: true,
      autorizacaoUsoDados: true
    }
  },
  {
    id: 'case-6',
    tenantId: 1,
    empresaId: 1,
    tipoCaso: 'FALE_DPO',
    protocolo: 'DPO-2026-0002',
    status: 'CONCLUIDO',
    createdAt: '2026-05-10T10:00:00.000Z',
    updatedAt: '2026-05-12T09:20:00.000Z',
    nomeSolicitante: 'João Barros',
    emailSolicitante: 'joao.barros@example.com',
    empresaRelacionada: 'Vanttagem LGPD',
    relacaoComEmpresa: 'Fornecedor',
    assunto: 'Sugestão para aviso de privacidade',
    descricao: 'Sugiro simplificar a seção de compartilhamento do aviso de privacidade.',
    canalResposta: 'PORTAL',
    responsavelInterno: 'Bruno Comitê',
    anexos: [],
    messages: [
      {
        id: 'msg-6-2',
        data: '2026-05-12T09:20:00.000Z',
        autor: 'DPO',
        texto: 'Obrigado pela sugestão. Ela foi registrada no backlog de melhoria documental.',
        visibilidade: 'PUBLICA'
      },
      {
        id: 'msg-6-1',
        data: '2026-05-10T10:00:00.000Z',
        autor: 'SOLICITANTE',
        texto: 'Contato registrado pelo portal.',
        visibilidade: 'PUBLICA'
      }
    ],
    internalNotes: [
      {
        id: 'note-6-1',
        data: '2026-05-12T09:10:00.000Z',
        responsavelInterno: 'Bruno Comitê',
        tipoNota: 'ENCAMINHAMENTO',
        resumo: 'Sugestão encaminhada para governança documental.',
        proximaAcao: 'Revisar em próximo ciclo de documentos.'
      }
    ],
    workflowLogs: [
      {
        id: 'log-6-1',
        data: '2026-05-12T09:15:00.000Z',
        responsavelInterno: 'Bruno Comitê',
        acao: 'Caso concluído',
        de: 'RESPONDIDO',
        para: 'CONCLUIDO'
      }
    ],
    detalhes: {
      tipoContato: 'SUGESTAO',
      declaracaoNaoTitularidadeIncidente: true,
      autorizacaoUsoDados: true
    }
  }
];
