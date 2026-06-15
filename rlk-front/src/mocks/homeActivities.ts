export type ActivityParentKind = 'ACAO' | 'PLANO';
export type PlanKey = 'adequacao' | 'governanca-2026' | 'governanca-2027';

export interface ActivityItem {
  id: string;
  parentKind: ActivityParentKind;
  parentId: string;
  parentTitle: string;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  owner: string;
  participants: string[];
  href: string;
  planKey: PlanKey;
}

export const homeReferenceDate = '2026-05-26';

export const activities: ActivityItem[] = [
  {
    id: 'ATV-2201',
    parentKind: 'ACAO',
    parentId: 'MAT-1042',
    parentTitle: 'Publicar política de retenção e descarte',
    title: 'Reunião de alinhamento com Jurídico e Financeiro',
    date: '2026-05-26',
    time: '14:00',
    durationMinutes: 45,
    owner: 'Jurídico',
    participants: ['DPO', 'Financeiro'],
    href: '/matriz-acoes',
    planKey: 'adequacao'
  },
  {
    id: 'ATV-2202',
    parentKind: 'PLANO',
    parentId: 'PLN-031',
    parentTitle: 'Plano de adequação LGPD 2026',
    title: 'Comitê semanal de priorização',
    date: '2026-05-27',
    time: '09:30',
    durationMinutes: 60,
    owner: 'DPO',
    participants: ['RH', 'TI', 'Jurídico'],
    href: '/planos-acoes',
    planKey: 'governanca-2026'
  },
  {
    id: 'ATV-2203',
    parentKind: 'ACAO',
    parentId: 'MAT-1037',
    parentTitle: 'Revisar cláusulas LGPD dos fornecedores críticos',
    title: 'Revisão contratual com Compras',
    date: '2026-05-27',
    time: '16:00',
    durationMinutes: 30,
    owner: 'Compras',
    participants: ['Jurídico'],
    href: '/matriz-acoes',
    planKey: 'adequacao'
  },
  {
    id: 'ATV-2204',
    parentKind: 'ACAO',
    parentId: 'MAT-1019',
    parentTitle: 'Atualizar mapa de sistemas com dados sensíveis',
    title: 'Entrevista de inventário com TI',
    date: '2026-05-29',
    time: '11:00',
    durationMinutes: 50,
    owner: 'TI',
    participants: ['DPO', 'Segurança'],
    href: '/inventario-dados',
    planKey: 'governanca-2026'
  },
  {
    id: 'ATV-2205',
    parentKind: 'PLANO',
    parentId: 'PLN-029',
    parentTitle: 'Plano de capacitação obrigatória',
    title: 'Fechamento de evidências do treinamento',
    date: '2026-06-01',
    time: '10:30',
    durationMinutes: 40,
    owner: 'RH',
    participants: ['Gestores'],
    href: '/capacitacao',
    planKey: 'governanca-2026'
  }
];
