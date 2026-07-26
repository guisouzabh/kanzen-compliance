import { useState } from 'react';
import { Button, Card, Drawer, Tooltip, Typography } from 'antd';
import { useLocation } from 'react-router-dom';
import odinLogo from '../assets/odin-logo.png';

function OdinGlobalButton() {
  const location = useLocation();
  const [drawerAberto, setDrawerAberto] = useState(false);

  function abrirDrawer() {
    const evento = new CustomEvent('odin:help-requested', {
      detail: { rota: location.pathname, timestamp: new Date().toISOString() },
      cancelable: true
    });
    const naoInterceptado = window.dispatchEvent(evento);
    if (naoInterceptado) {
      setDrawerAberto(true);
    }
  }

  return (
    <>
      <Tooltip title="Odin, me ajude!" placement="left">
        <Button
          className="odin-global-fab"
          shape="circle"
          size="large"
          onClick={abrirDrawer}
          icon={
            <span className="odin-help-logo-shell">
              <img src={odinLogo} alt="Odin" className="odin-help-logo" />
            </span>
          }
        />
      </Tooltip>

      <Drawer
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src={odinLogo} alt="Odin" style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }} />
            <Typography.Text strong>ODIN</Typography.Text>
          </span>
        }
        placement="right"
        width={420}
        open={drawerAberto}
        onClose={() => setDrawerAberto(false)}
        className="odin-assistant-drawer"
      >
        <Card className="odin-assistant-intro-card">
          <Typography.Text>
            Em breve o Odin poderá revisar esta tela e sugerir próximos passos no seu projeto.
          </Typography.Text>
        </Card>
      </Drawer>
    </>
  );
}

export default OdinGlobalButton;
