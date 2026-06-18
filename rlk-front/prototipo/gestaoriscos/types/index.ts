export type StatusRisco = 'ABERTO' | 'EM_TRATAMENTO' | 'ACEITO' | 'ENCERRADO';
export type ClassificacaoRisco = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
export type EntidadeTipo =
  | 'INVENTARIO_DADO'
  | 'REQUISITO'
  | 'TERCEIRO'
  | 'PROCESSO'
  | 'DOCUMENTO_EMPRESA'
  | 'AUDITORIA_ITEM'
  | 'MANUAL';
export type PapelVinculo = 'ORIGEM' | 'AFETADO' | 'RELACIONADO';
export type StatusAcao = 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';

export interface Risco {
  id: string;
  codigo: string;
  titulo: string;
  descricao: string;
  categoria: string;
  responsavel: string;
  status: StatusRisco;
  probabilidade: number;
  impacto: number;
  classificacao: ClassificacaoRisco;
  score: number;
  avaliadoPorVigente: string;
  dataAvaliacaoVigente: string;
  dataIdentificacao: string;
  dataEncerramento?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RiscoVinculo {
  id: string;
  riscoId: string;
  entidadeTipo: EntidadeTipo;
  entidadeId: string | null;
  entidadeLabel: string;
  papel: PapelVinculo;
  createdAt: string;
}

export interface RiscoAvaliacao {
  id: string;
  riscoId: string;
  probabilidade: number;
  impacto: number;
  classificacao: ClassificacaoRisco;
  score: number;
  justificativa: string;
  motivoReavaliacao?: string;
  avaliadoPor: string;
  createdAt: string;
}

export interface Acao {
  id: string;
  codigo: string;
  titulo: string;
  responsavel: string;
  prazo: string;
  status: StatusAcao;
  plano: string;
}

export interface RiscoAcao {
  id: string;
  riscoId: string;
  acaoId: string;
  createdAt: string;
}

export interface VinculosPorRisco {
  [riscoId: string]: RiscoVinculo[];
}

export interface AvaliacoesPorRisco {
  [riscoId: string]: RiscoAvaliacao[];
}

export interface AcoesPorRisco {
  [riscoId: string]: string[];
}
