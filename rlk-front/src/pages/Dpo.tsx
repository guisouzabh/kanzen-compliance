import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Descriptions,
  Empty,
  Flex,
  Form,
  Popconfirm,
  Select,
  Skeleton,
  Space,
  Typography,
  message
} from 'antd';
import {
  DeleteOutlined,
  ReloadOutlined,
  SaveOutlined,
  UserSwitchOutlined
} from '@ant-design/icons';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';
import OdinAssistant from '../components/OdinAssistant';

type StatusComite = 'ATIVO' | 'INATIVO';
type PapelComite = 'PRESIDENTE' | 'SECRETARIO' | 'MEMBRO';

interface ComiteDpo {
  id: number;
  empresa_id: number;
  empresa_nome?: string;
  nome: string;
  descricao?: string | null;
  status: StatusComite;
  tipo: 'DPO';
}

interface ComiteMembro {
  id: number;
  comite_id: number;
  usuario_id: number;
  papel: PapelComite;
  ativo: number;
  usuario_nome: string;
  usuario_email: string;
}

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

interface DpoFormValues {
  usuario_id: number;
}

interface ApiErrorLike {
  message?: string;
  response?: {
    status?: number;
    data?: {
      erro?: string;
    };
  };
}

const DPO_REGISTRO_INTERNO = {
  nome: 'DPO',
  descricao: 'Registro interno para vinculo do usuario encarregado de dados.',
  status: 'ATIVO' as StatusComite,
  tipo: 'DPO' as const
};

function normalizarErroApi(error: unknown): ApiErrorLike {
  if (typeof error === 'object' && error !== null) {
    return error as ApiErrorLike;
  }
  return {};
}

function obterMensagemErro(error: unknown, fallback: string) {
  const err = normalizarErroApi(error);
  return err.response?.data?.erro || err.message || fallback;
}

function Dpo() {
  const { empresaSelecionada, empresas } = useEmpresaContext();
  const [carregando, setCarregando] = useState(true);
  const [salvandoDpo, setSalvandoDpo] = useState(false);
  const [bannerOdinFechado, setBannerOdinFechado] = useState(false);
  const [comiteDpo, setComiteDpo] = useState<ComiteDpo | null>(null);
  const [membros, setMembros] = useState<ComiteMembro[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [formDpo] = Form.useForm<DpoFormValues>();

  const membroAtual = membros[0] ?? null;
  const empresaAtual =
    empresas.find((empresa) => empresa.id === empresaSelecionada)?.nome ??
    (empresaSelecionada ? `#${empresaSelecionada}` : null);

  const carregarMembros = useCallback(async (comiteId: number) => {
    const membrosResp = await api.get(`/comites/${comiteId}/membros`);
    setMembros(membrosResp.data || []);
  }, []);

  const buscarComiteDpoAtual = useCallback(async (): Promise<ComiteDpo | null> => {
    if (!empresaSelecionada) return null;

    const response = await api.get('/comites', {
      params: { tipo: 'DPO', empresa_id: empresaSelecionada }
    });
    return (response.data || [])[0] ?? null;
  }, [empresaSelecionada]);

  const carregarTela = useCallback(async (showMessage = false) => {
    if (!empresaSelecionada) {
      setComiteDpo(null);
      setMembros([]);
      setUsuarios([]);
      setCarregando(false);
      return;
    }

    try {
      setCarregando(true);
      const [dpo, usuariosResp] = await Promise.all([
        buscarComiteDpoAtual(),
        api.get('/usuarios')
      ]);

      setComiteDpo(dpo);
      setUsuarios(usuariosResp.data || []);

      if (dpo?.id) {
        await carregarMembros(dpo.id);
      } else {
        setMembros([]);
      }

      if (showMessage) {
        message.success('Dados do DPO atualizados');
      }
    } catch (err) {
      message.error(obterMensagemErro(err, 'Erro ao carregar dados do DPO'));
    } finally {
      setCarregando(false);
    }
  }, [buscarComiteDpoAtual, carregarMembros, empresaSelecionada]);

  async function obterOuCriarRegistroDpo(): Promise<ComiteDpo> {
    if (!empresaSelecionada) {
      throw new Error('Selecione uma empresa para cadastrar o DPO');
    }

    if (comiteDpo?.id) return comiteDpo;

    try {
      const response = await api.post('/comites', {
        ...DPO_REGISTRO_INTERNO,
        empresa_id: empresaSelecionada
      });
      const novoComite = response.data as ComiteDpo;
      setComiteDpo(novoComite);
      return novoComite;
    } catch (err) {
      if (normalizarErroApi(err).response?.status === 409) {
        const dpoExistente = await buscarComiteDpoAtual();
        if (dpoExistente?.id) {
          setComiteDpo(dpoExistente);
          return dpoExistente;
        }
      }
      throw err;
    }
  }

  useEffect(() => {
    carregarTela();
  }, [carregarTela]);

  useEffect(() => {
    if (membroAtual) {
      formDpo.setFieldsValue({ usuario_id: membroAtual.usuario_id });
      return;
    }

    formDpo.resetFields();
  }, [formDpo, membroAtual]);

  async function salvarDpo(values: DpoFormValues) {
    if (!empresaSelecionada) {
      message.warning('Selecione uma empresa para cadastrar o DPO');
      return;
    }

    try {
      setSalvandoDpo(true);
      const registroDpo = await obterOuCriarRegistroDpo();

      if (membroAtual?.usuario_id === values.usuario_id) {
        message.success('DPO já está atualizado');
        return;
      }

      if (membroAtual) {
        await api.delete(`/comites/${registroDpo.id}/membros/${membroAtual.id}`);
      }

      await api.post(`/comites/${registroDpo.id}/membros`, {
        usuario_id: values.usuario_id,
        papel: 'PRESIDENTE'
      });

      message.success(membroAtual ? 'DPO atualizado' : 'DPO cadastrado');
      await carregarMembros(registroDpo.id);
    } catch (err) {
      message.error(obterMensagemErro(err, 'Erro ao salvar DPO'));
    } finally {
      setSalvandoDpo(false);
    }
  }

  async function removerDpo() {
    if (!comiteDpo?.id || !membroAtual) return;

    try {
      setSalvandoDpo(true);
      await api.delete(`/comites/${comiteDpo.id}/membros/${membroAtual.id}`);
      setMembros([]);
      formDpo.resetFields();
      message.success('DPO removido');
    } catch (err) {
      message.error(obterMensagemErro(err, 'Erro ao remover DPO'));
    } finally {
      setSalvandoDpo(false);
    }
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      {!bannerOdinFechado ? (
        <OdinAssistant
          variant="banner"
          onDismissBanner={() => setBannerOdinFechado(true)}
          context={{
            tela: 'governanca-dpo',
            empresaSelecionadaId: empresaSelecionada ?? null,
            comiteDpoId: comiteDpo?.id ?? null
          }}
        />
      ) : null}

      <Flex align="center" justify="space-between" gap="middle" wrap>
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            DPO
          </Typography.Title>
          <Typography.Text type="secondary">
            Cadastre o usuário responsável por atuar como DPO da empresa selecionada.
            {empresaAtual
              ? ` Empresa selecionada: ${empresaAtual}.`
              : ' Selecione uma empresa no topo para continuar.'}
          </Typography.Text>
        </div>
        <Space>
          {bannerOdinFechado ? (
            <OdinAssistant
              variant="compact"
              context={{
                tela: 'governanca-dpo',
                empresaSelecionadaId: empresaSelecionada ?? null,
                comiteDpoId: comiteDpo?.id ?? null
              }}
            />
          ) : null}
          <Button icon={<ReloadOutlined />} onClick={() => carregarTela(true)} />
        </Space>
      </Flex>

      <Card
        title={
          <Space>
            <UserSwitchOutlined />
            <span>Cadastro do DPO</span>
          </Space>
        }
      >
        {carregando ? (
          <Skeleton active />
        ) : (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {membroAtual ? (
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="Nome">{membroAtual.usuario_nome}</Descriptions.Item>
                <Descriptions.Item label="Email">{membroAtual.usuario_email}</Descriptions.Item>
              </Descriptions>
            ) : (
              <Empty
                description={
                  empresaSelecionada
                    ? 'Nenhum DPO cadastrado para esta empresa'
                    : 'Selecione uma empresa para cadastrar o DPO'
                }
              />
            )}

            <Form<DpoFormValues> form={formDpo} layout="vertical" onFinish={salvarDpo}>
              <Form.Item
                label="Usuário DPO"
                name="usuario_id"
                rules={[{ required: true, message: 'Selecione o usuário DPO' }]}
              >
                <Select
                  showSearch
                  optionFilterProp="label"
                  placeholder="Selecione um usuário"
                  disabled={!empresaSelecionada || usuarios.length === 0}
                  options={usuarios.map((usuario) => ({
                    value: usuario.id,
                    label: `${usuario.nome} (${usuario.email})`
                  }))}
                />
              </Form.Item>

              <Space wrap>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={salvandoDpo}
                  disabled={!empresaSelecionada || usuarios.length === 0}
                >
                  Salvar DPO
                </Button>
                <Popconfirm
                  title="Remover DPO?"
                  description="O usuário deixará de ser o DPO da empresa selecionada."
                  okText="Remover"
                  cancelText="Cancelar"
                  okButtonProps={{ danger: true }}
                  onConfirm={removerDpo}
                  disabled={!membroAtual}
                >
                  <Button danger icon={<DeleteOutlined />} disabled={!membroAtual || salvandoDpo}>
                    Remover DPO
                  </Button>
                </Popconfirm>
              </Space>
            </Form>
          </Space>
        )}
      </Card>
    </Space>
  );
}

export default Dpo;
