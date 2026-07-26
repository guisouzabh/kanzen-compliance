import { useEffect, useState } from 'react';
import { Button, Card, Checkbox, DatePicker, Empty, Input, Popconfirm, Select, Space, Tag, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import api from '../services/api';

type AtividadeStatus = 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';

interface Atividade {
  id: number;
  titulo: string;
  status: AtividadeStatus;
  problema?: boolean;
  responsavel_id?: number | null;
  responsavel_nome?: string | null;
  prazo?: string | null;
}

interface Usuario {
  id: number;
  nome: string;
}

const proximoStatus: Record<AtividadeStatus, AtividadeStatus> = {
  PLANEJADA: 'CONCLUIDA',
  EM_ANDAMENTO: 'CONCLUIDA',
  CONCLUIDA: 'PLANEJADA',
  IMPEDIDA: 'CONCLUIDA'
};

function AtividadesAcao({ acaoId, usuarios }: { acaoId: number; usuarios: Usuario[] }) {
  const [atividades, setAtividades] = useState<Atividade[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novoResponsavel, setNovoResponsavel] = useState<number | undefined>();
  const [novoPrazo, setNovoPrazo] = useState<Dayjs | null>(null);
  const [novoProblema, setNovoProblema] = useState(false);

  async function carregar() {
    setCarregando(true);
    try {
      const resp = await api.get(`/matriz-acoes/${acaoId}/atividades`);
      setAtividades(resp.data || []);
    } catch {
      message.error('Erro ao carregar atividades');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acaoId]);

  async function criar() {
    if (!novoTitulo.trim()) return;
    try {
      await api.post(`/matriz-acoes/${acaoId}/atividades`, {
        titulo: novoTitulo.trim(),
        responsavel_id: novoResponsavel ?? null,
        prazo: novoPrazo ? novoPrazo.format('YYYY-MM-DD') : null,
        problema: novoProblema
      });
      setNovoTitulo('');
      setNovoResponsavel(undefined);
      setNovoPrazo(null);
      setNovoProblema(false);
      await carregar();
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao criar atividade');
    }
  }

  async function alternarStatus(atividade: Atividade) {
    try {
      await api.put(`/matriz-acoes/${acaoId}/atividades/${atividade.id}`, {
        titulo: atividade.titulo,
        responsavel_id: atividade.responsavel_id ?? null,
        status: proximoStatus[atividade.status],
        prazo: atividade.prazo ?? null,
        problema: Boolean(atividade.problema)
      });
      await carregar();
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao atualizar atividade');
    }
  }

  async function alternarProblema(atividade: Atividade) {
    try {
      await api.put(`/matriz-acoes/${acaoId}/atividades/${atividade.id}`, {
        titulo: atividade.titulo,
        responsavel_id: atividade.responsavel_id ?? null,
        status: atividade.status,
        prazo: atividade.prazo ?? null,
        problema: !atividade.problema
      });
      await carregar();
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao atualizar atividade');
    }
  }

  async function excluir(id: number) {
    try {
      await api.delete(`/matriz-acoes/${acaoId}/atividades/${id}`);
      await carregar();
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao excluir atividade');
    }
  }

  return (
    <div style={{ marginTop: 8 }}>
      <Typography.Text strong>Atividades</Typography.Text>
      <Space direction="vertical" style={{ width: '100%', marginTop: 8, marginBottom: 8 }} size={8}>
        <Input
          placeholder="Nova atividade"
          value={novoTitulo}
          onChange={(e) => setNovoTitulo(e.target.value)}
          onPressEnter={criar}
        />
        <Space.Compact style={{ width: '100%' }}>
          <Select
            allowClear
            placeholder="Responsável"
            style={{ width: '55%' }}
            value={novoResponsavel}
            onChange={setNovoResponsavel}
            options={usuarios.map((u) => ({ value: u.id, label: u.nome }))}
          />
          <DatePicker
            placeholder="Data"
            style={{ width: '45%' }}
            format="DD/MM/YYYY"
            value={novoPrazo}
            onChange={setNovoPrazo}
          />
        </Space.Compact>
        <Checkbox checked={novoProblema} onChange={(e) => setNovoProblema(e.target.checked)}>
          Problema
        </Checkbox>
        <Button icon={<PlusOutlined />} onClick={criar} block>
          Adicionar
        </Button>
      </Space>

      {carregando ? null : atividades.length === 0 ? (
        <Empty description="Nenhuma atividade" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <Space direction="vertical" style={{ width: '100%' }}>
          {atividades.map((atividade) => (
            <Card
              key={atividade.id}
              size="small"
              style={{ background: atividade.status === 'CONCLUIDA' ? '#f6ffed' : undefined }}
              title={
                <Typography.Text ellipsis={{ tooltip: atividade.titulo }} style={{ maxWidth: '100%' }}>
                  {atividade.titulo}
                </Typography.Text>
              }
              extra={
                <Space>
                  <Tag
                    color={atividade.status === 'CONCLUIDA' ? 'green' : 'orange'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => alternarStatus(atividade)}
                  >
                    {atividade.status}
                  </Tag>
                  <Tag
                    color={atividade.problema ? 'red' : 'default'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => alternarProblema(atividade)}
                  >
                    Problema
                  </Tag>
                  <Popconfirm title="Excluir atividade?" onConfirm={() => excluir(atividade.id)}>
                    <Button icon={<DeleteOutlined />} size="small" danger />
                  </Popconfirm>
                </Space>
              }
            >
              <Space size={8} wrap>
                <Typography.Text type="secondary">
                  {atividade.responsavel_nome || 'Sem responsável'}
                </Typography.Text>
                <Typography.Text type="secondary">
                  {atividade.prazo ? dayjs(atividade.prazo).format('DD/MM/YYYY') : 'Sem data'}
                </Typography.Text>
              </Space>
            </Card>
          ))}
        </Space>
      )}
    </div>
  );
}

export default AtividadesAcao;
