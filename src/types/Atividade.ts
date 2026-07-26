export type AtividadeStatus = 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';

export interface Atividade {
  id?: number;
  tenant_id?: number;
  origem_typ: string;
  origem_id: number;
  titulo: string;
  descricao?: string | null;
  status?: AtividadeStatus;
  problema?: boolean;
  prazo?: Date | string | null;
  data_conclusao?: Date | string | null;
  responsavel_id?: number | null;
  responsavel_nome?: string | null;
  created_at?: string;
  updated_at?: string;
}
