import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message
} from 'antd';
import {
  ReloadOutlined,
  SaveOutlined,
  UserAddOutlined,
  MailOutlined,
  ApartmentOutlined,
  ClusterOutlined,
  SearchOutlined
} from '@ant-design/icons';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';

interface Area {
  id: number;
  nome: string;
  empresa_id: number;
  empresa_nome?: string;
}

interface Usuario {
  id: number;
  nome: string;
  email: string;
  empresa_id?: number | null;
  area_id?: number | null;
  role?: 'GESTOR' | 'COLABORADOR' | 'USUARIO_TAREFA';
}

interface UsuarioFormValues {
  nome: string;
  email: string;
  senha: string;
  empresa_id?: number | null;
  area_id?: number | null;
  role?: 'GESTOR' | 'COLABORADOR' | 'USUARIO_TAREFA';
}

function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalAberta, setModalAberta] = useState(false);
  const [filtroTexto, setFiltroTexto] = useState('');
  const [form] = Form.useForm<UsuarioFormValues>();
  const { empresas, empresaSelecionada } = useEmpresaContext();

  const empresaIdFormulario = Form.useWatch('empresa_id', form);
  const empresaFiltro = empresaIdFormulario ?? empresaSelecionada;

  const areasFiltradas = useMemo(() => {
    if (!empresaFiltro) return [];
    return areas.filter((a) => a.empresa_id === empresaFiltro);
  }, [areas, empresaFiltro]);

  const usuariosFiltrados = useMemo(() => {
    if (!empresaSelecionada) return [];
    return usuarios.filter(
      (usuario) => usuario.empresa_id === empresaSelecionada || usuario.empresa_id == null
    );
  }, [usuarios, empresaSelecionada]);
  const usuariosVisiveis = useMemo(() => {
    const termo = filtroTexto.trim().toLowerCase();
    if (!termo) return usuariosFiltrados;
    return usuariosFiltrados.filter((usuario) =>
      [usuario.nome, usuario.email, usuario.role]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(termo))
    );
  }, [filtroTexto, usuariosFiltrados]);

  async function carregarAreas() {
    const areasResp = await api.get('/areas');
    setAreas(areasResp.data || []);
  }

  async function carregarUsuarios(showMessage = false) {
    try {
      setCarregando(true);
      await carregarAreas();
      const response = await api.get('/usuarios');
      setUsuarios(response.data || []);
      if (showMessage) message.success('Usuários atualizados');
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao carregar usuários');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarUsuarios();
  }, []);

  function abrirModal() {
    form.resetFields();
    if (empresaSelecionada) {
      form.setFieldsValue({ empresa_id: empresaSelecionada });
    }
    setModalAberta(true);
  }

  function fecharModal() {
    form.resetFields();
    setModalAberta(false);
  }

  async function handleSubmit(values: UsuarioFormValues) {
    setSalvando(true);
    try {
      await api.post('/usuarios', {
        ...values,
        empresa_id: values.empresa_id || null,
        area_id: values.area_id || null,
        role: values.role || 'COLABORADOR'
      });
      message.success('Usuário criado');
      fecharModal();
      carregarUsuarios();
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao criar usuário');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Space direction="vertical" size="middle" className="bo-page">
      <div className="bo-page-header">
        <div>
          <Typography.Title level={4} className="bo-page-title">
            Usuários
          </Typography.Title>
          <Typography.Text type="secondary" className="bo-page-subtitle">
            Cadastre usuários do tenant e vincule opcionalmente a uma empresa ou área.
          </Typography.Text>
        </div>
        <div className="bo-page-actions">
          <Button icon={<ReloadOutlined />} onClick={() => carregarUsuarios(true)} />
          <Button type="primary" icon={<UserAddOutlined />} onClick={abrirModal}>
            Novo usuário
          </Button>
        </div>
      </div>

      <Card className="bo-section-card" title="Usuários cadastrados">
        {carregando ? (
          <Skeleton active />
        ) : usuariosVisiveis.length === 0 ? (
          <Empty description="Nenhum usuário cadastrado" />
        ) : (
          <>
            <Flex justify="space-between" align="center" gap={8} wrap className="bo-filter-row">
              <Input
                allowClear
                value={filtroTexto}
                onChange={(event) => setFiltroTexto(event.target.value)}
                placeholder="Buscar por nome, e-mail ou perfil"
                prefix={<SearchOutlined />}
                style={{ width: 340, maxWidth: '100%' }}
              />
              <Tag color="blue">{usuariosVisiveis.length} registros</Tag>
            </Flex>

            <Table
              rowKey="id"
              dataSource={usuariosVisiveis}
              pagination={{ pageSize: 12, showSizeChanger: false }}
              size="small"
              columns={[
                { title: 'ID', dataIndex: 'id', width: 80 },
                { title: 'Nome', dataIndex: 'nome' },
                { title: 'Email', dataIndex: 'email' },
                {
                  title: 'Empresa',
                  dataIndex: 'empresa_id',
                  render: (value: number | null | undefined) => {
                    if (!value) return <Typography.Text type="secondary">—</Typography.Text>;
                    const empresa = empresas.find((e) => e.id === value);
                    return (
                      <Space>
                        <Tag color="blue">{empresa?.nome || 'Empresa'}</Tag>
                        <Typography.Text type="secondary">#{value}</Typography.Text>
                      </Space>
                    );
                  }
                },
                {
                  title: 'Área',
                  dataIndex: 'area_id',
                  render: (value: number | null | undefined) => {
                    if (!value) return <Typography.Text type="secondary">—</Typography.Text>;
                    const area = areas.find((a) => a.id === value);
                    return (
                      <Space>
                        <Tag color="magenta">{area?.nome || 'Área'}</Tag>
                        <Typography.Text type="secondary">#{value}</Typography.Text>
                      </Space>
                    );
                  }
                },
                {
                  title: 'Perfil',
                  dataIndex: 'role',
                  render: (value?: Usuario['role']) => (
                    <Tag color={value === 'GESTOR' ? 'green' : value === 'USUARIO_TAREFA' ? 'gold' : 'blue'}>
                      {value || 'COLABORADOR'}
                    </Tag>
                  )
                }
              ]}
            />
          </>
        )}
      </Card>

      <Modal
        title={
          <Space>
            <Tag color="green">Novo</Tag>
            <span>Cadastrar usuário</span>
          </Space>
        }
        open={modalAberta}
        onCancel={fecharModal}
        okText="Salvar usuário"
        cancelText="Cancelar"
        okButtonProps={{ icon: <SaveOutlined />, loading: salvando }}
        onOk={() => form.submit()}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ role: 'COLABORADOR' }}>
          <Form.Item
            label="Nome"
            name="nome"
            rules={[{ required: true, message: 'Informe o nome' }]}
          >
            <Input placeholder="Nome do usuário" prefix={<UserAddOutlined />} />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, type: 'email', message: 'Informe um email válido' }]}
          >
            <Input placeholder="usuario@empresa.com" prefix={<MailOutlined />} />
          </Form.Item>

          <Form.Item
            label="Senha"
            name="senha"
            rules={[{ required: true, min: 6, message: 'Senha mínima de 6 caracteres' }]}
          >
            <Input.Password placeholder="Senha" />
          </Form.Item>

          <Form.Item
            label="Perfil"
            name="role"
            rules={[{ required: true, message: 'Selecione o perfil' }]}
          >
            <Select
              options={[
                { value: 'GESTOR', label: 'Gestor' },
                { value: 'COLABORADOR', label: 'Colaborador' },
                { value: 'USUARIO_TAREFA', label: 'Usuário tarefa' }
              ]}
            />
          </Form.Item>

          <Form.Item label="Empresa" name="empresa_id">
            <Select
              allowClear
              placeholder="Opcional"
              onChange={() => {
                // limpa área se empresa mudar para evitar inconsistência
                form.setFieldValue('area_id', undefined);
              }}
              options={empresas.map((e) => ({ value: e.id, label: e.nome, icon: <ApartmentOutlined /> }))}
            />
          </Form.Item>

          <Form.Item label="Área" name="area_id">
            <Select
              allowClear
              placeholder="Opcional"
              options={areasFiltradas.map((a) => ({
                value: a.id,
                label: a.nome,
                icon: <ClusterOutlined />
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}

export default Usuarios;
