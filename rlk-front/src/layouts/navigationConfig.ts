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
  LockOutlined,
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
  hiddenInMenu?: boolean;
  group?: string;
  items: NavigationItem[];
}

const NAVIGATION_MODULES: NavigationModule[] = [
  {
    key: 'inicio',
    label: 'Início',
    icon: createElement(AppstoreOutlined),
    items: [
      { key: 'onboarding-lgpd', label: 'Onboarding LGPD', path: '/onboarding-lgpd' },
      { key: 'home', label: 'Home', path: '/home' },
      { key: 'atividades', label: 'Atividades', path: '/atividades' }
    ]
  },
  {
    key: 'governanca',
    label: 'Governança',
    icon: createElement(SafetyCertificateOutlined),
    group: 'Compliance',
    items: [
      { key: 'governanca-documentos-empresa', label: 'Documentos da Empresa', path: '/documentos-empresa' },
      { key: 'governanca-comite', label: 'Comite', path: '/comites' },
      { key: 'governanca-dpo', label: 'DPO', path: '/dpo' }
    ]
  },
  {
    key: 'acoes',
    label: 'Ações',
    icon: createElement(AppstoreOutlined),
    group: 'Compliance',
    items: [
      { key: 'acoes-kanban', label: 'Kanban', path: '/matriz-acoes-kanban' },
      { key: 'acoes-projetos', label: 'Projetos de Acoes', path: '/projetos-acoes' },
      { key: 'acoes-matriz', label: 'Matriz de Acoes', path: '/matriz-acoes' }
    ]
  },
  {
    key: 'requisitos-legais',
    label: 'Requisitos Legais',
    icon: createElement(FileTextOutlined),
    group: 'Compliance',
    items: [
      { key: 'requisitos-lista', label: 'Requisitos', path: '/requisitos' },
      { key: 'requisitos-novo', label: 'Novo Requisito', path: '/requisitos/novo', hiddenInMenu: true }
    ]
  },
  {
    key: 'riscos',
    label: 'Riscos',
    icon: createElement(AlertOutlined),
    hiddenInMenu: true,
    items: [
      { key: 'riscos-avaliacao', label: 'Avaliação de Risco LGPD', path: '/riscos' },
      {
        key: 'riscos-gestao',
        label: createElement(
          'span',
          { style: { alignItems: 'center', display: 'inline-flex', gap: 6 } },
          createElement(Tag, { color: 'blue', style: { marginInlineEnd: 0 } }, 'BETA'),
          'Gestão de Riscos'
        ),
        path: '/gestaoriscos'
      }
    ]
  },
  {
    key: 'gestao-terceiros',
    label: 'Gestão de Terceiros',
    icon: createElement(SolutionOutlined),
    group: 'Compliance',
    items: [
      { key: 'terceiros-dashboard', label: 'Gestão de Terceiros', path: '/gestao-terceiros' }
    ]
  },
  {
    key: 'inventario-dados',
    label: 'Inventário de Dados',
    icon: createElement(DatabaseOutlined),
    group: 'Dados & Privacidade',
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
    key: 'direitos-titulares',
    label: 'Titulares de Dados',
    icon: createElement(TeamOutlined),
    group: 'Dados & Privacidade',
    items: [{ key: 'titular-solicitacoes', label: 'Solicitacoes', path: '/solicitacoes-titular' }]
  },
  {
    key: 'central-privacidade',
    label: 'Central de Privacidade',
    icon: createElement(LockOutlined),
    group: 'Dados & Privacidade',
    items: [
      { key: 'central-privacidade-portal', label: 'Central de Privacidade', path: '/prototipos/central-privacidade' }
    ]
  },
  {
    key: 'medidas-protecao',
    label: 'Segurança da Informação',
    icon: createElement(SecurityScanOutlined),
    group: 'Segurança',
    items: [
      { key: 'medidas-diagnostico', label: 'Diagnostico LGPD', path: '/diagnostico-lgpd' },
      { key: 'medidas-status', label: 'Status LGPD', path: '/empresa-dados-status' },
      { key: 'medidas-painel', label: 'Maturidade e Sancoes', path: '/painel-maturidade-sancoes' },
      { key: 'medidas-incidente-seguranca', label: 'Incidente de Segurança', path: '/prototipos/incidente-seguranca' }
    ]
  },
  {
    key: 'capacitacao',
    label: 'Capacitação',
    icon: createElement(ReadOutlined),
    group: 'Desenvolvimento',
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
    hiddenInMenu: true,
    items: [{ key: 'auditoria-plano', label: 'Plano e Achados', path: '/auditoria' }]
  },
  {
    key: 'relatorios',
    label: 'Relatórios',
    icon: createElement(BarChartOutlined),
    group: 'Análise',
    items: [
      { key: 'relatorios-executivo', label: 'Dashboard Executivo', path: '/dashboard' },
      { key: 'relatorios-operacionais', label: 'Relatorios Operacionais', path: '/relatorios-operacionais' }
    ]
  },
  {
    key: 'minha-empresa',
    label: 'Minha Empresa',
    icon: createElement(BankOutlined),
    group: 'Configuração',
    items: [
      { key: 'empresa-dados', label: 'Dados da Empresa', path: '/empresas' },
      { key: 'empresa-usuarios', label: 'Usuarios da Empresa', path: '/usuarios' },
      { key: 'empresa-hierarquia', label: 'Hierarquia', path: '/hierarquia' },
      { key: 'empresa-colaboradores', label: 'Colaboradores', path: '/colaboradores' }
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
  const items: MenuItem[] = [];
  let lastGroup: string | undefined;

  modules
    .filter((module) => !module.hiddenInMenu)
    .forEach((module) => {
      if (module.group && module.group !== lastGroup) {
        items.push({ key: `group:${module.group}:${module.key}`, type: 'group', label: module.group });
      }
      lastGroup = module.group;

      items.push({
        key: module.key,
        label: module.label,
        icon: module.icon,
        title: module.label
      });
    });

  return items;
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
  return modules
    .filter((module) => !module.hiddenInMenu)
    .map((module) => ({
      key: module.key,
      label: module.label,
      children: module.items
        .filter((item) => !item.hiddenInMenu)
        .map((item) => ({ key: item.path, label: item.label }))
    }));
}
