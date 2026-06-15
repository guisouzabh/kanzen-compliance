import { createElement } from 'react';
import type { ReactNode } from 'react';
import { Tag } from 'antd';
import type { MenuProps } from 'antd';
import {
  AlertOutlined,
  AppstoreOutlined,
  AuditOutlined,
  BarChartOutlined,
  BankOutlined,
  CrownOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  ExperimentOutlined,
  MoreOutlined,
  SafetyCertificateOutlined,
  SecurityScanOutlined,
  SolutionOutlined,
  TeamOutlined,
  ReadOutlined
} from '@ant-design/icons';

type MenuItem = Required<MenuProps>['items'][number];

export interface NavigationItem {
  key: string;
  label: ReactNode;
  path: string;
  roles?: string[];
  hiddenInMenu?: boolean;
}

export interface NavigationModule {
  key: string;
  label: string;
  icon?: ReactNode;
  roles?: string[];
  items: NavigationItem[];
}

const NAVIGATION_MODULES: NavigationModule[] = [
  {
    key: 'inicio',
    label: 'Início',
    icon: createElement(AppstoreOutlined),
    items: [
      { key: 'home', label: 'Home', path: '/home' },
      { key: 'atividades', label: 'Atividades', path: '/atividades' }
    ]
  },
  {
    key: 'minha-empresa',
    label: 'Minha Empresa',
    icon: createElement(BankOutlined),
    items: [
      { key: 'empresa-dados', label: 'Dados da Empresa', path: '/empresas' },
      { key: 'empresa-usuarios', label: 'Usuarios da Empresa', path: '/usuarios' },
      { key: 'empresa-hierarquia', label: 'Hierarquia', path: '/hierarquia' },
      { key: 'empresa-colaboradores', label: 'Colaboradores', path: '/colaboradores' }
    ]
  },
  {
    key: 'governanca',
    label: 'Governança',
    icon: createElement(SafetyCertificateOutlined),
    items: [
      { key: 'governanca-documentos-empresa', label: 'Documentos da Empresa', path: '/documentos-empresa' },
      { key: 'governanca-comite', label: 'Comite', path: '/comites' },
      { key: 'governanca-dpo', label: 'DPO', path: '/dpo' }
    ]
  },
  {
    key: 'inventario-dados',
    label: 'Inventário de Dados',
    icon: createElement(DatabaseOutlined),
    items: [
      {
        key: 'inventario-mapeamento-beta',
        label: createElement(
          'span',
          { style: { alignItems: 'center', display: 'inline-flex', gap: 6 } },
          createElement(Tag, { color: 'blue', style: { marginInlineEnd: 0 } }, 'BETA'),
          'Mapeamento de Dados'
        ),
        path: '/inventario-dados/prototipo'
      },
      { key: 'inventario-origens-coletas', label: 'Origens e Coletas', path: '/inventario-dados/origens-coletas', hiddenInMenu: true },
      { key: 'inventario-base-legais', label: 'Base Legais', path: '/base-legais', hiddenInMenu: true },
      { key: 'inventario-categorias', label: 'Categorias de Dados', path: '/categorias-dados', hiddenInMenu: true },
      { key: 'inventario-processos', label: 'Processos', path: '/processos', hiddenInMenu: true }
    ]
  },
  {
    key: 'acoes',
    label: 'Ações',
    icon: createElement(AppstoreOutlined),
    items: [
      { key: 'acoes-planos', label: 'Planos de Acoes', path: '/planos-acoes' },
      { key: 'acoes-matriz', label: 'Matriz de Acoes', path: '/matriz-acoes' },
      { key: 'acoes-kanban', label: 'Kanban', path: '/matriz-acoes-kanban' }
    ]
  },
  {
    key: 'requisitos-legais',
    label: 'Requisitos Legais',
    icon: createElement(FileTextOutlined),
    items: [
      { key: 'requisitos-lista', label: 'Requisitos', path: '/requisitos' },
      { key: 'requisitos-novo', label: 'Novo Requisito', path: '/requisitos/novo', hiddenInMenu: true }
    ]
  },
  {
    key: 'riscos',
    label: 'Riscos',
    icon: createElement(AlertOutlined),
    items: [{ key: 'riscos-avaliacao', label: 'Avaliação de Risco LGPD', path: '/riscos' }]
  },
  {
    key: 'gestao-terceiros',
    label: 'Gestão de Terceiros',
    icon: createElement(SolutionOutlined),
    items: [
      { key: 'terceiros-dashboard', label: 'Dashboard', path: '/gestao-terceiros' },
      { key: 'terceiros-relacoes', label: 'Relações de Tratamento', path: '/gestao-terceiros/relacoes' },
      { key: 'terceiros-avaliacoes', label: 'Avaliações', path: '/gestao-terceiros/avaliacoes' },
      { key: 'terceiros-due-diligence', label: 'Due Diligence', path: '/gestao-terceiros/due-diligence' },
      { key: 'terceiros-contratos', label: 'Contratos e DPAs', path: '/gestao-terceiros/contratos-dpas' },
      { key: 'terceiros-transferencia', label: 'Transferência Internacional', path: '/gestao-terceiros/transferencia-internacional' },
      { key: 'terceiros-suboperadores', label: 'Suboperadores', path: '/gestao-terceiros/suboperadores' },
      { key: 'terceiros-evidencias', label: 'Evidências', path: '/gestao-terceiros/evidencias' },
      { key: 'terceiros-monitoramento', label: 'Monitoramento', path: '/gestao-terceiros/monitoramento' },
      { key: 'terceiros-incidentes', label: 'Incidentes Relacionados', path: '/gestao-terceiros/incidentes-relacionados' }
    ]
  },
  {
    key: 'capacitacao',
    label: 'Capacitação',
    icon: createElement(ReadOutlined),
    items: [
      { key: 'capacitacao-programas', label: 'Programas de Treinamento', path: '/capacitacao' },
      { key: 'capacitacao-detalhe', label: 'Detalhe Treinamento', path: '/capacitacao/:id', hiddenInMenu: true },
      { key: 'capacitacao-turma', label: 'Detalhe Turma', path: '/capacitacao/turmas/:turmaId', hiddenInMenu: true }
    ]
  },
  {
    key: 'auditoria',
    label: 'Auditoria',
    icon: createElement(AuditOutlined),
    items: [{ key: 'auditoria-plano', label: 'Plano e Achados', path: '/auditoria' }]
  },
  {
    key: 'relatorios',
    label: 'Relatórios',
    icon: createElement(BarChartOutlined),
    items: [
      { key: 'relatorios-executivo', label: 'Dashboard Executivo', path: '/dashboard' },
      { key: 'relatorios-operacionais', label: 'Relatorios Operacionais', path: '/relatorios-operacionais' }
    ]
  },
  {
    key: 'medidas-protecao',
    label: 'Medidas de Proteção',
    icon: createElement(SecurityScanOutlined),
    items: [
      { key: 'medidas-diagnostico', label: 'Diagnostico LGPD', path: '/diagnostico-lgpd' },
      { key: 'medidas-status', label: 'Status LGPD', path: '/empresa-dados-status' },
      { key: 'medidas-painel', label: 'Maturidade e Sancoes', path: '/painel-maturidade-sancoes' }
    ]
  },
  {
    key: 'direitos-titulares',
    label: 'Titulares de Dados',
    icon: createElement(TeamOutlined),
    items: [{ key: 'titular-solicitacoes', label: 'Solicitacoes', path: '/solicitacoes-titular' }]
  },
  {
    key: 'prototipos',
    label: 'Protótipos',
    icon: createElement(ExperimentOutlined),
    roles: ['ADMIN_MESTRE', 'ADMIN', 'USUARIO', 'GESTOR'],
    items: [
      {
        key: 'prototipos-central-privacidade',
        label: 'Central de Privacidade',
        path: '/prototipos/central-privacidade',
        roles: ['ADMIN_MESTRE', 'ADMIN', 'USUARIO', 'GESTOR']
      },
      {
        key: 'prototipos-incidente-seguranca',
        label: 'Incidente de Segurança',
        path: '/prototipos/incidente-seguranca',
        roles: ['ADMIN_MESTRE', 'ADMIN', 'USUARIO', 'GESTOR']
      },
      {
        key: 'prototipo-onboarding',
        label: 'Onboarding LGPD',
        path: '/prototipo/onboarding',
        roles: ['ADMIN_MESTRE', 'ADMIN', 'USUARIO', 'GESTOR']
      }
    ]
  },
  {
    key: 'mestre',
    label: 'Mestre',
    icon: createElement(CrownOutlined),
    roles: ['ADMIN_MESTRE'],
    items: [
      {
        key: 'mestre-documentos-regulatorios',
        label: 'Cadastro de Documentos Regulatorios',
        path: '/documentos-regulatorios',
        roles: ['ADMIN_MESTRE']
      },
      {
        key: 'mestre-admin',
        label: 'Administracao Mestre',
        path: '/mestre',
        roles: ['ADMIN_MESTRE']
      },
      {
        key: 'mestre-auditoria',
        label: 'Auditoria da Plataforma',
        path: '/mestre/auditoria-plataforma',
        roles: ['ADMIN_MESTRE']
      }
    ]
  },
  {
    key: 'outros',
    label: 'Outros',
    icon: createElement(MoreOutlined),
    items: [
      {
        key: 'outros-inventario-dados',
        label: createElement('span', { style: { color: '#8c8c8c' } }, 'Inventario de Dados'),
        path: '/inventario-dados'
      }
    ]
  }
];

function isRoleAllowed(allowedRoles: string[] | undefined, role: string | null): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  if (!role) return false;
  return allowedRoles.includes(role);
}

export function buildNavigationForRole(role: string | null): NavigationModule[] {
  return NAVIGATION_MODULES
    .filter((module) => isRoleAllowed(module.roles, role))
    .map((module) => ({
      ...module,
      items: module.items.filter((item) => isRoleAllowed(item.roles, role))
    }))
    .filter((module) => module.items.length > 0);
}

function isItemActive(pathname: string, itemPath: string): boolean {
  if (pathname === itemPath) return true;
  return pathname.startsWith(`${itemPath}/`);
}

export function resolveNavigationState(modules: NavigationModule[], pathname: string): {
  activeModule: NavigationModule | null;
  activeItem: NavigationItem | null;
} {
  let activeModule: NavigationModule | null = null;
  let activeItem: NavigationItem | null = null;

  for (const module of modules) {
    for (const item of module.items) {
      if (!isItemActive(pathname, item.path)) continue;

      if (!activeItem || item.path.length > activeItem.path.length) {
        activeItem = item;
        activeModule = module;
      }
    }
  }

  return { activeModule, activeItem };
}

export function getDefaultModulePath(module: NavigationModule | null): string | null {
  if (!module) return null;
  const firstVisible = module.items.find((item) => !item.hiddenInMenu);
  return (firstVisible ?? module.items[0])?.path ?? null;
}

export function buildTopLevelMenuItems(modules: NavigationModule[]): MenuItem[] {
  return modules.map((module) => ({
    key: module.key,
    label: module.label,
    icon: module.icon,
    title: module.label
  }));
}

export function buildSecondLevelMenuItems(module: NavigationModule | null): MenuItem[] {
  if (!module) return [];
  return module.items
    .filter((item) => !item.hiddenInMenu)
    .map((item) => ({
      key: item.path,
      label: item.label
    }));
}

export function buildMobileMenuItems(modules: NavigationModule[]): MenuItem[] {
  return modules.map((module) => ({
    key: module.key,
    label: module.label,
    children: module.items
      .filter((item) => !item.hiddenInMenu)
      .map((item) => ({ key: item.path, label: item.label }))
  }));
}
