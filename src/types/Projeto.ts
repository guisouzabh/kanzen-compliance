export type ProjetoTipo = 'ACOES' | 'TREINAMENTO' | 'AUDITORIA';

export type ProjetoStatus = 'RASCUNHO' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO';

export interface Projeto {
  id?: number;
  tenant_id?: number;
  empresa_id: number;
  empresa_nome?: string;
  tipo: ProjetoTipo;
  nome: string;
  descricao?: string | null;
  status?: ProjetoStatus;
  responsavel_id?: number | null;
  responsavel_nome?: string | null;
  data_inicio?: string | null;
  data_fim?: string | null;
  created_at?: string;
  updated_at?: string;
}
