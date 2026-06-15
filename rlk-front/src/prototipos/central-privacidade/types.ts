export type TipoCaso = 'TITULARIDADE' | 'INCIDENTE' | 'FALE_DPO';

export type CanalResposta = 'PORTAL';

export type MessageAuthor = 'SOLICITANTE' | 'DPO' | 'SISTEMA';

export type MessageVisibility = 'PUBLICA';

export type InternalNoteType = 'TRIAGEM' | 'ORIENTACAO_INTERNA' | 'ENCAMINHAMENTO' | 'OBSERVACAO' | 'DECISAO' | 'OUTRO';

export type RiscoPreliminar = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';

export type TipoDireito =
  | 'CONFIRMACAO'
  | 'ACESSO'
  | 'CORRECAO'
  | 'ANONIMIZACAO_ELIMINACAO'
  | 'PORTABILIDADE'
  | 'REVOGACAO_CONSENTIMENTO'
  | 'INFORMACOES_COMPARTILHAMENTO'
  | 'OPOSICAO'
  | 'OUTRO';

export type VerificacaoIdentidadeStatus = 'NAO_INICIADA' | 'PENDENTE' | 'VALIDADA' | 'FALHOU';

export type ComunicanteEhTitular = 'SIM' | 'NAO' | 'NAO_SEI';

export type TipoContato = 'DUVIDA' | 'SUGESTAO' | 'SOLICITACAO_GERAL' | 'ORIENTACAO' | 'RECLAMACAO' | 'ELOGIO' | 'OUTRO';

export interface PrivacyMessage {
  id: string;
  data: string;
  autor: MessageAuthor;
  texto: string;
  visibilidade: MessageVisibility;
}

export interface InternalNote {
  id: string;
  data: string;
  responsavelInterno: string;
  tipoNota: InternalNoteType;
  resumo: string;
  proximaAcao?: string;
  prazoProximaAcao?: string;
}

export interface WorkflowLog {
  id: string;
  data: string;
  responsavelInterno: string;
  acao: string;
  de?: string;
  para?: string;
}

export interface GeneratedIncident {
  id: string;
  codigo: string;
  criadoEm: string;
  criadoPor: string;
  resumo: string;
  origemComunicacaoProtocolo: string;
}

export interface TitularidadeDetails {
  tipoDireito: TipoDireito;
  identificadorInterno?: string;
  categoriasDados: string[];
  sistemasRelacionados: string[];
  verificacaoIdentidadeStatus: VerificacaoIdentidadeStatus;
  prazoResposta: string;
  declaracaoVeracidade: boolean;
  cientePrazo: boolean;
  autorizacaoUsoDados: boolean;
}

export interface IncidenteDetails {
  comunicanteEhTitular: ComunicanteEhTitular;
  dataOcorrencia?: string;
  dataCiencia?: string;
  naturezaIncidente: string;
  descricaoImpacto: string;
  dadosPossivelmenteAfetados: string[];
  titularesAfetadosEstimado?: string;
  medidasJaTomadas?: string;
  riscoPreliminar: RiscoPreliminar;
}

export interface FaleDpoDetails {
  tipoContato: TipoContato;
  declaracaoNaoTitularidadeIncidente: boolean;
  autorizacaoUsoDados: boolean;
}

export type PrivacyCaseDetails = TitularidadeDetails | IncidenteDetails | FaleDpoDetails;

export interface PrivacyCase {
  id: string;
  tenantId: number;
  empresaId: number;
  tipoCaso: TipoCaso;
  protocolo: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  nomeSolicitante: string;
  emailSolicitante: string;
  telefone?: string;
  empresaRelacionada?: string;
  relacaoComEmpresa?: string;
  assunto: string;
  descricao: string;
  canalResposta: CanalResposta;
  responsavelInterno?: string;
  anexos: string[];
  messages: PrivacyMessage[];
  internalNotes: InternalNote[];
  workflowLogs: WorkflowLog[];
  incidenteGerado?: GeneratedIncident;
  detalhes: PrivacyCaseDetails;
}

export interface NewCaseInput {
  tipoCaso: TipoCaso;
  nomeSolicitante: string;
  emailSolicitante: string;
  telefone?: string;
  empresaRelacionada?: string;
  relacaoComEmpresa?: string;
  assunto: string;
  descricao: string;
  anexos: string[];
  detalhes: PrivacyCaseDetails;
}
