import { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Empty,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tabs,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';
import {
  BankOutlined,
  DatabaseOutlined,
  DeleteOutlined,
  PlusOutlined,
  ShareAltOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import { MetricCard } from '../../components/MetricCard';
import { SecaoCompartilhamentoDados } from './SecaoCompartilhamentoDados';
import { colors, labelStyle } from '../../theme/tokens';
import type { CategoriaDado, CompartilhamentoPorDado, DadoTratado, OrigemColeta, TerceiroSistema } from '../../types';

const { Paragraph, Text, Title } = Typography;

type CategoriaOption = {
  value: string;
  label: ReactNode;
  title: string;
  categoria: CategoriaDado;
};

interface SecaoDadosTratadosProps {
  catalogo: CategoriaDado[];
  compartilhamento: CompartilhamentoPorDado;
  dados: DadoTratado[];
  onCatalogoChange: (catalogo: CategoriaDado[]) => void;
  onCompartilhamentoChange: (compartilhamento: CompartilhamentoPorDado) => void;
  onDadosChange: (dados: DadoTratado[]) => void;
  origensColeta: OrigemColeta[];
  somenteLeitura: boolean;
  terceiros: TerceiroSistema[];
}

function createEmptyDado(): DadoTratado {
  return {
    id: `dado-${Date.now()}-${Math.round(Math.random() * 10000)}`,
    categoriaId: null,
    dadoEspecifico: '',
    sensivel: false,
    menor: false,
    origemId: null,
  };
}

function renderCategoriaLabel(categoria: CategoriaDado) {
  return (
    <Space size={6}>
      <span>{categoria.nome}</span>
      {!categoria.padrao ? (
        <span
          style={{
            background: '#eef1f5',
            borderRadius: 999,
            color: colors.textSecondary,
            fontSize: 10,
            fontWeight: 700,
            padding: '1px 6px',
          }}
        >
          custom
        </span>
      ) : null}
    </Space>
  );
}

export function SecaoDadosTratados({
  catalogo,
  compartilhamento,
  dados,
  onCatalogoChange,
  onCompartilhamentoChange,
  onDadosChange,
  origensColeta,
  somenteLeitura,
  terceiros,
}: SecaoDadosTratadosProps) {
  const [novaCategoria, setNovaCategoria] = useState('');

  const categoriaOptions = useMemo<CategoriaOption[]>(
    () =>
      catalogo.map((categoria) => ({
        value: categoria.id,
        label: renderCategoriaLabel(categoria),
        title: categoria.nome,
        categoria,
      })),
    [catalogo],
  );

  const metrics = useMemo(() => {
    const categoriasDistintas = new Set(dados.map((dado) => dado.categoriaId).filter(Boolean)).size;
    return {
      total: dados.length,
      categorias: categoriasDistintas,
      sensiveis: dados.filter((dado) => dado.sensivel).length,
      menores: dados.filter((dado) => dado.menor).length,
    };
  }, [dados]);

  const customCount = catalogo.filter((categoria) => !categoria.padrao).length;
  const padraoCount = catalogo.filter((categoria) => categoria.padrao).length;

  const updateDado = <K extends keyof DadoTratado>(id: string, key: K, value: DadoTratado[K]) => {
    onDadosChange(dados.map((dado) => (dado.id === id ? { ...dado, [key]: value } : dado)));
  };

  const addDado = () => {
    onDadosChange([...dados, createEmptyDado()]);
  };

  const removeDado = (id: string) => {
    onDadosChange(dados.filter((dado) => dado.id !== id));
  };

  const createCategoria = (rowId: string) => {
    const nome = novaCategoria.trim();
    if (!nome) {
      return;
    }

    const categoria: CategoriaDado = {
      id: `cat-custom-${Date.now()}`,
      nome,
      padrao: false,
    };
    onCatalogoChange([...catalogo, categoria]);
    updateDado(rowId, 'categoriaId', categoria.id);
    setNovaCategoria('');
  };

  const columns: ColumnsType<DadoTratado> = [
    {
      title: 'Categoria',
      dataIndex: 'categoriaId',
      width: 280,
      render: (_, record) => (
        <Select<string, CategoriaOption>
          allowClear
          disabled={somenteLeitura}
          dropdownRender={
            somenteLeitura
              ? undefined
              : (menu) => (
                  <>
                    {menu}
                    <div style={{ borderTop: `1px solid ${colors.borderSoft}`, padding: 10 }}>
                      <Text style={labelStyle}>Nova categoria personalizada</Text>
                      <Space.Compact style={{ marginTop: 8, width: '100%' }}>
                        <Input
                          onChange={(event) => setNovaCategoria(event.target.value)}
                          onPressEnter={() => createCategoria(record.id)}
                          placeholder="Ex: Dados sindicais"
                          value={novaCategoria}
                        />
                        <Button icon={<PlusOutlined />} onClick={() => createCategoria(record.id)}>
                          Criar
                        </Button>
                      </Space.Compact>
                    </div>
                  </>
                )
          }
          onChange={(value) => updateDado(record.id, 'categoriaId', value ?? null)}
          optionFilterProp="title"
          options={categoriaOptions}
          placeholder="Selecionar categoria"
          showSearch
          style={{ width: '100%' }}
          value={record.categoriaId ?? undefined}
        />
      ),
    },
    {
      title: 'Dado específico',
      dataIndex: 'dadoEspecifico',
      render: (_, record) => (
        <Input
          disabled={somenteLeitura}
          onChange={(event) => updateDado(record.id, 'dadoEspecifico', event.target.value)}
          placeholder="Ex: CPF, e-mail, saldo bancário"
          value={record.dadoEspecifico}
        />
      ),
    },
    {
      align: 'center',
      title: 'Sensível?',
      dataIndex: 'sensivel',
      width: 112,
      render: (_, record) => (
        <Checkbox
          checked={record.sensivel}
          disabled={somenteLeitura}
          onChange={(event) => updateDado(record.id, 'sensivel', event.target.checked)}
        />
      ),
    },
    {
      align: 'center',
      title: 'Menor?',
      dataIndex: 'menor',
      width: 96,
      render: (_, record) => (
        <Checkbox
          checked={record.menor}
          disabled={somenteLeitura}
          onChange={(event) => updateDado(record.id, 'menor', event.target.checked)}
        />
      ),
    },
    {
      title: 'Origem cadastrada',
      dataIndex: 'origemId',
      width: 260,
      render: (_, record) => (
        <Select<string>
          allowClear
          disabled={somenteLeitura}
          onChange={(value) => updateDado(record.id, 'origemId', value ?? null)}
          optionFilterProp="label"
          options={origensColeta.map((origem) => ({
            value: origem.id,
            label: origem.nome,
          }))}
          placeholder="Selecionar origem"
          showSearch
          style={{ width: '100%' }}
          value={record.origemId ?? undefined}
        />
      ),
    },
    ...(!somenteLeitura
      ? [
          {
            align: 'center' as const,
            title: '',
            width: 64,
            render: (_: unknown, record: DadoTratado) => (
              <Popconfirm
                cancelText="Cancelar"
                okText="Remover"
                onConfirm={() => removeDado(record.id)}
                title="Remover este dado?"
              >
                <Button danger icon={<DeleteOutlined />} type="text" />
              </Popconfirm>
            ),
          },
        ]
      : []),
  ];

  return (
    <Tabs
      defaultActiveKey="dados-tratados"
      items={[
        {
          key: 'dados-tratados',
          label: 'Dados Tratados',
          children: (
            <div>
              <Title level={4} style={{ color: colors.textPrimary, fontWeight: 600, marginTop: 0 }}>
                Dados Tratados
              </Title>
              {somenteLeitura ? (
                <Alert
                  banner
                  message="Versão publicada em modo somente leitura. Crie uma revisão para alterar dados tratados."
                  showIcon
                  style={{ marginBottom: 16 }}
                  type="info"
                />
              ) : null}
              <Row gutter={12} style={{ marginBottom: 16 }}>
                <Col span={6}>
                  <MetricCard icon={<DatabaseOutlined />} label="Total de dados" value={metrics.total} />
                </Col>
                <Col span={6}>
                  <MetricCard icon={<TagsOutlined />} label="Categorias distintas" value={metrics.categorias} />
                </Col>
                <Col span={6}>
                  <MetricCard
                    icon={<SafetyCertificateOutlined />}
                    label="Dados sensíveis"
                    tone={metrics.sensiveis > 0 ? 'danger' : 'default'}
                    value={metrics.sensiveis}
                  />
                </Col>
                <Col span={6}>
                  <MetricCard
                    icon={<TeamOutlined />}
                    label="Dados de menores"
                    tone={metrics.menores > 0 ? 'danger' : 'default'}
                    value={metrics.menores}
                  />
                </Col>
              </Row>

              {metrics.sensiveis > 0 || metrics.menores > 0 ? (
                <Alert
                  banner
                  message="Este processo trata dados com proteção especial pela LGPD. Será necessário documentar base legal específica e medidas de segurança adicionais nas próximas seções."
                  showIcon
                  style={{
                    background: colors.alertBg,
                    border: `1px solid ${colors.alertBorder}`,
                    color: colors.alertFg,
                    marginBottom: 16,
                  }}
                  type="error"
                />
              ) : null}

              {dados.length === 0 ? (
                <Card
                  style={{
                    background: colors.surface,
                    border: `1px dashed ${colors.border}`,
                    borderRadius: 8,
                    marginBottom: 16,
                    textAlign: 'center',
                  }}
                >
                  <Empty
                    image={<BankOutlined style={{ color: colors.textMuted, fontSize: 40 }} />}
                    description={
                      <Space direction="vertical" size={10}>
                        <Text style={{ color: colors.textPrimary, fontWeight: 600 }}>Nenhum dado registrado ainda</Text>
                        {!somenteLeitura ? (
                          <Button icon={<PlusOutlined />} onClick={addDado} type="primary">
                            Adicionar primeiro dado
                          </Button>
                        ) : null}
                      </Space>
                    }
                  />
                </Card>
              ) : (
                <Card
                  bodyStyle={{ padding: 0 }}
                  style={{ borderColor: colors.border, borderRadius: 8, marginBottom: 16 }}
                >
                  <Table
                    columns={columns}
                    dataSource={dados}
                    footer={
                      somenteLeitura
                        ? undefined
                        : () => (
                            <Button block icon={<PlusOutlined />} onClick={addDado} style={{ borderStyle: 'dashed' }}>
                              Adicionar dado
                            </Button>
                          )
                    }
                    pagination={false}
                    rowKey="id"
                    size="middle"
                  />
                </Card>
              )}

              <Card
                style={{
                  background: colors.surfaceMuted,
                  border: `1px solid ${colors.borderSoft}`,
                  borderRadius: 8,
                }}
              >
                <Paragraph style={{ color: colors.textSecondary, margin: 0 }}>
                  O catálogo contém <Tag>{padraoCount}</Tag> categorias padrão da Vanttagem e <Tag>{customCount}</Tag>{' '}
                  criadas pela sua empresa. As origens exibidas nesta tabela vêm do cadastro auxiliar de Origens e
                  Coletas.
                </Paragraph>
              </Card>
            </div>
          ),
        },
        {
          key: 'compartilhamento',
          label: (
            <Space size={6}>
              <ShareAltOutlined />
              <span>Compartilhamento</span>
            </Space>
          ),
          children: (
            <SecaoCompartilhamentoDados
              catalogo={catalogo}
              compartilhamento={compartilhamento}
              dados={dados}
              onCompartilhamentoChange={onCompartilhamentoChange}
              somenteLeitura={somenteLeitura}
              terceiros={terceiros}
            />
          ),
        },
      ]}
    />
  );
}
