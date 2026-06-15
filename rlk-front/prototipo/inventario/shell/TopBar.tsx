import { Tabs, Typography } from 'antd';
import { colors } from '../theme/tokens';

const { Text } = Typography;

export function TopBar() {
  return (
    <header
      style={{
        alignItems: 'center',
        background: colors.topbarBg,
        borderBottom: `1px solid ${colors.topbarBorder}`,
        display: 'flex',
        height: 64,
        padding: '0 28px',
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', gap: 12, minWidth: 248 }}>
        <div
          style={{
            background: colors.topbarAccent,
            borderRadius: 6,
            height: 28,
            width: 28,
          }}
        />
        <div>
          <Text style={{ color: '#ffffff', display: 'block', fontSize: 16, fontWeight: 700 }}>
            Vanttagem LGPD
          </Text>
          <Text style={{ color: colors.topbarTextMuted, display: 'block', fontSize: 11 }}>
            Inventário de Dados
          </Text>
        </div>
      </div>
      <Tabs
        activeKey="governanca"
        items={[
          { key: 'governanca', label: 'Governança' },
          { key: 'titulares', label: 'Titulares' },
          { key: 'documentos', label: 'Documentos' },
          { key: 'relatorios', label: 'Relatórios' },
        ]}
        style={{ flex: 1 }}
        tabBarStyle={{ border: 0, margin: 0 }}
      />
      <Text style={{ color: colors.topbarTextMuted, fontSize: 12 }}>Empresa Demo</Text>
    </header>
  );
}
