import { useMemo, useState } from 'react';
import {
  Alert,
  Anchor,
  App as AntdApp,
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Drawer,
  Form,
  Input,
  InputNumber,
  List,
  Radio,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Tag,
  Timeline,
  Typography,
  Upload
} from 'antd';
import type { UploadFile } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  AuditOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileAddOutlined,
  FileProtectOutlined,
  InboxOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  SendOutlined,
  WarningOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Dragger } = Upload;

type SimNaoApuracao = 'SIM' | 'NAO' | 'EM_APURACAO';
type DecisaoSimNaoAvaliacao = 'SIM' | 'NAO' | 'EM_AVALIACAO';
type NivelImpacto = 'NENHUM' | 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
type RiscoPreliminar = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
type StatusAcao = 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';
type StatusInteracao = 'ABERTO' | 'RESPONDIDO' | 'ENCERRADO';

type StatusOperacional =
  | 'RASCUNHO'
  | 'EM_TRIAGEM'
  | 'EM_INVESTIGACAO'
  | 'AGUARDANDO_DECISAO_DPO'
  | 'EM_COMUNICACAO_REGULATORIA'
  | 'EM_TRATAMENTO'
  | 'EM_MONITORAMENTO'
  | 'ENCERRADO'
  | 'DESCARTADO'
  | 'NAO_COMUNICAVEL';

type StatusRegulatorioAnpd =
  | 'NAO_AVALIADO'
  | 'EM_AVALIACAO'
  | 'NAO_APLICAVEL'
  | 'COMUNICACAO_RECOMENDADA'
  | 'COMUNICACAO_OBRIGATORIA'
  | 'COMUNICACAO_PRELIMINAR_ENVIADA'
  | 'COMUNICACAO_COMPLETA_ENVIADA'
  | 'COMPLEMENTACAO_PENDENTE'
  | 'EM_INTERACAO_ANPD'
  | 'ENCERRADO_NA_ANPD';

type StatusComunicacaoTitulares =
  | 'NAO_AVALIADO'
  | 'NAO_APLICAVEL'
  | 'PENDENTE'
  | 'EM_PREPARACAO'
  | 'ENVIADA'
  | 'PUBLICADA'
  | 'CANCELADA_JUSTIFICADA';

interface IncidenteFormValues {
  empresa: string;
  unidade?: string;
  areaAfetada: string;
  titulo: string;
  tipoIncidente: string;
  origemRegistro: string;
  dataConhecimento: Dayjs;
  dataOcorrenciaEstimada?: Dayjs;
  statusOperacional: StatusOperacional;
  responsavelInterno?: string;
  descricaoInicial: string;
  formaIdentificacao?: string;
  sistemasAfetados?: string;
  operadorFornecedorEnvolvido?: DecisaoSimNaoAvaliacao;
  nomeOperadorFornecedor?: string;
  controladorTenant?: DecisaoSimNaoAvaliacao;
  observacoesInternas?: string;
  envolveDadosPessoais: SimNaoApuracao;
  categoriasDados: string[];
  dadosSensiveis?: DecisaoSimNaoAvaliacao;
  dadosCriancaAdolescente?: DecisaoSimNaoAvaliacao;
  dadosFinanceiros?: DecisaoSimNaoAvaliacao;
  dadosAutenticacao?: DecisaoSimNaoAvaliacao;
  dadosSigiloLegal?: DecisaoSimNaoAvaliacao;
  titularesAfetados?: number;
  registrosAfetados?: number;
  titularesIndividualizaveis?: DecisaoSimNaoAvaliacao;
  dadosCriptografadosAnonimizados?: DecisaoSimNaoAvaliacao;
  impactoConfidencialidade?: NivelImpacto;
  impactoIntegridade?: NivelImpacto;
  impactoDisponibilidade?: NivelImpacto;
  impactoAutenticidade?: NivelImpacto;
  danoMaterial?: DecisaoSimNaoAvaliacao;
  danoMoralReputacional?: DecisaoSimNaoAvaliacao;
  discriminacao?: DecisaoSimNaoAvaliacao;
  rouboIdentidadeFraude?: DecisaoSimNaoAvaliacao;
  largaEscala?: DecisaoSimNaoAvaliacao;
  riscoPreliminar: RiscoPreliminar;
  justificativaRisco?: string;
  medidasContencao?: string;
  medidasTecnicas?: string;
  medidasAdministrativas?: string;
  incidenteContido?: DecisaoSimNaoAvaliacao;
  dataContencao?: Dayjs;
  acoesCorretivasNecessarias?: string;
  statusRegulatorioAnpd: StatusRegulatorioAnpd;
  deveComunicarAnpd: DecisaoSimNaoAvaliacao;
  justificativaDecisao?: string;
  tipoComunicacao?: string;
  dataLimiteAnpd?: Dayjs;
  dataEnvioAnpd?: Dayjs;
  numeroProcessoSei?: string;
  statusComunicacaoAnpd?: StatusRegulatorioAnpd;
  statusComunicacaoTitulares: StatusComunicacaoTitulares;
  deveComunicarTitulares: DecisaoSimNaoAvaliacao;
  canalComunicacaoTitulares?: string[];
  dataComunicacaoTitulares?: Dayjs;
  resumoComunicacao?: string;
  parecerDpo?: string;
}

interface AcaoVinculada {
  id: number;
  titulo: string;
  status: StatusAcao;
  responsavel: string;
}

interface InteracaoAnpd {
  id: number;
  dataHora: Dayjs;
  tipo: string;
  numeroDocumento?: string;
  responsavel: string;
  descricao: string;
  prazoResposta?: Dayjs;
  status: StatusInteracao;
  anexos?: string;
}

interface NovaInteracaoForm {
  dataHora: Dayjs;
  tipo: string;
  numeroDocumento?: string;
  responsavel: string;
  descricao: string;
  prazoResposta?: Dayjs;
  status: StatusInteracao;
  anexos?: string;
}

const workflowSteps: Array<{ title: string; statuses: StatusOperacional[] }> = [
  { title: 'Registro', statuses: ['RASCUNHO'] },
  { title: 'Triagem', statuses: ['EM_TRIAGEM'] },
  { title: 'Investigação', statuses: ['EM_INVESTIGACAO', 'DESCARTADO'] },
  { title: 'Decisão DPO', statuses: ['AGUARDANDO_DECISAO_DPO', 'NAO_COMUNICAVEL'] },
  { title: 'Comunicação', statuses: ['EM_COMUNICACAO_REGULATORIA'] },
  { title: 'Tratamento', statuses: ['EM_TRATAMENTO'] },
  { title: 'Monitoramento', statuses: ['EM_MONITORAMENTO'] },
  { title: 'Encerramento', statuses: ['ENCERRADO'] }
];

const tipoIncidenteOptions = [
  'Vazamento de dados',
  'Acesso indevido',
  'Ransomware',
  'Perda ou roubo de dispositivo',
  'Indisponibilidade de sistema',
  'Envio incorreto de dados',
  'Publicação indevida',
  'Outro'
];

const origemRegistroOptions = ['Interno', 'Titular', 'Operador', 'Fornecedor', 'Sistema', 'Auditoria', 'Denúncia', 'Comunicação externa'];
const categoriasDadosOptions = [
  'Identificação civil',
  'Contato',
  'Financeiro',
  'Saúde',
  'Biometria',
  'Credenciais de acesso',
  'Dados de menores',
  'Dados trabalhistas'
];
const tipoComunicacaoOptions = ['Preliminar', 'Completa', 'Complementar'];
const canaisTitularesOptions = ['E-mail', 'SMS', 'Carta', 'Portal', 'Publicação', 'Outro'];
const tipoInteracaoOptions = [
  'Protocolo inicial',
  'Complementação',
  'Exigência ANPD',
  'Resposta à exigência',
  'Medida preventiva',
  'Encerramento',
  'Outro'
];

const statusOperacionalOptions: StatusOperacional[] = [
  'RASCUNHO',
  'EM_TRIAGEM',
  'EM_INVESTIGACAO',
  'AGUARDANDO_DECISAO_DPO',
  'EM_COMUNICACAO_REGULATORIA',
  'EM_TRATAMENTO',
  'EM_MONITORAMENTO',
  'ENCERRADO',
  'DESCARTADO',
  'NAO_COMUNICAVEL'
];

const statusRegulatorioOptions: StatusRegulatorioAnpd[] = [
  'NAO_AVALIADO',
  'EM_AVALIACAO',
  'NAO_APLICAVEL',
  'COMUNICACAO_RECOMENDADA',
  'COMUNICACAO_OBRIGATORIA',
  'COMUNICACAO_PRELIMINAR_ENVIADA',
  'COMUNICACAO_COMPLETA_ENVIADA',
  'COMPLEMENTACAO_PENDENTE',
  'EM_INTERACAO_ANPD',
  'ENCERRADO_NA_ANPD'
];

const statusTitularesOptions: StatusComunicacaoTitulares[] = [
  'NAO_AVALIADO',
  'NAO_APLICAVEL',
  'PENDENTE',
  'EM_PREPARACAO',
  'ENVIADA',
  'PUBLICADA',
  'CANCELADA_JUSTIFICADA'
];

const impactoOptions: NivelImpacto[] = ['NENHUM', 'BAIXO', 'MEDIO', 'ALTO', 'CRITICO'];
const riscoOptions: RiscoPreliminar[] = ['BAIXO', 'MEDIO', 'ALTO', 'CRITICO'];
const decisaoOptions: DecisaoSimNaoAvaliacao[] = ['SIM', 'NAO', 'EM_AVALIACAO'];
const dadosPessoaisOptions: SimNaoApuracao[] = ['SIM', 'NAO', 'EM_APURACAO'];
const statusAcaoColors: Record<StatusAcao, string> = {
  PLANEJADA: 'blue',
  EM_ANDAMENTO: 'gold',
  CONCLUIDA: 'green',
  IMPEDIDA: 'red'
};
const statusInteracaoColors: Record<StatusInteracao, string> = {
  ABERTO: 'orange',
  RESPONDIDO: 'blue',
  ENCERRADO: 'green'
};

const sectionNavigationItems = [
  { key: 'identificacao', href: '#identificacao', title: 'Identificação' },
  { key: 'contexto', href: '#contexto', title: 'Contexto' },
  { key: 'dados', href: '#dados', title: 'Dados pessoais' },
  { key: 'risco', href: '#risco', title: 'Impacto e risco' },
  { key: 'medidas', href: '#medidas', title: 'Medidas' },
  { key: 'comunicacao', href: '#comunicacao', title: 'Comunicação' },
  { key: 'anpd', href: '#anpd', title: 'Interações ANPD' }
];

const initialIncident: IncidenteFormValues = {
  empresa: 'Vanttagem Demo Ltda',
  unidade: 'Matriz',
  areaAfetada: 'Comercial',
  titulo: 'Possível envio indevido de planilha de clientes',
  tipoIncidente: 'Envio incorreto de dados',
  origemRegistro: 'Interno',
  dataConhecimento: dayjs(),
  dataOcorrenciaEstimada: dayjs().subtract(1, 'day'),
  statusOperacional: 'EM_INVESTIGACAO',
  responsavelInterno: 'Marina Costa',
  descricaoInicial:
    'Colaborador reportou possível envio de planilha contendo dados de clientes para destinatário externo incorreto.',
  formaIdentificacao: 'Reporte interno realizado pelo colaborador responsável pelo envio.',
  sistemasAfetados: 'CRM, rotina de exportação comercial e caixa de e-mail corporativa.',
  operadorFornecedorEnvolvido: 'EM_AVALIACAO',
  controladorTenant: 'SIM',
  envolveDadosPessoais: 'EM_APURACAO',
  categoriasDados: ['Identificação civil', 'Contato'],
  dadosSensiveis: 'NAO',
  dadosCriancaAdolescente: 'NAO',
  dadosFinanceiros: 'EM_AVALIACAO',
  dadosAutenticacao: 'NAO',
  dadosSigiloLegal: 'NAO',
  titularesAfetados: 120,
  registrosAfetados: 120,
  titularesIndividualizaveis: 'SIM',
  dadosCriptografadosAnonimizados: 'NAO',
  impactoConfidencialidade: 'MEDIO',
  impactoIntegridade: 'BAIXO',
  impactoDisponibilidade: 'NENHUM',
  impactoAutenticidade: 'BAIXO',
  danoMaterial: 'EM_AVALIACAO',
  danoMoralReputacional: 'EM_AVALIACAO',
  discriminacao: 'NAO',
  rouboIdentidadeFraude: 'EM_AVALIACAO',
  largaEscala: 'NAO',
  riscoPreliminar: 'MEDIO',
  justificativaRisco: 'Dados cadastrais e de contato podem ter sido expostos a destinatário externo ainda não confirmado.',
  medidasContencao: 'Solicitado bloqueio de encaminhamento, confirmação de destinatário e preservação de evidências.',
  medidasTecnicas: 'Revisão inicial de logs de exportação e envio de e-mail.',
  medidasAdministrativas: 'Orientação emergencial ao time comercial e acionamento do DPO.',
  incidenteContido: 'EM_AVALIACAO',
  statusRegulatorioAnpd: 'EM_AVALIACAO',
  deveComunicarAnpd: 'EM_AVALIACAO',
  tipoComunicacao: 'Preliminar',
  statusComunicacaoAnpd: 'EM_AVALIACAO',
  statusComunicacaoTitulares: 'NAO_AVALIADO',
  deveComunicarTitulares: 'EM_AVALIACAO',
  canalComunicacaoTitulares: ['E-mail'],
  parecerDpo: ''
};

const initialActions: AcaoVinculada[] = [
  { id: 1, titulo: 'Confirmar destinatário e solicitar exclusão formal', status: 'EM_ANDAMENTO', responsavel: 'Jurídico' },
  { id: 2, titulo: 'Revisar permissões de exportação do CRM', status: 'PLANEJADA', responsavel: 'Segurança da Informação' },
  { id: 3, titulo: 'Registrar parecer do DPO sobre comunicação', status: 'PLANEJADA', responsavel: 'DPO' }
];

const initialInteractions: InteracaoAnpd[] = [
  {
    id: 1,
    dataHora: dayjs().subtract(2, 'hour'),
    tipo: 'Medida preventiva',
    numeroDocumento: 'DOC-INT-2026-014',
    responsavel: 'DPO',
    descricao: 'Registro interno de análise preliminar para decidir necessidade de comunicação formal.',
    prazoResposta: dayjs().add(1, 'day'),
    status: 'ABERTO',
    anexos: 'parecer-preliminar.pdf'
  }
];

function formatEnum(value?: string) {
  if (!value) return '-';
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
}

function formatDate(value?: Dayjs) {
  return value ? value.format('DD/MM/YYYY HH:mm') : '-';
}

function toOptions<T extends string>(values: readonly T[]) {
  return values.map((value) => ({ value, label: formatEnum(value) }));
}

function textOptions(values: string[]) {
  return values.map((value) => ({ value, label: value }));
}

function statusColor(value?: string) {
  if (!value) return 'default';
  if (value.includes('ENCERRADO') || value === 'CONCLUIDA') return 'green';
  if (value.includes('OBRIGATORIA') || value === 'CRITICO' || value === 'IMPEDIDA') return 'red';
  if (value.includes('AVALIACAO') || value === 'MEDIO' || value === 'EM_ANDAMENTO') return 'gold';
  if (value.includes('COMUNICACAO') || value === 'ALTO' || value === 'PENDENTE') return 'volcano';
  if (value === 'NAO_APLICAVEL' || value === 'NAO_COMUNICAVEL' || value === 'BAIXO') return 'blue';
  return 'default';
}

function currentStepIndex(status: StatusOperacional) {
  const index = workflowSteps.findIndex((step) => step.statuses.includes(status));
  return index >= 0 ? index : 0;
}

function SectionCard({
  id,
  title,
  icon,
  children
}: {
  id: string;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card id={id} className="bo-section-card" title={<Space>{icon}{title}</Space>}>
      {children}
    </Card>
  );
}

function DecisionRadio<T extends string>({ values }: { values: readonly T[] }) {
  return (
    <Radio.Group>
      {values.map((value) => (
        <Radio.Button key={value} value={value}>
          {formatEnum(value)}
        </Radio.Button>
      ))}
    </Radio.Group>
  );
}

function IncidenteSegurancaPrototype() {
  const { message } = AntdApp.useApp();
  const [form] = Form.useForm<IncidenteFormValues>();
  const [drawerForm] = Form.useForm<NovaInteracaoForm>();
  const [incident, setIncident] = useState<IncidenteFormValues>(initialIncident);
  const [actions, setActions] = useState<AcaoVinculada[]>(initialActions);
  const [interactions, setInteractions] = useState<InteracaoAnpd[]>(initialInteractions);
  const [evidenceFiles, setEvidenceFiles] = useState<UploadFile[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const anpdDeadline = useMemo(() => incident.dataConhecimento?.add(3, 'day'), [incident.dataConhecimento]);
  const openActions = useMemo(() => actions.filter((action) => action.status !== 'CONCLUIDA').length, [actions]);
  const activeStep = useMemo(() => currentStepIndex(incident.statusOperacional), [incident.statusOperacional]);

  const regulatoryAssessment = useMemo(() => {
    if (incident.envolveDadosPessoais === 'NAO') {
      return {
        label: 'Baixa probabilidade regulatória',
        color: 'green',
        description: 'A regra simulada entende que não há dados pessoais envolvidos.'
      };
    }

    const shouldEscalate =
      incident.riscoPreliminar === 'ALTO' ||
      incident.riscoPreliminar === 'CRITICO' ||
      incident.dadosSensiveis === 'SIM' ||
      incident.dadosCriancaAdolescente === 'SIM' ||
      incident.dadosAutenticacao === 'SIM';

    if (shouldEscalate) {
      return {
        label: 'Avaliar comunicação obrigatória',
        color: 'red',
        description: 'Risco, sensibilidade ou credenciais elevam a necessidade de decisão formal do DPO.'
      };
    }

    return {
      label: 'Em avaliação pelo DPO',
      color: 'gold',
      description: 'Sem gatilho crítico no protótipo, mas a decisão depende das evidências.'
    };
  }, [
    incident.dadosAutenticacao,
    incident.dadosCriancaAdolescente,
    incident.dadosSensiveis,
    incident.envolveDadosPessoais,
    incident.riscoPreliminar
  ]);

  const closureMissingFields = useMemo(() => {
    const missing: string[] = [];
    if (!incident.parecerDpo?.trim()) missing.push('parecer do DPO');
    if (incident.deveComunicarAnpd === 'EM_AVALIACAO' || incident.statusRegulatorioAnpd === 'EM_AVALIACAO') {
      missing.push('decisão ANPD diferente de em avaliação');
    }
    if (!incident.medidasContencao?.trim()) missing.push('medidas de contenção');
    if (evidenceFiles.length === 0 && !incident.justificativaDecisao?.trim() && !incident.justificativaRisco?.trim()) {
      missing.push('evidência ou justificativa');
    }
    return missing;
  }, [
    evidenceFiles.length,
    incident.deveComunicarAnpd,
    incident.justificativaDecisao,
    incident.justificativaRisco,
    incident.medidasContencao,
    incident.parecerDpo,
    incident.statusRegulatorioAnpd
  ]);

  const actionColumns: ColumnsType<AcaoVinculada> = [
    {
      title: 'Ação',
      dataIndex: 'titulo',
      key: 'titulo'
    },
    {
      title: 'Responsável',
      dataIndex: 'responsavel',
      key: 'responsavel',
      width: 160
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: (status: StatusAcao) => <Tag color={statusAcaoColors[status]}>{formatEnum(status)}</Tag>
    }
  ];

  function updateIncident(changedValues: Partial<IncidenteFormValues>, allValues: IncidenteFormValues) {
    if (changedValues.statusOperacional === 'ENCERRADO' && !allValues.parecerDpo?.trim()) {
      message.warning('Para encerrar, registre o parecer ou justificativa do DPO.');
    }
    setIncident({ ...allValues });
  }

  function handleSaveDraft() {
    message.success('Rascunho salvo localmente no protótipo.');
  }

  function handleSendToScreening() {
    form.setFieldValue('statusOperacional', 'EM_TRIAGEM');
    setIncident((current) => ({ ...current, statusOperacional: 'EM_TRIAGEM' }));
    message.success('Incidente enviado para triagem no fluxo simulado.');
  }

  function handleGenerateAction() {
    const nextAction: AcaoVinculada = {
      id: Date.now(),
      titulo: `Ação corretiva simulada ${actions.length + 1}`,
      status: 'PLANEJADA',
      responsavel: incident.responsavelInterno || 'Responsável interno'
    };
    setActions((current) => [nextAction, ...current]);
    message.success('Ação vinculada criada no estado local.');
  }

  function handleAddInteraction(values: NovaInteracaoForm) {
    const nextInteraction: InteracaoAnpd = {
      ...values,
      id: Date.now()
    };
    setInteractions((current) => [nextInteraction, ...current]);
    setDrawerOpen(false);
    drawerForm.resetFields();
    message.success('Interação adicionada à timeline.');
  }

  return (
    <div className="bo-page" style={{ maxWidth: 1480 }}>
      <div className="bo-page-header" style={{ marginBottom: 14 }}>
        <div>
          <Title level={2} className="bo-page-title">
            Incidente de Segurança
          </Title>
          <Text className="bo-page-subtitle">
            Registro, investigação, decisão regulatória e acompanhamento de ações.
          </Text>
        </div>
        <Space wrap>
          <Button icon={<FileProtectOutlined />} onClick={handleSaveDraft}>
            Salvar rascunho
          </Button>
          <Button type="primary" icon={<SendOutlined />} onClick={handleSendToScreening}>
            Enviar para triagem
          </Button>
        </Space>
      </div>

      <Space direction="vertical" size={14} style={{ width: '100%' }}>
        <Alert
          type="info"
          showIcon
          message="Este registro organiza a investigação do incidente. A decisão de comunicação à ANPD e aos titulares deve ser registrada pelo DPO com base nas evidências disponíveis."
        />

        <Card className="bo-section-card">
          <Steps
            size="small"
            current={activeStep}
            status={incident.statusOperacional === 'DESCARTADO' ? 'error' : 'process'}
            items={workflowSteps.map((step) => ({
              title: step.title,
              description: step.statuses.includes(incident.statusOperacional) ? formatEnum(incident.statusOperacional) : undefined
            }))}
          />
        </Card>

        <Row gutter={[14, 14]} align="top">
          <Col xs={24} xl={17}>
            <Row gutter={[14, 14]} align="top">
              <Col xs={24} md={5}>
                <Card
                  className="bo-section-card"
                  size="small"
                  title="Painéis"
                  style={{ position: 'sticky', top: 118 }}
                >
                  <Anchor
                    affix={false}
                    targetOffset={128}
                    items={sectionNavigationItems}
                  />
                </Card>
              </Col>

              <Col xs={24} md={19}>
                <Form
                  form={form}
                  layout="vertical"
                  initialValues={initialIncident}
                  onValuesChange={updateIncident}
                  requiredMark={false}
                >
                  <Space direction="vertical" size={14} style={{ width: '100%' }}>
                    <SectionCard id="identificacao" title="Identificação do incidente" icon={<AuditOutlined />}>
                  <Row gutter={[12, 0]}>
                    <Col xs={24} md={12}>
                      <Form.Item label="Empresa" name="empresa">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Unidade" name="unidade">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Área afetada" name="areaAfetada">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Responsável interno" name="responsavelInterno">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item label="Título do incidente" name="titulo">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Tipo de incidente" name="tipoIncidente">
                        <Select options={textOptions(tipoIncidenteOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Origem do registro" name="origemRegistro">
                        <Select options={textOptions(origemRegistroOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Data/hora de conhecimento" name="dataConhecimento">
                        <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Data/hora estimada da ocorrência" name="dataOcorrenciaEstimada">
                        <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Status operacional" name="statusOperacional">
                        <Select options={toOptions(statusOperacionalOptions)} />
                      </Form.Item>
                    </Col>
                  </Row>
                    </SectionCard>

                    <SectionCard id="contexto" title="Descrição e contexto" icon={<FileProtectOutlined />}>
                  <Row gutter={[12, 0]}>
                    <Col xs={24}>
                      <Form.Item label="Descrição inicial do ocorrido" name="descricaoInicial">
                        <TextArea rows={4} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Como o incidente foi identificado" name="formaIdentificacao">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Sistemas, processos ou bases afetadas" name="sistemasAfetados">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Há operador/fornecedor envolvido?" name="operadorFornecedorEnvolvido">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Nome do operador/fornecedor" name="nomeOperadorFornecedor">
                        <Input placeholder="Se aplicável" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="O controlador é a empresa do tenant?" name="controladorTenant">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item label="Observações internas" name="observacoesInternas">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                  </Row>
                    </SectionCard>

                    <SectionCard id="dados" title="Dados pessoais envolvidos" icon={<SafetyCertificateOutlined />}>
                  <Row gutter={[12, 0]}>
                    <Col xs={24} md={8}>
                      <Form.Item label="Envolve dados pessoais?" name="envolveDadosPessoais">
                        <DecisionRadio values={dadosPessoaisOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={16}>
                      <Form.Item label="Categorias de dados afetados" name="categoriasDados">
                        <Select mode="multiple" options={textOptions(categoriasDadosOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Dados sensíveis?" name="dadosSensiveis">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Dados de criança/adolescente?" name="dadosCriancaAdolescente">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Dados financeiros?" name="dadosFinanceiros">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Dados de autenticação/senhas/tokens?" name="dadosAutenticacao">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Dados protegidos por sigilo legal/profissional?" name="dadosSigiloLegal">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Titulares individualizáveis?" name="titularesIndividualizaveis">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Titulares afetados estimados" name="titularesAfetados">
                        <InputNumber min={0} style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Registros afetados estimados" name="registrosAfetados">
                        <InputNumber min={0} style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Dados criptografados/anonimizados?" name="dadosCriptografadosAnonimizados">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                  </Row>
                    </SectionCard>

                    <SectionCard id="risco" title="Impacto e risco" icon={<WarningOutlined />}>
                  <Row gutter={[12, 0]}>
                    <Col xs={24} md={12}>
                      <Form.Item label="Impacto em confidencialidade" name="impactoConfidencialidade">
                        <Select options={toOptions(impactoOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Impacto em integridade" name="impactoIntegridade">
                        <Select options={toOptions(impactoOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Impacto em disponibilidade" name="impactoDisponibilidade">
                        <Select options={toOptions(impactoOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Impacto em autenticidade" name="impactoAutenticidade">
                        <Select options={toOptions(impactoOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Possível dano material?" name="danoMaterial">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Possível dano moral/reputacional?" name="danoMoralReputacional">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Possível discriminação?" name="discriminacao">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Possível roubo de identidade/fraude?" name="rouboIdentidadeFraude">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Incidente em larga escala?" name="largaEscala">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Nível preliminar de risco" name="riscoPreliminar">
                        <Select options={toOptions(riscoOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item label="Justificativa do risco" name="justificativaRisco">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                  </Row>
                    </SectionCard>

                    <SectionCard id="medidas" title="Medidas adotadas" icon={<CheckCircleOutlined />}>
                  <Row gutter={[12, 0]}>
                    <Col xs={24}>
                      <Form.Item label="Medidas imediatas de contenção" name="medidasContencao">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Medidas técnicas adotadas" name="medidasTecnicas">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Medidas administrativas adotadas" name="medidasAdministrativas">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="O incidente foi contido?" name="incidenteContido">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Data/hora da contenção" name="dataContencao">
                        <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item label="Evidências anexas">
                        <Dragger
                          multiple
                          beforeUpload={() => false}
                          fileList={evidenceFiles}
                          onChange={({ fileList }) => setEvidenceFiles(fileList)}
                          onRemove={(file) => {
                            setEvidenceFiles((current) => current.filter((item) => item.uid !== file.uid));
                            return true;
                          }}
                        >
                          <p className="ant-upload-drag-icon">
                            <InboxOutlined />
                          </p>
                          <p className="ant-upload-text">Arraste evidências ou clique para anexar no protótipo</p>
                          <p className="ant-upload-hint">Upload visual fake. Nenhum arquivo é enviado ao servidor.</p>
                        </Dragger>
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                          <Text strong>Ações corretivas necessárias</Text>
                          <Button icon={<PlusOutlined />} onClick={handleGenerateAction}>
                            Gerar ação
                          </Button>
                        </Space>
                        <Form.Item name="acoesCorretivasNecessarias" style={{ marginBottom: 0 }}>
                          <TextArea rows={2} placeholder="Observações sobre ações necessárias" />
                        </Form.Item>
                        <Table
                          rowKey="id"
                          size="small"
                          pagination={false}
                          columns={actionColumns}
                          dataSource={actions}
                        />
                      </Space>
                    </Col>
                  </Row>
                    </SectionCard>

                    <SectionCard id="comunicacao" title="Comunicação regulatória e titulares" icon={<SendOutlined />}>
                  <Row gutter={[12, 0]}>
                    <Col xs={24} md={12}>
                      <Form.Item label="Status regulatório ANPD" name="statusRegulatorioAnpd">
                        <Select options={toOptions(statusRegulatorioOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Deve comunicar à ANPD?" name="deveComunicarAnpd">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item label="Justificativa da decisão" name="justificativaDecisao">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Tipo de comunicação" name="tipoComunicacao">
                        <Select options={textOptions(tipoComunicacaoOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Data limite estimada para ANPD" name="dataLimiteAnpd">
                        <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item label="Data de envio à ANPD" name="dataEnvioAnpd">
                        <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Número do processo SEI/ANPD" name="numeroProcessoSei">
                        <Input placeholder="Ex.: 00261.000000/2026-00" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Status da comunicação ANPD" name="statusComunicacaoAnpd">
                        <Select options={toOptions(statusRegulatorioOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Status comunicação titulares" name="statusComunicacaoTitulares">
                        <Select options={toOptions(statusTitularesOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Deve comunicar titulares?" name="deveComunicarTitulares">
                        <DecisionRadio values={decisaoOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Canal de comunicação aos titulares" name="canalComunicacaoTitulares">
                        <Select mode="multiple" options={textOptions(canaisTitularesOptions)} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Data de comunicação aos titulares" name="dataComunicacaoTitulares">
                        <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item label="Conteúdo/resumo da comunicação" name="resumoComunicacao">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Col>
                    <Col xs={24}>
                      <Form.Item label="Parecer/justificativa do DPO" name="parecerDpo">
                        <TextArea rows={4} placeholder="Registre a decisão do DPO e os fundamentos usados." />
                      </Form.Item>
                    </Col>
                  </Row>
                    </SectionCard>

                    <SectionCard id="anpd" title="Interações com a ANPD" icon={<CalendarOutlined />}>
                  <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Paragraph type="secondary" style={{ margin: 0 }}>
                        Timeline operacional da interação do DPO com a ANPD. Não substitui a comunicação formal.
                      </Paragraph>
                      <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerOpen(true)}>
                        Adicionar interação
                      </Button>
                    </Space>
                    <Timeline
                      items={interactions.map((item) => ({
                        color: item.status === 'ENCERRADO' ? 'green' : item.status === 'RESPONDIDO' ? 'blue' : 'orange',
                        children: (
                          <Card size="small">
                            <Space direction="vertical" size={6} style={{ width: '100%' }}>
                              <Space wrap>
                                <Text strong>{item.tipo}</Text>
                                <Tag color={statusInteracaoColors[item.status]}>{formatEnum(item.status)}</Tag>
                                {item.numeroDocumento && <Tag>{item.numeroDocumento}</Tag>}
                              </Space>
                              <Text type="secondary">
                                {formatDate(item.dataHora)} · Responsável: {item.responsavel}
                              </Text>
                              <Text>{item.descricao}</Text>
                              <Space wrap>
                                <Tag icon={<ClockCircleOutlined />}>Prazo: {formatDate(item.prazoResposta)}</Tag>
                                <Tag icon={<FileAddOutlined />}>Anexos: {item.anexos || 'sem anexos'}</Tag>
                              </Space>
                            </Space>
                          </Card>
                        )
                      }))}
                    />
                  </Space>
                    </SectionCard>
                  </Space>
                </Form>
              </Col>
            </Row>
          </Col>

          <Col xs={24} xl={7}>
            <div style={{ position: 'sticky', top: 118 }}>
              <Space direction="vertical" size={14} style={{ width: '100%' }}>
                <Card className="bo-section-card" title="Avaliação regulatória">
                  <Space direction="vertical" size="small">
                    <Tag color={regulatoryAssessment.color}>{regulatoryAssessment.label}</Tag>
                    <Text type="secondary">{regulatoryAssessment.description}</Text>
                    <Alert
                      type="warning"
                      showIcon
                      message="Avaliação preliminar"
                      description="Regra simulada para UX. A decisão final deve ser registrada pelo DPO com base nas evidências."
                    />
                  </Space>
                </Card>

                <Card className="bo-section-card" title="Prazo ANPD estimado">
                  <Space align="start">
                    <CalendarOutlined style={{ color: '#0a3b8f', marginTop: 3 }} />
                    <div>
                      <Text strong>{formatDate(anpdDeadline)}</Text>
                      <br />
                      <Text type="secondary">Estimado para protótipo: conhecimento + 3 dias.</Text>
                    </div>
                  </Space>
                </Card>

                <Card className="bo-section-card" title="Resumo rápido">
                  <Descriptions column={1} size="small">
                    <Descriptions.Item label="Status operacional">
                      <Tag color={statusColor(incident.statusOperacional)}>{formatEnum(incident.statusOperacional)}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Status regulatório">
                      <Tag color={statusColor(incident.statusRegulatorioAnpd)}>{formatEnum(incident.statusRegulatorioAnpd)}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Comunicação titulares">
                      <Tag color={statusColor(incident.statusComunicacaoTitulares)}>
                        {formatEnum(incident.statusComunicacaoTitulares)}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Risco preliminar">
                      <Tag color={statusColor(incident.riscoPreliminar)}>{formatEnum(incident.riscoPreliminar)}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Titulares afetados">
                      <Badge count={incident.titularesAfetados ?? 0} showZero color="#0a3b8f" />
                    </Descriptions.Item>
                    <Descriptions.Item label="Ações abertas">
                      <Badge count={openActions} showZero color="#ea4f9e" />
                    </Descriptions.Item>
                  </Descriptions>
                </Card>

                <Card className="bo-section-card" title="Ações vinculadas">
                  <List
                    size="small"
                    dataSource={actions}
                    renderItem={(action) => (
                      <List.Item>
                        <List.Item.Meta
                          title={action.titulo}
                          description={
                            <Space wrap>
                              <Tag color={statusAcaoColors[action.status]}>{formatEnum(action.status)}</Tag>
                              <Text type="secondary">{action.responsavel}</Text>
                            </Space>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </Card>

                {incident.statusOperacional === 'ENCERRADO' && closureMissingFields.length > 0 && (
                  <Alert
                    type="error"
                    showIcon
                    message="Bloqueio de encerramento"
                    description={`Campos críticos pendentes: ${closureMissingFields.join(', ')}.`}
                  />
                )}
              </Space>
            </div>
          </Col>
        </Row>
      </Space>

      <Drawer
        title="Adicionar interação com a ANPD"
        width={520}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        destroyOnClose
        extra={
          <Button type="primary" onClick={() => drawerForm.submit()}>
            Adicionar
          </Button>
        }
      >
        <Form
          form={drawerForm}
          layout="vertical"
          initialValues={{
            dataHora: dayjs(),
            responsavel: 'DPO',
            status: 'ABERTO'
          }}
          onFinish={handleAddInteraction}
          requiredMark={false}
        >
          <Form.Item label="Data/hora" name="dataHora" rules={[{ required: true, message: 'Informe a data/hora.' }]}>
            <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="Tipo" name="tipo" rules={[{ required: true, message: 'Informe o tipo.' }]}>
            <Select options={textOptions(tipoInteracaoOptions)} />
          </Form.Item>
          <Form.Item label="Número SEI/documento" name="numeroDocumento">
            <Input />
          </Form.Item>
          <Form.Item label="Responsável" name="responsavel" rules={[{ required: true, message: 'Informe o responsável.' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Descrição" name="descricao" rules={[{ required: true, message: 'Informe a descrição.' }]}>
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item label="Prazo de resposta" name="prazoResposta">
            <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="Status" name="status">
            <Select options={toOptions(['ABERTO', 'RESPONDIDO', 'ENCERRADO'] as const)} />
          </Form.Item>
          <Form.Item label="Anexos fake" name="anexos">
            <Input placeholder="Ex.: protocolo-anpd.pdf, oficio-resposta.pdf" />
          </Form.Item>
          <Divider />
          <Alert
            type="info"
            showIcon
            message="Protótipo sem integração"
            description="Esta interação é adicionada apenas em memória para validar fluxo e campos."
          />
        </Form>
      </Drawer>
    </div>
  );
}

export default IncidenteSegurancaPrototype;
