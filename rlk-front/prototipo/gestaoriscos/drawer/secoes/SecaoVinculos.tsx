import { Button, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import type { EntidadeTipo, PapelVinculo, RiscoVinculo } from '../../types';

const { Text, Title } = Typography;

const PAPEL_CFG: Record<PapelVinculo, { color: string; label: string }> = {
  ORIGEM: { color: 'blue', label: 'Origem' },
  AFETADO: { color: 'red', label: 'Afetado' },
  RELACIONADO: { color: 'default', label: 'Relacionado' },
};

const ENTIDADE_LABELS: Record<EntidadeTipo, string> = {
  INVENTARIO_DADO: 'Item de inventário',
  REQUISITO: 'Requisito legal',
  TERCEIRO: 'Terceiro',
  PROCESSO: 'Processo',
  DOCUMENTO_EMPRESA: 'Documento',
  AUDITORIA_ITEM: 'Achado de auditoria',
  MANUAL: 'Manual',
};

interface NovoVinculo {
  entidadeTipo: EntidadeTipo;
  entidadeLabel: string;
  papel: PapelVinculo;
}

interface Props {
  vinculos: RiscoVinculo[];
  onAdd: (v: Omit<RiscoVinculo, 'id' | 'riscoId' | 'createdAt'>) => void;
  onRemove: (id: string) => void;
  temOrigem: boolean;
}

export default function SecaoVinculos({ vinculos, onAdd, onRemove, temOrigem }: Props) {
  const [modalAberto, setModalAberto] = useState(false);
  const [tipo, setTipo] = useState<EntidadeTipo>('MANUAL');
  const [papel, setPapel] = useState<PapelVinculo>('RELACIONADO');
  const [label, setLabel] = useState('');

  function handleAdd() {
    if (!label.trim()) return;
    onAdd({
      entidadeTipo: tipo,
      entidadeId: tipo === 'MANUAL' ? null : `id-novo-${Date.now()}`,
      entidadeLabel: label.trim(),
      papel,
    });
    setLabel('');
    setTipo('MANUAL');
    setPapel('RELACIONADO');
    setModalAberto(false);
  }

  const columns = [
    {
      title: 'Entidade',
      dataIndex: 'entidadeLabel',
      key: 'entidadeLabel',
      render: (v: string, row: RiscoVinculo) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontSize: 13 }}>{v}</Text>
          <Text style={{ color: '#9aa3ad', fontSize: 11 }}>{ENTIDADE_LABELS[row.entidadeTipo]}</Text>
        </Space>
      ),
    },
    {
      title: 'Papel',
      dataIndex: 'papel',
      key: 'papel',
      width: 120,
      render: (p: PapelVinculo) => (
        <Tag color={PAPEL_CFG[p].color}>{PAPEL_CFG[p].label}</Tag>
      ),
    },
    {
      title: 'Adicionado em',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (v: string) => <Text style={{ fontSize: 12, color: '#9aa3ad' }}>{v.slice(0, 10)}</Text>,
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_: unknown, row: RiscoVinculo) =>
        row.papel !== 'ORIGEM' ? (
          <Button
            danger
            size="small"
            type="text"
            onClick={() => onRemove(row.id)}
          >
            Remover
          </Button>
        ) : (
          <Text style={{ color: '#bbb', fontSize: 11 }}>—</Text>
        ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>Entidades vinculadas</Title>
        <Button type="primary" onClick={() => setModalAberto(true)}>
          Adicionar vínculo
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={vinculos}
        pagination={false}
        rowKey="id"
        size="small"
      />

      <Modal
        destroyOnClose
        okText="Adicionar"
        cancelText="Cancelar"
        onCancel={() => setModalAberto(false)}
        onOk={handleAdd}
        open={modalAberto}
        title="Adicionar vínculo"
        width={440}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Text style={{ color: '#5a6470', display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              TIPO DE ENTIDADE
            </Text>
            <Select
              style={{ width: '100%' }}
              value={tipo}
              onChange={setTipo}
              options={Object.entries(ENTIDADE_LABELS).map(([k, v]) => ({ value: k, label: v }))}
            />
          </div>
          <div>
            <Text style={{ color: '#5a6470', display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              PAPEL
            </Text>
            <Select
              style={{ width: '100%' }}
              value={papel}
              onChange={setPapel}
              options={([
                !temOrigem && { value: 'ORIGEM', label: 'Origem (obrigatório, único por risco)' },
                { value: 'AFETADO', label: 'Afetado' },
                { value: 'RELACIONADO', label: 'Relacionado' },
              ] as (false | { value: string; label: string })[]).filter(Boolean)}
            />
          </div>
          <div>
            <Text style={{ color: '#5a6470', display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              DESCRIÇÃO / NOME DA ENTIDADE
            </Text>
            <input
              placeholder="Ex: LGPD Art. 33 — Transferência Internacional"
              style={{ border: '1px solid #d9d9d9', borderRadius: 6, padding: '6px 10px', width: '100%', fontSize: 12 }}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
