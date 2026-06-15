import { Space, Typography } from 'antd';
import { colors } from '../theme/tokens';
import type { Processo, StatusPublicacao } from '../types';

const { Text } = Typography;

const statusMeta: Record<StatusPublicacao, { label: string; bg: string; fg: string }> = {
  PUBLISHED: { label: 'Publicado', bg: colors.publishedBg, fg: colors.publishedFg },
  DRAFT: { label: 'Em revisão', bg: colors.draftBg, fg: colors.draftFg },
  ARCHIVED: { label: 'Arquivado', bg: colors.archivedBg, fg: colors.archivedFg },
};

interface StatusIndicatorProps {
  processo: Processo;
}

export function StatusIndicator({ processo }: StatusIndicatorProps) {
  const meta = statusMeta[processo.statusPublicado];
  const versionLabel =
    processo.statusPublicado === 'PUBLISHED' && processo.versaoPublicada
      ? `v${processo.versaoPublicada}`
      : processo.versaoDraft
        ? `v${processo.versaoDraft}`
        : '';

  return (
    <Space size={6} wrap>
      <span
        style={{
          alignItems: 'center',
          background: meta.bg,
          borderRadius: 999,
          color: meta.fg,
          display: 'inline-flex',
          fontSize: 12,
          fontWeight: 600,
          gap: 6,
          lineHeight: '22px',
          padding: '0 10px',
        }}
      >
        <span
          style={{
            background: meta.fg,
            borderRadius: '50%',
            display: 'inline-block',
            height: 6,
            width: 6,
          }}
        />
        {meta.label}
        {versionLabel ? <Text style={{ color: meta.fg, fontSize: 11 }}>{versionLabel}</Text> : null}
      </span>
      {processo.draftAtivo && processo.versaoDraft ? (
        <span
          style={{
            border: `1px dashed ${colors.draftBorder}`,
            borderRadius: 999,
            color: colors.draftFg,
            display: 'inline-flex',
            fontSize: 11,
            fontWeight: 600,
            lineHeight: '20px',
            padding: '0 8px',
          }}
        >
          em revisão v{processo.versaoDraft}
        </span>
      ) : null}
    </Space>
  );
}
