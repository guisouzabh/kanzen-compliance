import { useMemo, useState } from 'react';
import { Button, Card, Col, Form, Input, Modal, Row, Select, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DatabaseOutlined, PlusOutlined, SyncOutlined, TeamOutlined } from '@ant-design/icons';
import { MetricCard } from '../components/MetricCard';
import { colors, monoFont } from '../theme/tokens';
import type { OrigemColeta, OrigemDado } from '../types';

const { Paragraph, Text, Title } = Typography;

const tipoOptions: Array<{ value: OrigemDado; label: string }> = [
  { value: 'TITULAR', label: 'Titular' },
  { value: 'SISTEMA', label: 'Sistema' },
  { value: 'EXTERNA', label: 'Fonte externa' },
  { value: 'TERCEIRO', label: 'Terceiro/operador' },
];

interface CadastroOrigensColetaProps {
  origens: OrigemColeta[];
  onChange: (origens: OrigemColeta[]) => void;
}

type OrigemFormValues = Omit<OrigemColeta, 'id' | 'padrao'>;

export function CadastroOrigensColeta({ origens, onChange }: CadastroOrigensColetaProps) {
  const [modalAberta, setModalAberta] = useState(false);
  const [form] = Form.useForm<OrigemFormValues>();

  const metrics = useMemo(
    () => ({
      total: origens.length,
      titulares: origens.filter((origem) => origem.tipo === 'TITULAR').length,
      sistemas: origens.filter((origem) => origem.tipo === 'SISTEMA').length,
      terceiros: origens.filter((origem) => origem.tipo === 'TERCEIRO').length,
    }),
    [origens],
  );

  const columns: ColumnsType<OrigemColeta> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 190,
      render: (id: string) => <Text style={{ color: colors.textMuted, fontFamily: monoFont }}>{id}</Text>,
    },
    {
      title: 'Origem/coleta',
      dataIndex: 'nome',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ color: colors.textPrimary }}>
            {record.nome}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>{record.formaColeta}</Text>
        </Space>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'tipo',
      width: 160,
      render: (tipo: OrigemDado) => <Tag>{tipoOptions.find((item) => item.value === tipo)?.label ?? tipo}</Tag>,
    },
    {
      title: 'Fonte',
      dataIndex: 'fonte',
      width: 240,
    },
    {
      title: 'Responsável',
      dataIndex: 'responsavel',
      width: 190,
    },
  ];

  const handleSubmit = (values: OrigemFormValues) => {
    const novaOrigem: OrigemColeta = {
      ...values,
      id: `origem-custom-${Date.now()}`,
      padrao: false,
    };
    onChange([...origens, novaOrigem]);
    setModalAberta(false);
    form.resetFields();
    message.success('Origem/coleta cadastrada no protótipo.');
  };

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div style={{ alignItems: 'flex-start', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <Title level={2} style={{ color: colors.textPrimary, margin: 0 }}>
            Origens e Coletas
          </Title>
          <Paragraph style={{ color: colors.textSecondary, margin: '8px 0 0', maxWidth: 780 }}>
            Cadastro auxiliar usado antes do preenchimento dos processos. Os processos referenciam estas origens para
            manter padronização, rastreabilidade e governança operacional.
          </Paragraph>
        </div>
        <Button icon={<PlusOutlined />} onClick={() => setModalAberta(true)} type="primary">
          Nova origem/coleta
        </Button>
      </div>

      <Row gutter={12}>
        <Col span={6}>
          <MetricCard icon={<DatabaseOutlined />} label="Origens cadastradas" value={metrics.total} />
        </Col>
        <Col span={6}>
          <MetricCard icon={<TeamOutlined />} label="Titular" value={metrics.titulares} />
        </Col>
        <Col span={6}>
          <MetricCard icon={<SyncOutlined />} label="Sistemas" value={metrics.sistemas} />
        </Col>
        <Col span={6}>
          <MetricCard icon={<DatabaseOutlined />} label="Terceiros" value={metrics.terceiros} />
        </Col>
      </Row>

      <Card style={{ borderColor: colors.border, borderRadius: 8 }}>
        <Table columns={columns} dataSource={origens} pagination={false} rowKey="id" size="middle" />
      </Card>

      <Modal
        cancelText="Cancelar"
        destroyOnClose
        okText="Cadastrar"
        onCancel={() => setModalAberta(false)}
        onOk={() => form.submit()}
        open={modalAberta}
        title="Nova origem/coleta"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item label="Nome" name="nome" rules={[{ required: true, message: 'Informe o nome' }]}>
            <Input placeholder="Ex: Portal do titular" />
          </Form.Item>
          <Form.Item label="Tipo" name="tipo" rules={[{ required: true, message: 'Selecione o tipo' }]}>
            <Select options={tipoOptions} />
          </Form.Item>
          <Form.Item label="Forma de coleta" name="formaColeta" rules={[{ required: true, message: 'Informe a forma de coleta' }]}>
            <Input placeholder="Ex: Formulário autenticado" />
          </Form.Item>
          <Form.Item label="Fonte" name="fonte" rules={[{ required: true, message: 'Informe a fonte' }]}>
            <Input placeholder="Ex: Portal web, CRM, fornecedor" />
          </Form.Item>
          <Form.Item label="Responsável" name="responsavel" rules={[{ required: true, message: 'Informe o responsável' }]}>
            <Input placeholder="Ex: Atendimento, RH, TI" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
