import { Menu } from 'antd';
import {
  AuditOutlined,
  CheckCircleOutlined,
  CloudServerOutlined,
  DatabaseOutlined,
  FileSearchOutlined,
  FormOutlined,
  SafetyCertificateOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';
import type { ReactNode } from 'react';
import type { SecaoInventario } from '../types';
import { colors } from '../theme/tokens';
import { SECOES_INVENTARIO } from './secoesConfig';

const sectionIcons: Record<SecaoInventario, ReactNode> = {
  'informacoes-gerais': <FormOutlined />,
  'dados-tratados': <DatabaseOutlined />,
  compartilhamento: <ShareAltOutlined />,
  armazenamento: <CloudServerOutlined />,
  retencao: <FileSearchOutlined />,
  seguranca: <SafetyCertificateOutlined />,
  evidencias: <AuditOutlined />,
  'revisao-publicacao': <CheckCircleOutlined />,
};

interface SidebarSecoesProps {
  activeSection: SecaoInventario;
  onChange: (section: SecaoInventario) => void;
}

export function SidebarSecoes({ activeSection, onChange }: SidebarSecoesProps) {
  return (
    <aside
      style={{
        background: colors.surfaceMuted,
        borderRight: `1px solid ${colors.border}`,
        flex: '0 0 260px',
        padding: 18,
      }}
    >
      <Menu
        mode="inline"
        onClick={({ key }) => onChange(key as SecaoInventario)}
        selectedKeys={[activeSection]}
        style={{ background: 'transparent', borderInlineEnd: 0 }}
        items={SECOES_INVENTARIO.map((section) => ({
          key: section.id,
          icon: sectionIcons[section.id],
          label: section.label,
        }))}
      />
    </aside>
  );
}
