export type StatusPublicacao = 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';

export type OrigemDado = 'TITULAR' | 'SISTEMA' | 'EXTERNA' | 'TERCEIRO';

export type SecaoInventario =
  | 'informacoes-gerais'
  | 'dados-tratados'
  | 'compartilhamento'
  | 'armazenamento'
  | 'retencao'
  | 'seguranca'
  | 'evidencias'
  | 'revisao-publicacao';

export interface Processo {
  id: string;
  nome: string;
  area: string;
  responsavel: string;
  email: string;
  volume: string;
  ultimaAtualizacao: string;
  statusPublicado: StatusPublicacao;
  versaoPublicada: number | null;
  draftAtivo: boolean;
  versaoDraft?: number;
  finalidade: string;
  titulares: string;
}

export interface CategoriaDado {
  id: string;
  nome: string;
  padrao: boolean;
}

export interface OrigemColeta {
  id: string;
  nome: string;
  tipo: OrigemDado;
  formaColeta: string;
  fonte: string;
  responsavel: string;
  padrao: boolean;
}

export interface DadoTratado {
  id: string;
  categoriaId: string | null;
  dadoEspecifico: string;
  sensivel: boolean;
  menor: boolean;
  origemId: string | null;
}

export interface DadosPorProcesso {
  [processoId: string]: DadoTratado[];
}

export interface TerceiroSistema {
  id: string;
  nome: string;
}

export interface CompartilhamentoPorDado {
  [dadoId: string]: string[];
}

export interface CompartilhamentosPorProcesso {
  [processoId: string]: CompartilhamentoPorDado;
}

export interface SecaoConfig {
  id: SecaoInventario;
  label: string;
}
