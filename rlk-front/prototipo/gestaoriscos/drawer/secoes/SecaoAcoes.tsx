import { Alert, Button, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import type { Acao, StatusAcao } from '../../types';

const { Text, Title } = Typography;

const STATUS_ACAO_CFG: Record<StatusAcao, { color: string; label: string }> = {
  PENDENTE: { color: 'default', label: 'Pendente' },
  EM_ANDAMENTO: { color: 'processing', label: 'Em andamento' },
  CONCLUIDA: { color: 'success', label: 'Concluída' },
  CANCELADA: { color: 'error', label: 'Cancelada' },
};

function isAtiva(status: StatusAcao): boolean {
  return status === 'PENDENTE' || status === 'EM_ANDAMENTO';
}

interface Props {
  acoes: Acao[];
  todasAcoes: Acao[];
  onVincular: (acaoId: string) => void;
  onDesvincular: (acaoId: string) => void;
}

export default function SecaoAcoes({ acoes, todasAcoes, onVincular, onDesvincular }: Props) {
  const [modalAberto, setModalAberto] = useState(false);
  const [acaoSelecionada, setAcaoSelecionada] = useState<string | undefined>();

  const ativas = acoes.filter((a) => isAtiva(a.status));
  const precisaReavaliar = ativas.length === 0 && acoes.length > 0;
  const semNenhumaAcao = acoes.length === 0;

  const vinculadasIds = new Set(acoes.map((a) => a.id));
  const disponiveis = todasAcoes.filter((a) => !vinculadasIds.has(a.id));

  function handleVincular() {
    if (acaoSelecionada) {
      onVincular(acaoSelecionada);
      setAcaoSelecionada(undefined);
      setModalAberto(false);
    }
  }

  const columns = [
    {
      title: 'Ação',
      key: 'titulo',
      render: (_: unknown, a: Acao) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontSize: 11, color: '#9aa3ad', fontFamily: 'monospace' }}>{a.codigo}</Text>
          <Text strong style={{ fontSize: 13 }}>{a.titulo}</Text>
          <Text style={{ fontSize: 11, color: '#9aa3ad' }}>{a.plano}</Text>
        </Space>
      ),
    },
    {
      title: 'Responsável',
      dataIndex: 'responsavel',
      key: 'responsavel',
      width: 140,
      render: (v: string) => <Text style={{ fontSize: 12 }}>{v}</Text>,
    },
    {
      title: 'Prazo',
      dataIndex: 'prazo',
      key: 'prazo',
      width: 100,
      render: (v: string) => <Text style={{ fontSize: 12 }}>{v}</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (s: StatusAcao) => (
        <Tag color={STATUS_ACAO_CFG[s].color}>{STATUS_ACAO_CFG[s].label}</Tag>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 80,
      render: (_: unknown, a: Acao) => (
        <Button danger size="small" type="text" onClick={() => onDesvincular(a.id)}>
          Desvincular
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Title level={5} style={{ margin: 0 }}>Ações de tratamento</Title>
          {precisaReavaliar && (
            <Tag color="warning" style={{ fontWeight: 600 }}>Precisa reavaliar</Tag>
          )}
        </div>
        <Button type="primary" onClick={() => setModalAberto(true)}>
          Vincular ação
        </Button>
      </div>

      {precisaReavaliar && (
        <Alert
          style={{ marginBottom: 16 }}
          type="warning"
          showIcon
          message="Este risco não possui ações ativas"
          description="Todas as ações vinculadas foram concluídas ou canceladas. Vincule novas ações ou registre uma nova avaliação para atualizar a situação do risco."
        />
      )}

      {semNenhumaAcao ? (
        <Alert
          type="info"
          showIcon
          message="Nenhuma ação vinculada"
          description="Vincule ações existentes do módulo de planos de ação para tratar este risco."
        />
      ) : (
        <Table
          columns={columns}
          dataSource={acoes}
          pagination={false}
          rowKey="id"
          size="small"
          rowClassName={(a) => (!isAtiva(a.status) ? 'ant-table-row-disabled' : '')}
        />
      )}

      <Modal
        destroyOnClose
        okText="Vincular"
        cancelText="Cancelar"
        onCancel={() => setModalAberto(false)}
        onOk={handleVincular}
        okButtonProps={{ disabled: !acaoSelecionada }}
        open={modalAberto}
        title="Vincular ação de tratamento"
        width={480}
      >
        <Text style={{ display: 'block', marginBottom: 12, color: '#5a6470', fontSize: 13 }}>
          Selecione uma ação já existente nos planos de ação. A ação permanece vinculada ao seu plano original.
        </Text>
        <Select
          placeholder="Buscar ação pelo código ou título..."
          showSearch
          style={{ width: '100%' }}
          value={acaoSelecionada}
          onChange={setAcaoSelecionada}
          filterOption={(input, option) =>
            ((option?.label as string) ?? '').toLowerCase().includes(input.toLowerCase())
          }
          options={disponiveis.map((a) => ({
            value: a.id,
            label: `${a.codigo} — ${a.titulo}`,
          }))}
        />
      </Modal>
    </div>
  );
}
