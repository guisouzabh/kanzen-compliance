import { Empty, Typography } from 'antd';
import { colors } from '../../theme/tokens';

const { Title, Paragraph } = Typography;

interface SecaoPlaceholderProps {
  title: string;
}

export function SecaoPlaceholder({ title }: SecaoPlaceholderProps) {
  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: 8,
        padding: 40,
      }}
    >
      <Title level={4} style={{ color: colors.textPrimary, fontWeight: 600, marginTop: 0 }}>
        {title}
      </Title>
      <Empty
        description={
          <Paragraph style={{ color: colors.textSecondary, margin: 0 }}>
            Conteúdo desta seção será implementado nas próximas iterações.
          </Paragraph>
        }
      />
    </div>
  );
}
