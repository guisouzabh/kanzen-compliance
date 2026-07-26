import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { Layout, Menu, Button, Space, Typography, Select, Badge, Drawer, Grid, Dropdown, Avatar, Tabs, Modal, message } from 'antd';
import type { MenuProps } from 'antd';
import {
  LogoutOutlined,
  BellOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  UserOutlined,
  EditOutlined,
  LockOutlined,
  ApartmentOutlined
} from '@ant-design/icons';
import { useEmpresaContext } from '../contexts/EmpresaContext';
import NovaAcaoGlobal from '../components/NovaAcaoGlobal';
import OdinGlobalButton from '../components/OdinGlobalButton';
import api from '../services/api';
import {
  buildMobileMenuItems,
  buildNavigationForRole,
  buildTopLevelMenuItems,
  getDefaultModulePath,
  resolveNavigationState
} from './navigationConfig';

const ROUTE_TITLE_OVERRIDES: Array<{ pattern: RegExp; title: string }> = [
  { pattern: /^\/documentos-regulatorios\/\d+\/secoes$/, title: 'Secoes do Documento Regulatorio' },
  { pattern: /^\/meu-perfil$/, title: 'Meu Perfil' },
  { pattern: /^\/notificacoes$/, title: 'Notificacoes' }
];

function MainLayout() {
  const { Header, Content, Sider } = Layout;
  const { useBreakpoint } = Grid;
  const brandLogoExpandedSrc = '/Vanttagem.png';
  const brandLogoCollapsedSrc = '/Vanttagem-logo.png';
  const screens = useBreakpoint();
  const isMobile = !screens.lg;
  const navigate = useNavigate();
  const location = useLocation();
  const { empresas, empresaSelecionada, setEmpresaSelecionada, onboardingStatus, carregando } = useEmpresaContext();
  const [naoLidas, setNaoLidas] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState(true);
  const [nomePerfil, setNomePerfil] = useState<string | null>(null);
  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);
  const [trocarEmpresaModalAberto, setTrocarEmpresaModalAberto] = useState(false);
  const [empresaSelecionadaModal, setEmpresaSelecionadaModal] = useState<number | null>(null);

  useEffect(() => {
    if (carregando || !empresaSelecionada) return;
    if (onboardingStatus && onboardingStatus !== 'CONCLUIDO' && location.pathname !== '/onboarding-lgpd') {
      navigate('/onboarding-lgpd', { replace: true });
    }
  }, [onboardingStatus, empresaSelecionada, carregando, location.pathname, navigate]);

  function getUsuarioIdFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    try {
      const payload = JSON.parse(atob(parts[1]));
      return typeof payload.sub === 'number' ? payload.sub : Number(payload.sub);
    } catch {
      return null;
    }
  }

  function getUsuarioRoleFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    try {
      const payload = JSON.parse(atob(parts[1]));
      return typeof payload.role === 'string' ? payload.role : null;
    } catch {
      return null;
    }
  }

  function getUsuarioNomeFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return 'Usuario';
    const parts = token.split('.');
    if (parts.length < 2) return 'Usuario';
    try {
      const payload = JSON.parse(atob(parts[1]));
      return typeof payload.nome === 'string' && payload.nome.trim() ? payload.nome : 'Usuario';
    } catch {
      return 'Usuario';
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  useEffect(() => {
    let ativo = true;
    async function carregarNaoLidas() {
      const usuarioId = getUsuarioIdFromToken();
      if (!usuarioId) return;
      try {
        const response = await api.get('/inbox-notificacoes', {
          params: {
            usuario_id: usuarioId,
            status: 'NAO_LIDA'
          }
        });
        if (!ativo) return;
        const total = Array.isArray(response.data) ? response.data.length : 0;
        setNaoLidas(total);
      } catch {
        if (ativo) setNaoLidas(0);
      }
    }

    carregarNaoLidas();
    const intervalId = window.setInterval(carregarNaoLidas, 30000);

    return () => {
      ativo = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let ativo = true;

    async function carregarMeuPerfil() {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const response = await api.get('/usuarios/me');
        if (!ativo) return;
        setNomePerfil(response.data?.nome ?? null);
        setFotoPerfil(response.data?.foto_url ?? null);
      } catch {
        if (!ativo) return;
        setNomePerfil(null);
        setFotoPerfil(null);
      }
    }

    carregarMeuPerfil();

    return () => {
      ativo = false;
    };
  }, []);

  const usuarioRole = getUsuarioRoleFromToken();
  const usuarioNome = nomePerfil || getUsuarioNomeFromToken();

  const navigationModules = useMemo(() => buildNavigationForRole(usuarioRole), [usuarioRole]);
  const navigationState = useMemo(
    () => resolveNavigationState(navigationModules, location.pathname),
    [navigationModules, location.pathname]
  );

  const sidebarModuleItems = useMemo(() => buildTopLevelMenuItems(navigationModules), [navigationModules]);
  const sidebarItems = useMemo(() => buildMobileMenuItems(navigationModules), [navigationModules]);
  const moduleTabs = useMemo(
    () =>
      (navigationState.activeModule?.items ?? [])
        .filter((item) => !item.hiddenInMenu)
        .map((item) => ({
          key: item.path,
          label: item.label
        }))
        .filter((item) => item.key.startsWith('/')),
    [navigationState.activeModule]
  );
  const rootMenuKeys = useMemo(() => navigationModules.map((module) => module.key), [navigationModules]);
  const empresaAtual = useMemo(
    () => empresas.find((empresa) => empresa.id === empresaSelecionada) ?? null,
    [empresas, empresaSelecionada]
  );

  useEffect(() => {
    if (!navigationState.activeModule) return;
    if (collapsed && !isMobile) return;
    setOpenKeys([navigationState.activeModule.key]);
  }, [collapsed, isMobile, navigationState.activeModule]);

  const selectedMenuKeys = useMemo(() => {
    const activeItem = navigationState.activeItem;
    if (!activeItem) return [];

    if (!activeItem.hiddenInMenu) return [activeItem.path];

    const activeModule = navigationState.activeModule;
    if (!activeModule) return [];

    const fallback = activeModule.items.find(
      (item) => !item.hiddenInMenu && (activeItem.path === item.path || activeItem.path.startsWith(`${item.path}/`))
    );
    return fallback ? [fallback.path] : [];
  }, [navigationState.activeItem, navigationState.activeModule]);
  const selectedModuleKeys = useMemo(
    () => (navigationState.activeModule ? [navigationState.activeModule.key] : []),
    [navigationState.activeModule]
  );
  const currentTabKey = useMemo(() => {
    if (moduleTabs.length === 0) return undefined;
    const selectedKey = selectedMenuKeys[0];
    if (selectedKey && moduleTabs.some((tab) => tab.key === selectedKey)) return selectedKey;
    return moduleTabs[0].key;
  }, [moduleTabs, selectedMenuKeys]);
  const shouldShowModuleTabs = moduleTabs.length > 1 || navigationState.activeModule?.key === 'prototipos';

  const currentPageTitle = useMemo(() => {
    const override = ROUTE_TITLE_OVERRIDES.find((item) => item.pattern.test(location.pathname));
    if (override) return override.title;
    if (navigationState.activeModule) return navigationState.activeModule.label;
    return 'Painel Administrativo';
  }, [location.pathname, navigationState.activeModule]);

  useEffect(() => {
    if (!isMobile) setMobileMenuOpen(false);
  }, [isMobile]);

  function handleMenuNavigation(key: string) {
    if (!key.startsWith('/')) return;
    navigate(key);
    if (isMobile) setMobileMenuOpen(false);
  }

  function handleModuleNavigation(moduleKey: string) {
    const targetModule = navigationModules.find((module) => module.key === moduleKey) ?? null;
    const targetPath = getDefaultModulePath(targetModule);
    if (!targetPath) return;
    navigate(targetPath);
  }

  function handleMenuOpenChange(keys: string[]) {
    const latestOpened = keys.find((key) => !openKeys.includes(key));
    if (latestOpened && rootMenuKeys.includes(latestOpened)) {
      setOpenKeys([latestOpened]);
      return;
    }
    setOpenKeys(keys);
  }

  function handleUserMenuClick(key: string) {
    if (key === 'notificacoes') {
      navigate('/notificacoes');
      return;
    }
    if (key === 'editar-usuario') {
      navigate('/meu-perfil');
      return;
    }
    if (key === 'trocar-senha') {
      navigate('/meu-perfil', { state: { tab: 'senha' } });
      return;
    }
    if (key === 'trocar-empresa') {
      setEmpresaSelecionadaModal(empresaSelecionada);
      setTrocarEmpresaModalAberto(true);
      return;
    }
    if (key === 'sair') {
      handleLogout();
    }
  }

  async function confirmarTrocaEmpresa() {
    if (empresaSelecionadaModal && empresaSelecionadaModal !== empresaSelecionada) {
      try {
        const resp = await api.post('/usuarios/me/trocar-empresa', { empresa_id: empresaSelecionadaModal });
        localStorage.setItem('token', resp.data.token);
        window.dispatchEvent(new Event('auth:token'));
        setEmpresaSelecionada(empresaSelecionadaModal);
      } catch (err: any) {
        message.error(err?.response?.data?.erro || 'Erro ao trocar de empresa');
        return;
      }
    }
    setTrocarEmpresaModalAberto(false);
  }

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'usuario-label',
      label: <Typography.Text strong>{usuarioNome}</Typography.Text>,
      disabled: true
    },
    { type: 'divider' },
    { key: 'notificacoes', icon: <BellOutlined />, label: 'Ver notificacoes' },
    { key: 'editar-usuario', icon: <EditOutlined />, label: 'Editar usuario' },
    { key: 'trocar-senha', icon: <LockOutlined />, label: 'Trocar senha' },
    { key: 'trocar-empresa', icon: <ApartmentOutlined />, label: 'Trocar empresa' },
    { type: 'divider' },
    { key: 'sair', icon: <LogoutOutlined />, label: 'Sair', danger: true }
  ];

  return (
    <Layout className="vant-layout" style={{ minHeight: '100vh' }}>
      {!isMobile && (
        <Sider
          width={248}
          collapsedWidth={72}
          collapsed={collapsed}
          trigger={null}
          className="vant-sider"
          style={{
            background: '#ffffff',
            borderRight: '1px solid #dbe7ff',
            boxShadow: '10px 0 30px -26px rgba(24, 59, 122, 0.5)'
          }}
        >
          <Link
            to="/home"
            className="vant-brand-link"
            style={{
              minHeight: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              padding: collapsed ? '0' : '0 16px',
              gap: collapsed ? 0 : 10,
              color: '#1f2d49'
            }}
          >
            <img
              src={collapsed ? brandLogoCollapsedSrc : brandLogoExpandedSrc}
              alt="Vanttagem LGPD"
              style={{
                height: collapsed ? 18 : 34,
                width: collapsed ? 30 : 146,
                objectFit: 'contain',
                flexShrink: 0,
                transform: collapsed ? 'translateX(1px)' : 'none'
              }}
            />
          </Link>

          <Menu
            theme="light"
            mode="inline"
            className="vant-sider-menu"
            selectedKeys={selectedModuleKeys}
            items={sidebarModuleItems}
            onClick={({ key }) => handleModuleNavigation(String(key))}
            style={{ background: 'transparent', borderRight: 'none' }}
          />
        </Sider>
      )}

      <Drawer
        className="vant-mobile-drawer"
        title={
          <Space>
            <img src={brandLogoCollapsedSrc} alt="Vanttagem LGPD" style={{ width: 132, height: 28, objectFit: 'contain' }} />
          </Space>
        }
        placement="left"
        width={screens.sm ? 360 : 'calc(100vw - 24px)'}
        onClose={() => setMobileMenuOpen(false)}
        open={isMobile && mobileMenuOpen}
        bodyStyle={{ padding: 12 }}
      >
        <Menu
          className="vant-mobile-menu"
          mode="inline"
          selectedKeys={selectedMenuKeys}
          openKeys={openKeys}
          onOpenChange={(keys) => handleMenuOpenChange(keys as string[])}
          items={sidebarItems}
          onClick={({ key }) => handleMenuNavigation(String(key))}
          style={{ borderRight: 'none' }}
        />
      </Drawer>

      <Layout style={{ background: 'transparent' }}>
        <Header
          style={{
            background: 'rgba(255,255,255,0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: isMobile ? '8px 10px' : '0 16px',
            borderBottom: '1px solid #dfe9ff',
            position: 'sticky',
            top: 0,
            zIndex: 20,
            height: isMobile ? 'auto' : 64,
            lineHeight: isMobile ? 1.2 : '64px',
            backdropFilter: 'blur(8px)'
          }}
        >
          {isMobile ? (
            <div style={{ width: '100%', display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Space align="center" size="small">
                  <Button type="text" icon={<MenuUnfoldOutlined />} onClick={() => setMobileMenuOpen(true)} />
                  <Typography.Text style={{ fontWeight: 600, fontSize: 16, color: '#1f2937' }}>{currentPageTitle}</Typography.Text>
                </Space>
                <Dropdown
                  menu={{ items: userMenuItems, onClick: ({ key }) => handleUserMenuClick(String(key)) }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <Badge count={naoLidas} size="small" offset={[-2, 2]}>
                    <Avatar
                      size={32}
                      icon={<UserOutlined />}
                      src={fotoPerfil ?? undefined}
                      style={{ backgroundColor: '#6a8fd8', cursor: 'pointer' }}
                    />
                  </Badge>
                </Dropdown>
              </div>
              <div
                style={{
                  border: '1px solid #dfe9ff',
                  borderRadius: 10,
                  padding: '8px 10px',
                  background: '#ffffff'
                }}
              >
                <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12, lineHeight: 1.2 }}>
                  Empresa ativa
                </Typography.Text>
                <Typography.Text style={{ color: '#1f2937', fontWeight: 600 }}>
                  {carregando ? 'Carregando empresas...' : empresaAtual?.nome || 'Nenhuma empresa vinculada'}
                </Typography.Text>
              </div>
            </div>
          ) : (
            <>
              <Space align="center">
                <Button
                  type="text"
                  icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() => setCollapsed((value) => !value)}
                />
                <Typography.Text style={{ fontWeight: 500, fontSize: 16, color: '#4b5f84' }}>{currentPageTitle}</Typography.Text>
              </Space>

              <Space size="middle" align="center">
                <div style={{ minWidth: 260, lineHeight: 1.15 }}>
                  <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                    Empresa ativa
                  </Typography.Text>
                  <Typography.Text style={{ color: '#1f2937', fontWeight: 600 }}>
                    {carregando ? 'Carregando empresas...' : empresaAtual?.nome || 'Nenhuma empresa vinculada'}
                  </Typography.Text>
                </div>

                <Dropdown
                  menu={{ items: userMenuItems, onClick: ({ key }) => handleUserMenuClick(String(key)) }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <Badge count={naoLidas} size="small" offset={[-2, 2]}>
                    <Avatar
                      size={36}
                      icon={<UserOutlined />}
                      src={fotoPerfil ?? undefined}
                      style={{ backgroundColor: '#6a8fd8', cursor: 'pointer' }}
                    />
                  </Badge>
                </Dropdown>
              </Space>
            </>
          )}
        </Header>

        {!isMobile && shouldShowModuleTabs && (
          <div className="vant-module-tabs-wrap">
            <Tabs
              className="vant-module-tabs"
              size="small"
              activeKey={currentTabKey}
              items={moduleTabs}
              onChange={handleMenuNavigation}
            />
          </div>
        )}

        <Content style={{ padding: isMobile ? '10px' : '14px', background: 'transparent' }}>
          <div style={{ width: '100%', margin: '0 auto' }}>
            <Outlet />
          </div>
        </Content>
      </Layout>

      <Modal
        title="Trocar empresa"
        open={trocarEmpresaModalAberto}
        onCancel={() => setTrocarEmpresaModalAberto(false)}
        onOk={confirmarTrocaEmpresa}
        okText="Confirmar"
        cancelText="Cancelar"
        okButtonProps={{ disabled: !empresaSelecionadaModal }}
      >
        <Typography.Paragraph type="secondary" style={{ marginBottom: 12 }}>
          Selecione a empresa que deseja usar no contexto atual.
        </Typography.Paragraph>
        <Select
          showSearch
          optionFilterProp="label"
          loading={carregando}
          style={{ width: '100%' }}
          placeholder="Selecione a empresa"
          value={empresaSelecionadaModal ?? undefined}
          onChange={(value) => setEmpresaSelecionadaModal(Number(value))}
          options={empresas.map((empresa) => ({ label: empresa.nome, value: empresa.id }))}
          disabled={!empresas.length}
        />
      </Modal>

      <NovaAcaoGlobal />
      <OdinGlobalButton />
    </Layout>
  );
}

export default MainLayout;
