import { useState } from 'react';
import { App, ConfigProvider, theme } from 'antd';
import { CadastroOrigensColeta } from './pages/CadastroOrigensColeta';
import { ORIGENS_COLETA_MOCK } from './mocks/origensColeta';
import { colors } from './theme/tokens';
import type { OrigemColeta } from './types';

function OrigensColetaPrototype() {
  const [origens, setOrigens] = useState<OrigemColeta[]>(() => [...ORIGENS_COLETA_MOCK]);

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: colors.accentSlate,
          colorInfo: colors.accentSlate,
          colorText: colors.textPrimary,
          colorTextSecondary: colors.textSecondary,
          borderRadius: 8,
        },
        components: {
          Card: { paddingLG: 24 },
          Table: { headerBg: colors.surfaceMuted },
        },
      }}
    >
      <App>
        <div style={{ background: colors.page, minHeight: 'calc(100vh - 148px)', padding: 10 }}>
          <CadastroOrigensColeta origens={origens} onChange={setOrigens} />
        </div>
      </App>
    </ConfigProvider>
  );
}

export default OrigensColetaPrototype;
