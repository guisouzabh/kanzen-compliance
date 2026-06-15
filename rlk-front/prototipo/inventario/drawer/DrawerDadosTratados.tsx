import { Drawer, Space, Typography } from 'antd';
import { StatusIndicator } from '../components/StatusIndicator';
import { colors, monoFont } from '../theme/tokens';
import type { CategoriaDado, DadoTratado, OrigemColeta, Processo } from '../types';
import { SecaoDadosTratados } from './secoes/SecaoDadosTratados';

const { Text, Title } = Typography;

interface DrawerDadosTratadosProps {
  catalogo: CategoriaDado[];
  dados: DadoTratado[];
  onCatalogoChange: (catalogo: CategoriaDado[]) => void;
  onClose: () => void;
  onDadosChange: (processoId: string, dados: DadoTratado[]) => void;
  open: boolean;
  origensColeta: OrigemColeta[];
  processo: Processo | null;
}

export function DrawerDadosTratados({
  catalogo,
  dados,
  onCatalogoChange,
  onClose,
  onDadosChange,
  open,
  origensColeta,
  processo,
}: DrawerDadosTratadosProps) {
  if (!processo) {
    return null;
  }

  const somenteLeitura = processo.statusPublicado === 'PUBLISHED';

  return (
    <Drawer
      destroyOnClose={false}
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
            Dados tratados - {processo.nome}
          </Title>
        </Space>
      }
      width="86vw"
      bodyStyle={{ background: colors.page, padding: 28 }}
    >
      <SecaoDadosTratados
        catalogo={catalogo}
        dados={dados}
        onCatalogoChange={onCatalogoChange}
        onDadosChange={(nextDados) => onDadosChange(processo.id, nextDados)}
        origensColeta={origensColeta}
        somenteLeitura={somenteLeitura}
      />
    </Drawer>
  );
}
