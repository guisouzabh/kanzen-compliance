import { App, Button, Drawer, Space, Typography } from 'antd';
import { ClockCircleOutlined, CloudUploadOutlined, SaveOutlined } from '@ant-design/icons';
import { StatusIndicator } from '../components/StatusIndicator';
import { colors, monoFont } from '../theme/tokens';
import type { Processo } from '../types';
import { SecaoInformacoesGerais } from './secoes/SecaoInformacoesGerais';

const { Text, Title } = Typography;

interface DrawerEdicaoProcessoProps {
  onClose: () => void;
  open: boolean;
  processo: Processo | null;
}

export function DrawerEdicaoProcesso({
  onClose,
  open,
  processo,
}: DrawerEdicaoProcessoProps) {
  const { message } = App.useApp();

  if (!processo) {
    return null;
  }

  const somenteLeitura = processo.statusPublicado === 'PUBLISHED';

  return (
    <Drawer
      destroyOnClose={false}
      extra={
        <Space>
          <Button icon={<ClockCircleOutlined />} onClick={() => message.info('Histórico será implementado em breve.')}>
            Histórico
          </Button>
          {!somenteLeitura ? (
            <>
              <Button icon={<SaveOutlined />} onClick={() => message.success('Revisão salva no protótipo.')}>
                Salvar revisão
              </Button>
              <Button
                icon={<CloudUploadOutlined />}
                onClick={() => message.success('Publicação da revisão simulada com sucesso.')}
                type="primary"
              >
                Publicar revisão
              </Button>
            </>
          ) : null}
        </Space>
      }
      onClose={onClose}
      open={open}
      placement="right"
      title={
        <Space direction="vertical" size={2}>
          <Space size={10}>
            <Text style={{ color: colors.textMuted, fontFamily: monoFont, fontSize: 12 }}>{processo.id}</Text>
            <StatusIndicator processo={processo} />
          </Space>
          <Title level={4} style={{ color: colors.textPrimary, margin: 0 }}>
            {processo.nome}
          </Title>
        </Space>
      }
      width={760}
      bodyStyle={{ background: colors.page, padding: 28 }}
    >
      <SecaoInformacoesGerais processo={processo} somenteLeitura={somenteLeitura} />
    </Drawer>
  );
}
