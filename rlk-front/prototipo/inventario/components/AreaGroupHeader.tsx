import { Space, Typography } from 'antd';
import { colors } from '../theme/tokens';

const { Text } = Typography;

interface AreaGroupHeaderProps {
  area: string;
  count: number;
  expanded: boolean;
}

export function AreaGroupHeader({ area, count, expanded }: AreaGroupHeaderProps) {
  return (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        justifyContent: 'space-between',
        padding: '2px 0',
        width: '100%',
      }}
    >
      <Space size={10}>
        <span
          style={{
            color: colors.accentSlate,
            display: 'inline-block',
            fontSize: 12,
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 160ms ease',
          }}
        >
          ▶
        </span>
        <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 700 }}>{area}</Text>
      </Space>
      <Text style={{ color: colors.textMuted, fontSize: 12 }}>{count} processos</Text>
    </div>
  );
}
