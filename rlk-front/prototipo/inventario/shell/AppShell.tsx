import type { ReactNode } from 'react';
import { Button, Layout, Menu, Space, Typography } from 'antd';
import {
  ApartmentOutlined,
  AuditOutlined,
  DatabaseOutlined,
  FileProtectOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { colors, spacing } from '../theme/tokens';
import { TopBar } from './TopBar';

const { Content, Sider } = Layout;
const { Text, Title } = Typography;

interface AppShellProps {
  children: ReactNode;
  onNovoProcesso: () => void;
}

export function AppShell({ children, onNovoProcesso }: AppShellProps) {
  return (
    <Layout style={{ background: colors.page, minHeight: '100vh' }}>
      <TopBar />
      <Layout style={{ background: colors.page }}>
        <Sider
          theme="light"
          width={248}
          style={{
            background: colors.surface,
            borderRight: `1px solid ${colors.border}`,
            padding: 20,
          }}
        >
          <Space direction="vertical" size={18} style={{ width: '100%' }}>
            <div>
              <Title level={5} style={{ color: colors.textPrimary, margin: 0 }}>
                Inventário
              </Title>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>Operações de tratamento</Text>
            </div>
            <Button block icon={<PlusOutlined />} onClick={onNovoProcesso} type="primary">
              Novo processo
            </Button>
            <Menu
              mode="inline"
              selectedKeys={['processos']}
              style={{ borderInlineEnd: 0 }}
              items={[
                { key: 'processos', icon: <DatabaseOutlined />, label: 'Processos' },
                { key: 'areas', icon: <ApartmentOutlined />, label: 'Áreas' },
                { key: 'bases', icon: <FileProtectOutlined />, label: 'Bases legais' },
                { key: 'riscos', icon: <SafetyCertificateOutlined />, label: 'Riscos' },
                { key: 'auditoria', icon: <AuditOutlined />, label: 'Auditoria' },
              ]}
            />
          </Space>
        </Sider>
        <Content style={{ padding: spacing.pagePadding }}>{children}</Content>
      </Layout>
    </Layout>
  );
}
