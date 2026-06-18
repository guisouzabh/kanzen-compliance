import {
  AlertOutlined,
  ExclamationCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  Button,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Slider,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import ClassificacaoTag from './components/ClassificacaoTag';
import StatusTag from './components/StatusTag';
import DrawerRisco from './drawer/DrawerRisco';
import { ACOES_MOCK, ACOES_POR_RISCO_MOCK } from './mocks/acoes';
import { AVALIACOES_MOCK } from './mocks/avaliacoes';
import { RISCOS_MOCK } from './mocks/riscos';
import { VINCULOS_MOCK } from './mocks/vinculos';
import type {
  AcoesPorRisco,
  AvaliacoesPorRisco,
  ClassificacaoRisco,
  Risco,
  RiscoAvaliacao,
  RiscoVinculo,
  StatusRisco,
  VinculosPorRisco,
} from './types';

const { Title, Text } = Typography;

function calcClassificacao(prob: number, impacto: number): ClassificacaoRisco {
  const score = prob * impacto;
  if (score <= 4) return 'BAIXO';
  if (score <= 9) return 'MEDIO';
  if (score <= 14) return 'ALTO';
  return 'CRITICO';
}

function isAcaoAtiva(status: string): boolean {
  return status === 'PENDENTE' || status === 'EM_ANDAMENTO';
}

function precisaReavaliar(risco: Risco, acoesPorRisco: AcoesPorRisco): boolean {
  if (risco.status !== 'EM_TRATAMENTO') return false;
  const ids = acoesPorRisco[risco.id] ?? [];
  return ids.length > 0 && ids.every((id) => {
    const a = ACOES_MOCK.find((x) => x.id === id);
    return a ? !isAcaoAtiva(a.status) : true;
  });
}

export default function GestaoRiscos({ embedded }: { embedded?: boolean }) {
  const [riscos, setRiscos] = useState<Risco[]>(RISCOS_MOCK);
  const [avaliacoesPorRisco, setAvaliacoesPorRisco] = useState<AvaliacoesPorRisco>(AVALIACOES_MOCK);
  const [vinculosPorRisco, setVinculosPorRisco] = useState<VinculosPorRisco>(VINCULOS_MOCK);
  const [acoesPorRisco, setAcoesPorRisco] = useState<AcoesPorRisco>(ACOES_POR_RISCO_MOCK);

  const [selectedRisco, setSelectedRisco] = useState<Risco | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [filtroStatus, setFiltroStatus] = useState<string>('');
  const [filtroClassificacao, setFiltroClassificacao] = useState<string>('');
  const [filtroResponsavel, setFiltroResponsavel] = useState('');
  const [soPrecisaReavaliar, setSoPrecisaReavaliar] = useState(false);

  const [modalNovoOpen, setModalNovoOpen] = useState(false);
  const [form] = Form.useForm();
  const [probNovo, setProbNovo] = useState(3);
  const [impactoNovo, setImpactoNovo] = useState(3);

  const riscosFiltrados = useMemo(() => {
    return riscos.filter((r) => {
      if (filtroStatus && r.status !== filtroStatus) return false;
      if (filtroClassificacao && r.classificacao !== filtroClassificacao) return false;
      if (filtroResponsavel && !r.responsavel.toLowerCase().includes(filtroResponsavel.toLowerCase())) return false;
      if (soPrecisaReavaliar && !precisaReavaliar(r, acoesPorRisco)) return false;
      return true;
    });
  }, [riscos, filtroStatus, filtroClassificacao, filtroResponsavel, soPrecisaReavaliar, acoesPorRisco]);

  const metricas = useMemo(() => {
    const total = riscos.length;
    const criticos = riscos.filter((r) => r.classificacao === 'CRITICO').length;
    const altos = riscos.filter((r) => r.classificacao === 'ALTO').length;
    const emTratamento = riscos.filter((r) => r.status === 'EM_TRATAMENTO').length;
    const reavaliacao = riscos.filter((r) => precisaReavaliar(r, acoesPorRisco)).length;
    return { total, criticos, altos, emTratamento, reavaliacao };
  }, [riscos, acoesPorRisco]);

  function abrirRisco(risco: Risco) {
    setSelectedRisco(risco);
    setDrawerOpen(true);
  }

  function handleStatusChange(riscoId: string, status: StatusRisco) {
    setRiscos((prev) =>
      prev.map((r) => (r.id === riscoId ? { ...r, status, updatedAt: new Date().toISOString() } : r))
    );
    if (selectedRisco?.id === riscoId) {
      setSelectedRisco((prev) => prev ? { ...prev, status } : prev);
    }
  }

  function handleNovaAvaliacao(riscoId: string, av: Omit<RiscoAvaliacao, 'id' | 'riscoId' | 'createdAt'>) {
    const novaAv: RiscoAvaliacao = {
      ...av,
      id: `aval-${Date.now()}`,
      riscoId,
      createdAt: new Date().toISOString(),
    };
    setAvaliacoesPorRisco((prev) => ({
      ...prev,
      [riscoId]: [...(prev[riscoId] ?? []), novaAv],
    }));
    setRiscos((prev) =>
      prev.map((r) =>
        r.id === riscoId
          ? {
              ...r,
              probabilidade: av.probabilidade,
              impacto: av.impacto,
              classificacao: av.classificacao,
              score: av.score,
              avaliadoPorVigente: av.avaliadoPor,
              dataAvaliacaoVigente: new Date().toISOString().slice(0, 10),
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
    if (selectedRisco?.id === riscoId) {
      setSelectedRisco((prev) =>
        prev
          ? {
              ...prev,
              probabilidade: av.probabilidade,
              impacto: av.impacto,
              classificacao: av.classificacao,
              score: av.score,
              avaliadoPorVigente: av.avaliadoPor,
              dataAvaliacaoVigente: new Date().toISOString().slice(0, 10),
            }
          : prev
      );
    }
  }

  function handleAddVinculo(riscoId: string, v: Omit<RiscoVinculo, 'id' | 'riscoId' | 'createdAt'>) {
    const novo: RiscoVinculo = {
      ...v,
      id: `vinc-${Date.now()}`,
      riscoId,
      createdAt: new Date().toISOString(),
    };
    setVinculosPorRisco((prev) => ({
      ...prev,
      [riscoId]: [...(prev[riscoId] ?? []), novo],
    }));
  }

  function handleRemoveVinculo(riscoId: string, vinculoId: string) {
    setVinculosPorRisco((prev) => ({
      ...prev,
      [riscoId]: (prev[riscoId] ?? []).filter((v) => v.id !== vinculoId),
    }));
  }

  function handleVincularAcao(riscoId: string, acaoId: string) {
    setAcoesPorRisco((prev) => ({
      ...prev,
      [riscoId]: [...(prev[riscoId] ?? []), acaoId],
    }));
    setRiscos((prev) =>
      prev.map((r) =>
        r.id === riscoId && r.status === 'ABERTO'
          ? { ...r, status: 'EM_TRATAMENTO', updatedAt: new Date().toISOString() }
          : r
      )
    );
  }

  function handleDesvincularAcao(riscoId: string, acaoId: string) {
    setAcoesPorRisco((prev) => ({
      ...prev,
      [riscoId]: (prev[riscoId] ?? []).filter((id) => id !== acaoId),
    }));
  }

  function handleCriarRisco() {
    form.validateFields().then((values) => {
      const classificacao = calcClassificacao(probNovo, impactoNovo);
      const id = `risco-${Date.now()}`;
      const novoRisco: Risco = {
        id,
        codigo: `RSK-${String(riscos.length + 1).padStart(3, '0')}`,
        titulo: values.titulo,
        descricao: values.descricao ?? '',
        categoria: values.categoria,
        responsavel: values.responsavel,
        status: 'ABERTO',
        probabilidade: probNovo,
        impacto: impactoNovo,
        classificacao,
        score: probNovo * impactoNovo,
        avaliadoPorVigente: 'Usuário atual',
        dataAvaliacaoVigente: new Date().toISOString().slice(0, 10),
        dataIdentificacao: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const primeiraAv: RiscoAvaliacao = {
        id: `aval-${Date.now()}`,
        riscoId: id,
        probabilidade: probNovo,
        impacto: impactoNovo,
        classificacao,
        score: probNovo * impactoNovo,
        justificativa: values.justificativa ?? 'Avaliação inicial.',
        avaliadoPor: 'Usuário atual',
        createdAt: new Date().toISOString(),
      };
      const vinculoOrigem: RiscoVinculo = {
        id: `vinc-${Date.now()}`,
        riscoId: id,
        entidadeTipo: values.origemTipo ?? 'MANUAL',
        entidadeId: values.origemTipo === 'MANUAL' ? null : `id-${Date.now()}`,
        entidadeLabel: values.origemLabel ?? 'Cadastro manual',
        papel: 'ORIGEM',
        createdAt: new Date().toISOString(),
      };
      setRiscos((prev) => [novoRisco, ...prev]);
      setAvaliacoesPorRisco((prev) => ({ ...prev, [id]: [primeiraAv] }));
      setVinculosPorRisco((prev) => ({ ...prev, [id]: [vinculoOrigem] }));
      setAcoesPorRisco((prev) => ({ ...prev, [id]: [] }));
      form.resetFields();
      setProbNovo(3);
      setImpactoNovo(3);
      setModalNovoOpen(false);
    });
  }

  const columns = [
    {
      title: 'Código',
      dataIndex: 'codigo',
      key: 'codigo',
      width: 90,
      render: (v: string) => (
        <Text style={{ color: '#9aa3ad', fontFamily: 'monospace', fontSize: 11 }}>{v}</Text>
      ),
    },
    {
      title: 'Risco',
      key: 'titulo',
      render: (_: unknown, r: Risco) => {
        const precisa = precisaReavaliar(r, acoesPorRisco);
        return (
          <Space direction="vertical" size={2}>
            <Space size={6}>
              <Text strong style={{ fontSize: 13 }}>{r.titulo}</Text>
              {precisa && (
                <Tag color="warning" icon={<ExclamationCircleOutlined />} style={{ fontSize: 11 }}>
                  Precisa reavaliar
                </Tag>
              )}
            </Space>
            <Text style={{ color: '#9aa3ad', fontSize: 11 }}>{r.categoria} · {r.responsavel}</Text>
          </Space>
        );
      },
    },
    {
      title: 'Classificação',
      dataIndex: 'classificacao',
      key: 'classificacao',
      width: 110,
      render: (v: ClassificacaoRisco) => <ClassificacaoTag classificacao={v} />,
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      width: 70,
      render: (v: number, r: Risco) => (
        <Text strong style={{ fontSize: 14 }}>{v}</Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (s: StatusRisco) => <StatusTag status={s} />,
    },
    {
      title: 'Ações',
      key: 'acoes_count',
      width: 70,
      render: (_: unknown, r: Risco) => {
        const ids = acoesPorRisco[r.id] ?? [];
        const ativas = ids.filter((id) => {
          const a = ACOES_MOCK.find((x) => x.id === id);
          return a ? isAcaoAtiva(a.status) : false;
        });
        return (
          <Text style={{ color: ativas.length === 0 && ids.length > 0 ? '#faad14' : '#5a6470', fontSize: 12 }}>
            {ativas.length}/{ids.length}
          </Text>
        );
      },
    },
    {
      title: 'Identificado em',
      dataIndex: 'dataIdentificacao',
      key: 'dataIdentificacao',
      width: 120,
      render: (v: string) => <Text style={{ color: '#9aa3ad', fontSize: 12 }}>{v}</Text>,
    },
  ];

  const responsaveis = [...new Set(riscos.map((r) => r.responsavel))];

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            <AlertOutlined style={{ marginRight: 8 }} />
            Gestão de Riscos
          </Title>
          <Text style={{ color: '#9aa3ad', fontSize: 13 }}>
            Cadastro, avaliação e tratamento de riscos de privacidade e conformidade
          </Text>
        </div>
        <Button icon={<PlusOutlined />} type="primary" onClick={() => setModalNovoOpen(true)}>
          Novo risco
        </Button>
      </div>

      <Row gutter={12}>
        {[
          { label: 'Total', value: metricas.total, color: '#1a2332' },
          { label: 'Críticos', value: metricas.criticos, color: '#f5222d' },
          { label: 'Altos', value: metricas.altos, color: '#fa8c16' },
          { label: 'Em tratamento', value: metricas.emTratamento, color: '#fa8c16' },
          { label: 'Precisam reavaliar', value: metricas.reavaliacao, color: metricas.reavaliacao > 0 ? '#d4a017' : '#52c41a' },
        ].map((m) => (
          <Col key={m.label} span={4}>
            <div style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: 8, padding: '12px 16px' }}>
              <Text style={{ color: '#9aa3ad', display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>
                {m.label}
              </Text>
              <Text style={{ color: m.color, fontSize: 24, fontWeight: 700 }}>{m.value}</Text>
            </div>
          </Col>
        ))}
      </Row>

      <div style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: 8, padding: 16 }}>
        <Row gutter={12} align="middle">
          <Col span={4}>
            <Select
              allowClear
              placeholder="Status"
              style={{ width: '100%' }}
              value={filtroStatus || undefined}
              onChange={(v) => setFiltroStatus(v ?? '')}
              options={[
                { value: 'ABERTO', label: 'Aberto' },
                { value: 'EM_TRATAMENTO', label: 'Em tratamento' },
                { value: 'ACEITO', label: 'Aceito' },
                { value: 'ENCERRADO', label: 'Encerrado' },
              ]}
            />
          </Col>
          <Col span={4}>
            <Select
              allowClear
              placeholder="Classificação"
              style={{ width: '100%' }}
              value={filtroClassificacao || undefined}
              onChange={(v) => setFiltroClassificacao(v ?? '')}
              options={[
                { value: 'CRITICO', label: 'Crítico' },
                { value: 'ALTO', label: 'Alto' },
                { value: 'MEDIO', label: 'Médio' },
                { value: 'BAIXO', label: 'Baixo' },
              ]}
            />
          </Col>
          <Col span={4}>
            <Select
              allowClear
              placeholder="Responsável"
              style={{ width: '100%' }}
              value={filtroResponsavel || undefined}
              onChange={(v) => setFiltroResponsavel(v ?? '')}
              options={responsaveis.map((r) => ({ value: r, label: r }))}
            />
          </Col>
          <Col span={5}>
            <Tag
              color={soPrecisaReavaliar ? 'warning' : 'default'}
              style={{ cursor: 'pointer', padding: '4px 12px', userSelect: 'none' }}
              onClick={() => setSoPrecisaReavaliar((v) => !v)}
            >
              {soPrecisaReavaliar ? '✓ ' : ''}Apenas precisam reavaliar
            </Tag>
          </Col>
          {(filtroStatus || filtroClassificacao || filtroResponsavel || soPrecisaReavaliar) && (
            <Col>
              <Button
                size="small"
                type="link"
                onClick={() => {
                  setFiltroStatus('');
                  setFiltroClassificacao('');
                  setFiltroResponsavel('');
                  setSoPrecisaReavaliar(false);
                }}
              >
                Limpar filtros
              </Button>
            </Col>
          )}
        </Row>
      </div>

      <Table
        columns={columns}
        dataSource={riscosFiltrados}
        onRow={(r) => ({ onClick: () => abrirRisco(r), style: { cursor: 'pointer' } })}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        rowKey="id"
        size="small"
        style={{ background: '#fff', borderRadius: 8 }}
      />

      <DrawerRisco
        open={drawerOpen}
        risco={selectedRisco}
        onClose={() => setDrawerOpen(false)}
        vinculos={selectedRisco ? (vinculosPorRisco[selectedRisco.id] ?? []) : []}
        avaliacoes={selectedRisco ? (avaliacoesPorRisco[selectedRisco.id] ?? []) : []}
        acoes={selectedRisco
          ? (acoesPorRisco[selectedRisco.id] ?? []).map((id) => ACOES_MOCK.find((a) => a.id === id)!).filter(Boolean)
          : []}
        todasAcoes={ACOES_MOCK}
        onStatusChange={handleStatusChange}
        onNovaAvaliacao={handleNovaAvaliacao}
        onAddVinculo={handleAddVinculo}
        onRemoveVinculo={handleRemoveVinculo}
        onVincularAcao={handleVincularAcao}
        onDesvincularAcao={handleDesvincularAcao}
      />

      <Modal
        destroyOnClose
        okText="Criar risco"
        cancelText="Cancelar"
        onCancel={() => setModalNovoOpen(false)}
        onOk={handleCriarRisco}
        open={modalNovoOpen}
        title="Novo risco"
        width={560}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Título" name="titulo" rules={[{ required: true, message: 'Informe o título' }]}>
            <Input placeholder="Ex: Compartilhamento indevido de dados sensíveis" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Categoria" name="categoria" rules={[{ required: true }]}>
                <Select
                  options={['Privacidade', 'Base Legal', 'Retenção', 'Conformidade', 'Segurança', 'Transparência', 'Transferência Internacional'].map((c) => ({ value: c, label: c }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Responsável" name="responsavel" rules={[{ required: true }]}>
                <Input placeholder="Nome do responsável" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="Descrição" name="descricao">
            <Input.TextArea rows={2} placeholder="Descreva o risco..." />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label={`Probabilidade: ${probNovo}/5`} name="probabilidade" initialValue={3}>
                <Slider min={1} max={5} marks={{ 1: '1', 3: '3', 5: '5' }} onChange={setProbNovo} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label={`Impacto: ${impactoNovo}/5`} name="impacto" initialValue={3}>
                <Slider min={1} max={5} marks={{ 1: '1', 3: '3', 5: '5' }} onChange={setImpactoNovo} />
              </Form.Item>
            </Col>
          </Row>
          <div style={{ background: '#f0f5ff', borderRadius: 8, marginBottom: 12, padding: '8px 14px', textAlign: 'center' }}>
            <Text style={{ fontSize: 13 }}>
              Score: <strong>{probNovo * impactoNovo}</strong> — Classificação:{' '}
              <strong>{calcClassificacao(probNovo, impactoNovo)}</strong>
            </Text>
          </div>
          <Form.Item label="Justificativa da avaliação inicial" name="justificativa">
            <Input.TextArea rows={2} placeholder="Contexto da avaliação inicial..." />
          </Form.Item>
          <Row gutter={12}>
            <Col span={10}>
              <Form.Item label="Tipo da origem" name="origemTipo" initialValue="MANUAL">
                <Select
                  options={[
                    { value: 'MANUAL', label: 'Manual' },
                    { value: 'PROCESSO', label: 'Processo' },
                    { value: 'REQUISITO', label: 'Requisito legal' },
                    { value: 'TERCEIRO', label: 'Terceiro' },
                    { value: 'INVENTARIO_DADO', label: 'Item de inventário' },
                    { value: 'DOCUMENTO_EMPRESA', label: 'Documento' },
                    { value: 'AUDITORIA_ITEM', label: 'Achado de auditoria' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={14}>
              <Form.Item label="Nome / descrição da origem" name="origemLabel">
                <Input placeholder="Ex: Processo de admissão de colaboradores" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );

  if (embedded) {
    return <div style={{ padding: 24 }}>{content}</div>;
  }

  return (
    <div style={{ background: '#f7f8fa', minHeight: '100vh', padding: 24 }}>
      {content}
    </div>
  );
}
