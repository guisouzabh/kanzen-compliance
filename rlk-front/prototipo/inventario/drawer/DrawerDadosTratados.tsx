import { Drawer, Space, Typography } from 'antd';
import { StatusIndicator } from '../components/StatusIndicator';
import { colors, monoFont } from '../theme/tokens';
import type {
  CategoriaDado,
  CompartilhamentoPorDado,
  DadoTratado,
  OrigemColeta,
  Processo,
  TerceiroSistema,
} from '../types';
import { SecaoDadosTratados } from './secoes/SecaoDadosTratados';

const { Text, Title } = Typography;

interface DrawerDadosTratadosProps {
  catalogo: CategoriaDado[];
  compartilhamento: CompartilhamentoPorDado;
  dados: DadoTratado[];
  onCatalogoChange: (catalogo: CategoriaDado[]) => void;
  onCompartilhamentoChange: (processoId: string, compartilhamento: CompartilhamentoPorDado) => void;
  onClose: () => void;
  onDadosChange: (processoId: string, dados: DadoTratado[]) => void;
  open: boolean;
  origensColeta: OrigemColeta[];
  processo: Processo | null;
  terceiros: TerceiroSistema[];
}

export function DrawerDadosTratados({
  catalogo,
  compartilhamento,
  dados,
  onCatalogoChange,
  onCompartilhamentoChange,
  onClose,
  onDadosChange,
  open,
  origensColeta,
  processo,
  terceiros,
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
        compartilhamento={compartilhamento}
        dados={dados}
        onCatalogoChange={onCatalogoChange}
        onCompartilhamentoChange={(nextCompartilhamento) => onCompartilhamentoChange(processo.id, nextCompartilhamento)}
        onDadosChange={(nextDados) => onDadosChange(processo.id, nextDados)}
        origensColeta={origensColeta}
        somenteLeitura={somenteLeitura}
        terceiros={terceiros}
      />
    </Drawer>
  );
}
