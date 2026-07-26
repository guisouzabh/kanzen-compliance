export type OnboardingStatus = 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDO';

export interface EmpresaOnboarding {
  id?: number;
  tenant_id?: number;
  empresa_id: number;
  onboarding_status?: OnboardingStatus;
  etapa_atual: string;
  respostas?: Record<string, unknown> | null;
  concluido_em?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface OnboardingConclusaoResultado {
  onboarding: EmpresaOnboarding;
  parecer: string;
  acoes_geradas: string[];
}
