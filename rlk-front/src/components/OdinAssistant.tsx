import { CloseOutlined } from '@ant-design/icons';
import { Button, Drawer, Flex, Space, Typography } from 'antd';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import odinLogo from '../assets/odin-logo.png';

type OdinAssistantProps = {
  context?: Record<string, unknown>;
  drawerContent?: ReactNode;
  variant: 'banner' | 'compact';
  onDismissBanner?: () => void;
};

function OdinAssistant({ context, drawerContent, variant, onDismissBanner }: OdinAssistantProps) {
  const location = useLocation();
  const [drawerOdinAberto, setDrawerOdinAberto] = useState(false);

  function abrirDrawerOdin() {
    const contextoOdin = {
      rota: location.pathname,
      ...context,
      timestamp: new Date().toISOString()
    };

    window.dispatchEvent(new CustomEvent('odin:help-requested', { detail: contextoOdin }));
    setDrawerOdinAberto(true);
  }

  const botaoOdin = (
    <Button
      className="odin-help-button"
      onClick={abrirDrawerOdin}
      icon={
        <span className="odin-help-logo-shell">
          <img src={odinLogo} alt="Odin" className="odin-help-logo" />
        </span>
      }
    >
      Odin, Help me!
    </Button>
  );

  return (
    <>
      {variant === 'banner' ? (
        <Flex className="odin-help-wrap" align="center" justify="space-between" gap={12} wrap>
          <Space direction="vertical" size={0}>
            <Typography.Text className="odin-help-kicker">Odin! Seu assistente IA</Typography.Text>
            <Typography.Text className="odin-help-caption">
              Vamos começar? Iremos ajudar com seus documentos.
            </Typography.Text>
          </Space>
          <Space>
            {botaoOdin}
            {onDismissBanner ? (
              <Button
                type="text"
                aria-label="Fechar assistente Odin"
                icon={<CloseOutlined />}
                onClick={onDismissBanner}
                className="odin-help-dismiss"
              />
            ) : null}
          </Space>
        </Flex>
      ) : (
        botaoOdin
      )}

      <Drawer
        title={
          <Space>
            <img src={odinLogo} alt="Odin" style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }} />
            <Typography.Text strong>ODIN</Typography.Text>
          </Space>
        }
        placement="right"
        width={520}
        open={drawerOdinAberto}
        onClose={() => setDrawerOdinAberto(false)}
        className="odin-assistant-drawer"
      >
        {drawerContent}
      </Drawer>
    </>
  );
}

export default OdinAssistant;
