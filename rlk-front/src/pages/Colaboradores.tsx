import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  App, Button, Card, Flex, Form, Input, Modal, Popconfirm,
  Select, Space, Spin, Table, Tag, Typography
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';

interface Colaborador {
  id: number;
  nome: string;
  email: string;
  cpf: string | null;
  data_nascimento: string | null;
  identificador: string | null;
  cargo: string | null;
  empresa_id: number;
  empresa_nome: string;
  ativo: number;
}

interface Empresa {
  id: number;
  nome: string;
}

export default function Colaboradores() {
  const { message } = App.useApp();
  const { empresaSelecionada: empresaId } = useEmpresaContext();

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Colaborador | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [filtroTexto, setFiltroTexto] = useState('');
  const [form] = Form.useForm();

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (empresaId) params.empresa_id = empresaId;
      const res = await api.get('/colaboradores', { params });
      setColaboradores(res.data);
    } catch {
      message.error('Erro ao carregar colaboradores');
    } finally {
      setLoading(false);
    }
  }, [empresaId, message]);

  useEffect(() => {
    carregar();
    api.get('/empresas').then((r) => setEmpresas(r.data)).catch(() => {});
  }, [carregar]);

  const abrir = (c?: Colaborador) => {
    setEditando(c ?? null);
    form.resetFields();
    if (c) form.setFieldsValue(c);
    setModalAberto(true);
  };

  const salvar = async (valores: any) => {
    setSalvando(true);
    try {
      if (editando) {
        await api.put(`/colaboradores/${editando.id}`, valores);
        message.success('Colaborador atualizado');
      } else {
        await api.post('/colaboradores', valores);
        message.success('Colaborador criado');
      }
      setModalAberto(false);
      carregar();
    } catch {
      message.error('Erro ao salvar colaborador');
    } finally {
      setSalvando(false);
    }
  };

  const deletar = async (id: number) => {
    try {
      await api.delete(`/colaboradores/${id}`);
      message.success('Colaborador removido');
      carregar();
    } catch {
      message.error('Erro ao remover colaborador');
    }
  };

  const colunas = [
    { title: 'Nome', dataIndex: 'nome' },
    { title: 'E-mail', dataIndex: 'email' },
    { title: 'Empresa', dataIndex: 'empresa_nome' },
    { title: 'Cargo', dataIndex: 'cargo', render: (v: any) => v ?? '—' },
    { title: 'Identificador', dataIndex: 'identificador', render: (v: any) => v ?? '—' },
    { title: 'Ativo', dataIndex: 'ativo', render: (v: number) => <Tag color={v ? 'success' : 'default'}>{v ? 'Sim' : 'Não'}</Tag> },
    {
      title: '',
      render: (_: any, r: Colaborador) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => abrir(r)} />
          <Popconfirm title="Remover colaborador?" onConfirm={() => deletar(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];
  const colaboradoresFiltrados = useMemo(() => {
    const termo = filtroTexto.trim().toLowerCase();
    if (!termo) return colaboradores;
    return colaboradores.filter((colaborador) =>
      [colaborador.nome, colaborador.email, colaborador.empresa_nome, colaborador.cargo, colaborador.identificador]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(termo))
    );
  }, [colaboradores, filtroTexto]);

  return (
    <Space direction="vertical" size="middle" className="bo-page">
      <div className="bo-page-header">
        <div>
          <Typography.Title level={4} className="bo-page-title">
            Colaboradores
          </Typography.Title>
          <Typography.Text type="secondary" className="bo-page-subtitle">
            Gerencie colaboradores vinculados às empresas do tenant.
          </Typography.Text>
        </div>
        <div className="bo-page-actions">
          <Button icon={<ReloadOutlined />} onClick={carregar} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => abrir()}>
            Novo Colaborador
          </Button>
        </div>
      </div>

      <Card className="bo-section-card" title="Colaboradores cadastrados">
        <Spin spinning={loading}>
          <Flex justify="space-between" align="center" gap={8} wrap className="bo-filter-row">
            <Input
              allowClear
              value={filtroTexto}
              onChange={(event) => setFiltroTexto(event.target.value)}
              placeholder="Buscar por nome, e-mail, empresa ou cargo"
              prefix={<SearchOutlined />}
              style={{ width: 340, maxWidth: '100%' }}
            />
            <Tag color="blue">{colaboradoresFiltrados.length} registros</Tag>
          </Flex>
          <Table
            dataSource={colaboradoresFiltrados}
            columns={colunas}
            rowKey="id"
            size="small"
            pagination={{ pageSize: 12, showSizeChanger: false }}
          />
        </Spin>
      </Card>

      <Modal
        title={editando ? 'Editar Colaborador' : 'Novo Colaborador'}
        open={modalAberto}
        onCancel={() => { setModalAberto(false); setEditando(null); }}
        onOk={() => form.submit()}
        confirmLoading={salvando}
        width={560}
      >
        <Form form={form} layout="vertical" onFinish={salvar} style={{ marginTop: 16 }}>
          <Form.Item name="empresa_id" label="Empresa" rules={[{ required: true }]}>
            <Select
              showSearch
              filterOption={(input, opt) => (opt?.label as string ?? '').toLowerCase().includes(input.toLowerCase())}
              options={empresas.map((e) => ({ value: e.id, label: e.nome }))}
            />
          </Form.Item>
          <Flex gap={12} wrap>
            <div style={{ flex: '1 1 220px' }}>
              <Form.Item name="nome" label="Nome" rules={[{ required: true }]}><Input /></Form.Item>
            </div>
            <div style={{ flex: '1 1 220px' }}>
              <Form.Item name="email" label="E-mail" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
            </div>
          </Flex>
          <Flex gap={12} wrap>
            <div style={{ flex: '1 1 220px' }}>
              <Form.Item name="cpf" label="CPF"><Input /></Form.Item>
            </div>
            <div style={{ flex: '1 1 220px' }}>
              <Form.Item name="data_nascimento" label="Data de nascimento"><Input type="date" /></Form.Item>
            </div>
          </Flex>
          <Flex gap={12} wrap>
            <div style={{ flex: '1 1 220px' }}>
              <Form.Item name="identificador" label="Identificador (matrícula etc.)"><Input /></Form.Item>
            </div>
            <div style={{ flex: '1 1 220px' }}>
              <Form.Item name="cargo" label="Cargo"><Input /></Form.Item>
            </div>
          </Flex>
          <Form.Item name="ativo" label="Ativo" initialValue={1}>
            <Select options={[{ value: 1, label: 'Sim' }, { value: 0, label: 'Não' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
