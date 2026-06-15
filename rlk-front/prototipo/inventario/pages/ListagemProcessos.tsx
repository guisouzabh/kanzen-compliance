import { useMemo, useState } from 'react';
import { App, Button, Card, Col, Collapse, Dropdown, Input, Row, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import {
  DatabaseOutlined,
  EyeOutlined,
  FileProtectOutlined,
  FileDoneOutlined,
  FolderOpenOutlined,
  PlusOutlined,
  SearchOutlined,
  SettingOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { AreaGroupHeader } from '../components/AreaGroupHeader';
import { MetricCard } from '../components/MetricCard';
import { StatusIndicator } from '../components/StatusIndicator';
import { DETALHE_SECAO_PADRAO, DETALHES_SECOES_MOCK } from '../mocks/statusSecoes';
import type { DetalhesSecoesProcesso, StatusSecaoProcesso } from '../mocks/statusSecoes';
import { colors, monoFont } from '../theme/tokens';
import type { DadosPorProcesso, Processo } from '../types';

const { Paragraph, Text, Title } = Typography;

interface ListagemProcessosProps {
  dadosPorProcesso: DadosPorProcesso;
  onOpenDados: (processo: Processo) => void;
  processos: Processo[];
  onOpenProcesso: (processo: Processo) => void;
}

const statusSecaoMeta: Record<StatusSecaoProcesso, { color: string }> = {
  OK: { color: 'green' },
  PARCIAL: { color: 'gold' },
  PENDENTE: { color: 'default' },
};

const secoesDetalhe: Array<{ key: keyof DetalhesSecoesProcesso; label: string }> = [
  { key: 'compartilhamento', label: 'Compartilhamento' },
  { key: 'retencao', label: 'Retenção' },
  { key: 'seguranca', label: 'Segurança' },
  { key: 'evidencias', label: 'Evidências' },
];

function getDetalhesProcesso(processoId: string) {
  return DETALHES_SECOES_MOCK[processoId] ?? DETALHE_SECAO_PADRAO;
}

function getSecoesPreenchidas(detalhes: DetalhesSecoesProcesso) {
  return secoesDetalhe.filter(({ key }) => detalhes[key].status !== 'PENDENTE');
}

export function ListagemProcessos({ dadosPorProcesso, onOpenDados, processos, onOpenProcesso }: ListagemProcessosProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeAreas, setActiveAreas] = useState<string[]>(() => [...new Set(processos.map((processo) => processo.area))]);

  const filteredProcessos = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) {
      return processos;
    }

    return processos.filter((processo) =>
      [processo.nome, processo.id, processo.responsavel, processo.area].some((value) =>
        value.toLowerCase().includes(normalizedSearch),
      ),
    );
  }, [processos, search]);

  const processosPorArea = useMemo(() => {
    return filteredProcessos.reduce<Record<string, Processo[]>>((acc, processo) => {
      acc[processo.area] = [...(acc[processo.area] ?? []), processo];
      return acc;
    }, {});
  }, [filteredProcessos]);

  const metrics = useMemo(() => {
    const totalDados = Object.values(dadosPorProcesso).reduce((acc, dados) => acc + dados.length, 0);
    return {
      processos: processos.length,
      areas: new Set(processos.map((processo) => processo.area)).size,
      revisoes: processos.filter((processo) => processo.draftAtivo).length,
      dados: totalDados,
    };
  }, [dadosPorProcesso, processos]);

  const columns: ColumnsType<Processo> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 100,
      render: (id: string) => <Text style={{ fontFamily: monoFont }}>{id}</Text>,
    },
    {
      title: 'Processo',
      dataIndex: 'nome',
      render: (_, record) => (
        <Space direction="vertical" size={4}>
          <Text strong style={{ color: colors.textPrimary }}>
            {record.nome}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>{record.finalidade}</Text>
          <Space size={[4, 4]} wrap>
            <Tag color="blue">{record.responsavel}</Tag>
            <Tag>{dayjs(record.ultimaAtualizacao).format('DD/MM/YYYY')}</Tag>
          </Space>
        </Space>
      ),
    },
    {
      title: 'Volume',
      dataIndex: 'volume',
      width: 110,
    },
    {
      title: 'Dados',
      key: 'dados',
      width: 120,
      render: (_, record) => {
        const totalDados = dadosPorProcesso[record.id]?.length ?? 0;
        return (
          <Button
            icon={<DatabaseOutlined />}
            onClick={(event) => {
              event.stopPropagation();
              onOpenDados(record);
            }}
            size="small"
            type="link"
          >
            {totalDados} {totalDados === 1 ? 'dado' : 'dados'}
          </Button>
        );
      },
    },
    {
      title: 'Detalhes',
      key: 'detalhes',
      width: 300,
      render: (_, record) => {
        const detalhes = getDetalhesProcesso(record.id);
        const secoesPreenchidas = getSecoesPreenchidas(detalhes);

        if (!secoesPreenchidas.length) {
          return null;
        }

        return (
          <Space size={[4, 4]} wrap>
            {secoesPreenchidas.map(({ key, label }) => (
              <Tag key={key} color={statusSecaoMeta[detalhes[key].status].color}>
                {label}
              </Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'statusPublicado',
      width: 210,
      render: (_, record) => <StatusIndicator processo={record} />,
    },
    {
      align: 'center',
      title: '',
      width: 72,
      render: (_, record) => (
        <Button
          icon={<EyeOutlined />}
          onClick={(event) => {
            event.stopPropagation();
            onOpenProcesso(record);
          }}
          type="text"
        />
      ),
    },
  ];

  const primaryButtonStyle = {
    background: 'linear-gradient(135deg, #0a3b8f 0%, #1d5fd1 58%, #ea4f9e 100%)',
    border: 0,
    boxShadow: '0 10px 22px rgba(10, 59, 143, 0.2)',
    fontWeight: 600,
  } as const;

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div style={{ alignItems: 'flex-start', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <Title level={2} style={{ color: colors.textPrimary, margin: 0 }}>
            Processos de tratamento
          </Title>
          <Paragraph style={{ color: colors.textSecondary, margin: '8px 0 0' }}>
            Inventário operacional agrupado por área, com versionamento publicado e revisões em andamento.
          </Paragraph>
        </div>
        <Space>
          <Dropdown
            menu={{
              items: [
                { key: '/inventario-dados/origens-coletas', icon: <DatabaseOutlined />, label: 'Origens e Coletas' },
                { key: '/base-legais', icon: <FileProtectOutlined />, label: 'Bases Legais' },
                { key: '/categorias-dados', icon: <TagsOutlined />, label: 'Categorias de Dados' },
                { key: '/processos', icon: <FolderOpenOutlined />, label: 'Processos auxiliares' },
              ],
              onClick: ({ key }) => navigate(String(key)),
            }}
            placement="bottomRight"
            trigger={['click']}
          >
            <Button icon={<SettingOutlined />} style={{ background: '#f1f3f5', borderColor: '#d7dde5', color: '#5a6470' }}>
              Config.
            </Button>
          </Dropdown>
          <Button
            icon={<PlusOutlined />}
            onClick={() => message.info('Fluxo de novo processo será implementado nas próximas iterações.')}
            style={primaryButtonStyle}
            type="primary"
          >
            Novo processo
          </Button>
        </Space>
      </div>

      <Row gutter={12}>
        <Col span={6}>
          <MetricCard icon={<FileDoneOutlined />} label="Processos" value={metrics.processos} />
        </Col>
        <Col span={6}>
          <MetricCard icon={<FolderOpenOutlined />} label="Áreas" value={metrics.areas} />
        </Col>
        <Col span={6}>
          <MetricCard icon={<TagsOutlined />} label="Em revisão" value={metrics.revisoes} />
        </Col>
        <Col span={6}>
          <MetricCard icon={<DatabaseOutlined />} label="Dados mapeados" value={metrics.dados} />
        </Col>
      </Row>

      <Card style={{ borderColor: colors.border, borderRadius: 8 }}>
        <Input
          allowClear
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nome, ID, responsável ou área"
          prefix={<SearchOutlined style={{ color: colors.textMuted }} />}
          value={search}
        />
      </Card>

      <Collapse
        activeKey={activeAreas}
        bordered={false}
        expandIcon={() => null}
        items={Object.entries(processosPorArea).map(([area, areaProcessos]) => ({
          key: area,
          label: <AreaGroupHeader area={area} count={areaProcessos.length} expanded={activeAreas.includes(area)} />,
          children: (
            <Table
              columns={columns}
              dataSource={areaProcessos}
              onRow={(record) => ({
                onClick: () => onOpenProcesso(record),
                style: { cursor: 'pointer' },
              })}
              pagination={false}
              rowKey="id"
              size="middle"
            />
          ),
          style: {
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            marginBottom: 12,
          },
        }))}
        onChange={(keys) => setActiveAreas(Array.isArray(keys) ? keys.map(String) : [String(keys)])}
        style={{ background: 'transparent' }}
      />
    </Space>
  );
}
