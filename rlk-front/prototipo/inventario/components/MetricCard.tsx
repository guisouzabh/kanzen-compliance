import type { ReactNode } from 'react';
import { Space, Typography } from 'antd';
import { colors, labelStyle } from '../theme/tokens';

const { Text } = Typography;

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  tone?: 'default' | 'danger';
}

export function MetricCard({ icon, label, value, tone = 'default' }: MetricCardProps) {
  const valueColor = tone === 'danger' ? colors.alertFg : colors.textPrimary;

  return (
    <div
      style={{
        alignItems: 'center',
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: 8,
        display: 'flex',
        gap: 14,
        minHeight: 84,
        padding: '18px 20px',
      }}
    >
      <div
        style={{
          alignItems: 'center',
          background: tone === 'danger' ? colors.alertBg : colors.surfaceSubtle,
          borderRadius: 8,
          color: tone === 'danger' ? colors.alertFg : colors.accentSlate,
          display: 'flex',
          fontSize: 20,
          height: 40,
          justifyContent: 'center',
          width: 40,
        }}
      >
        {icon}
      </div>
      <Space direction="vertical" size={0}>
        <Text style={{ color: valueColor, fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{value}</Text>
        <Text style={labelStyle}>{label}</Text>
      </Space>
    </div>
  );
}
