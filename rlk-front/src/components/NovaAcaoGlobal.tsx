import { useState } from 'react';
import {
  Button,
  DatePicker,
  Divider,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Tooltip,
  Typography,
  message
} from 'antd';
import { PlusOutlined, SaveOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';

interface Usuario {
  id: number;
  nome: string;
  email?: string;
}

type NovaAcaoFormValues = {
  empresa_id?: number;
  acao: string;
  objetivo?: string | null;
  prioridade?: number;
  esforco?: number;
  prazo?: Dayjs | null;
  responsavel_id?: number | null;
  tags?: string[];
};

const opcoesNiveis = [
  { value: 1, label: '1 - Muito baixo' },
  { value: 2, label: '2 - Baixo' },
  { value: 3, label: '3 - Médio' },
  { value: 4, label: '4 - Alto' },
  { value: 5, label: '5 - Muito alto' }
];

function NovaAcaoGlobal() {
  const location = useLocation();
  const { empresas, empresaSelecionada } = useEmpresaContext();
  const [aberto, setAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [carregandoUsuarios, setCarregandoUsuarios] = useState(false);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [form] = Form.useForm<NovaAcaoFormValues>();

  async function abrirDrawer() {
    setAberto(true);
    form.resetFields();
    form.setFieldsValue({
      empresa_id: empresaSelecionada ?? undefined,
      prioridade: 3,
      esforco: 3,
      tags: []
    });

    if (usuarios.length) return;
    try {
      setCarregandoUsuarios(true);
      const resp = await api.get('/usuarios');
      setUsuarios(resp.data || []);
    } catch {
      setUsuarios([]);
    } finally {
      setCarregandoUsuarios(false);
    }
  }

  function fecharDrawer() {
    setAberto(false);
    form.resetFields();
  }

  async function handleSubmit(values: NovaAcaoFormValues) {
    setSalvando(true);
    try {
      const payload: Record<string, unknown> = {
        empresa_id: values.empresa_id,
        acao: values.acao.trim(),
        objetivo: values.objetivo?.trim() || null,
        prioridade: values.prioridade ?? 3,
        esforco: values.esforco ?? 3,
        prazo: values.prazo ? values.prazo.format('YYYY-MM-DD') : null,
        responsavel_id: values.responsavel_id ?? null,
        tags: values.tags || [],
        origem: `${location.pathname}${location.search}`,
        origem_typ: 'SISTEMA'
      };

      await api.post('/matriz-acoes', payload);
      message.success('Ação criada com sucesso');
      fecharDrawer();
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao criar ação');
    } finally {
      setSalvando(false);
    }
  }

  const semEmpresa = !empresas.length;

  return (
    <>
      <Tooltip title={semEmpresa ? 'Cadastre uma empresa antes de criar ações' : 'Nova ação'} placement="left">
        <Button
          className="nova-acao-fab"
          type="primary"
          shape="circle"
          size="large"
          icon={<PlusOutlined />}
          onClick={abrirDrawer}
          disabled={semEmpresa}
        />
      </Tooltip>

      <Drawer
        title="Nova ação"
        placement="right"
        width={420}
        open={aberto}
        onClose={fecharDrawer}
        destroyOnClose
        extra={
          <Space>
            <Button onClick={fecharDrawer}>Cancelar</Button>
            <Button type="primary" icon={<SaveOutlined />} loading={salvando} onClick={() => form.submit()}>
              Salvar
            </Button>
          </Space>
        }
      >
        <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
          Criando a partir de: {location.pathname}
        </Typography.Text>

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Empresa"
            name="empresa_id"
            rules={[{ required: true, message: 'Selecione a empresa' }]}
          >
            <Select
              placeholder="Selecione a empresa"
              options={empresas.map((empresa) => ({ value: empresa.id, label: empresa.nome }))}
            />
          </Form.Item>

          <Form.Item label="Ação" name="acao" rules={[{ required: true, message: 'Informe a ação' }]}>
            <Input placeholder="Ex: Mapear dados pessoais tratados" maxLength={255} />
          </Form.Item>

          <Form.Item label="Objetivo" name="objetivo">
            <Input.TextArea rows={3} placeholder="Por que essa ação é necessária?" maxLength={2000} />
          </Form.Item>

          <Form.Item label="Tags" name="tags">
            <Select mode="tags" placeholder="Adicione tags" tokenSeparators={[',', ';']} />
          </Form.Item>

          <Divider orientation="left">Planejamento</Divider>

          <Form.Item label="Prioridade" name="prioridade">
            <Select placeholder="Selecione" options={opcoesNiveis} />
          </Form.Item>

          <Form.Item label="Esforço" name="esforco">
            <Select placeholder="Selecione" options={opcoesNiveis} />
          </Form.Item>

          <Form.Item label="Prazo" name="prazo">
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="Responsável" name="responsavel_id">
            <Select
              placeholder="Selecione (opcional)"
              allowClear
              loading={carregandoUsuarios}
              options={usuarios.map((u) => ({
                value: u.id,
                label: u.email ? `${u.nome} (${u.email})` : u.nome
              }))}
            />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  );
}

export default NovaAcaoGlobal;
