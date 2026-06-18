import { Drawer, Space, Tabs, Typography } from 'antd';
import ClassificacaoTag from '../components/ClassificacaoTag';
import StatusTag from '../components/StatusTag';
import type {
  Acao,
  AvaliacoesPorRisco,
  Risco,
  RiscoAvaliacao,
  RiscoVinculo,
  StatusRisco,
  VinculosPorRisco,
} from '../types';
import SecaoAcoes from './secoes/SecaoAcoes';
import SecaoAvaliacoes from './secoes/SecaoAvaliacoes';
import SecaoGeral from './secoes/SecaoGeral';
import SecaoVinculos from './secoes/SecaoVinculos';

const { Text } = Typography;

interface Props {
  risco: Risco | null;
  open: boolean;
  onClose: () => void;
  vinculos: RiscoVinculo[];
  avaliacoes: RiscoAvaliacao[];
  acoes: Acao[];
  todasAcoes: Acao[];
  onStatusChange: (riscoId: string, status: StatusRisco) => void;
  onNovaAvaliacao: (riscoId: string, av: Omit<RiscoAvaliacao, 'id' | 'riscoId' | 'createdAt'>) => void;
  onAddVinculo: (riscoId: string, v: Omit<RiscoVinculo, 'id' | 'riscoId' | 'createdAt'>) => void;
  onRemoveVinculo: (riscoId: string, vinculoId: string) => void;
  onVincularAcao: (riscoId: string, acaoId: string) => void;
  onDesvincularAcao: (riscoId: string, acaoId: string) => void;
}

export default function DrawerRisco({
  risco,
  open,
  onClose,
  vinculos,
  avaliacoes,
  acoes,
  todasAcoes,
  onStatusChange,
  onNovaAvaliacao,
  onAddVinculo,
  onRemoveVinculo,
  onVincularAcao,
  onDesvincularAcao,
}: Props) {
  if (!risco) return null;

  const temOrigem = vinculos.some((v) => v.papel === 'ORIGEM');

  const title = (
    <Space>
      <Text style={{ color: '#9aa3ad', fontFamily: 'monospace', fontSize: 13 }}>{risco.codigo}</Text>
      <ClassificacaoTag classificacao={risco.classificacao} />
      <StatusTag status={risco.status} />
      <Text strong style={{ fontSize: 15 }}>{risco.titulo}</Text>
    </Space>
  );

  return (
    <Drawer
      destroyOnClose={false}
      onClose={onClose}
      open={open}
      placement="right"
      title={title}
      width="82vw"
      styles={{ body: { background: '#f7f8fa', padding: 24 } }}
    >
      <Tabs
        defaultActiveKey="geral"
        items={[
          {
            key: 'geral',
            label: 'Informações',
            children: (
              <SecaoGeral
                risco={risco}
                onStatusChange={(s) => onStatusChange(risco.id, s)}
              />
            ),
          },
          {
            key: 'avaliacoes',
            label: `Avaliações (${avaliacoes.length})`,
            children: (
              <SecaoAvaliacoes
                risco={risco}
                avaliacoes={avaliacoes}
                onNovaAvaliacao={(av) => onNovaAvaliacao(risco.id, av)}
              />
            ),
          },
          {
            key: 'vinculos',
            label: `Vínculos (${vinculos.length})`,
            children: (
              <SecaoVinculos
                vinculos={vinculos}
                temOrigem={temOrigem}
                onAdd={(v) => onAddVinculo(risco.id, v)}
                onRemove={(vid) => onRemoveVinculo(risco.id, vid)}
              />
            ),
          },
          {
            key: 'acoes',
            label: `Ações (${acoes.length})`,
            children: (
              <SecaoAcoes
                acoes={acoes}
                todasAcoes={todasAcoes}
                onVincular={(acaoId) => onVincularAcao(risco.id, acaoId)}
                onDesvincular={(acaoId) => onDesvincularAcao(risco.id, acaoId)}
              />
            ),
          },
        ]}
      />
    </Drawer>
  );
}
