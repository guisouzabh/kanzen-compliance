import { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Drawer,
  Empty,
  Flex,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
  Space,
  Statistic,
  Steps,
  Table,
  Tabs,
  Tag,
  Timeline,
  Typography,
  message
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  AuditOutlined,
  CheckCircleOutlined,
  CommentOutlined,
  FileSearchOutlined,
  InboxOutlined,
  MessageOutlined,
  SafetyCertificateOutlined,
  SendOutlined,
  UserSwitchOutlined
} from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import type {
  FaleDpoDetails,
  IncidenteDetails,
  InternalNote,
  NewCaseInput,
  PrivacyCase,
  PrivacyCaseDetails,
  PrivacyMessage,
  RiscoPreliminar,
  TipoCaso,
  TitularidadeDetails
} from './types';
import { formatEnum, initialPrivacyCases, statusColors, tipoCasoColors, tipoCasoLabels, workflowByTipo } from './mockData';
import './CentralPrivacidadePrototype.css';

type ViewMode = 'home' | 'form' | 'success' | 'tracking' | 'dpo';
type DrawerMode = 'public-message' | 'dpo-response' | 'internal-note' | null;

interface PublicCaseFormValues {
  nomeSolicitante: string;
  emailSolicitante: string;
  telefone?: string;
  empresaRelacionada?: string;
  relacaoComEmpresa?: string;
  assunto: string;
  descricao?: string;
  mensagem?: string;
  anexos?: string;
  tipoDireito?: TitularidadeDetails['tipoDireito'];
  identificadorInterno?: string;
  categoriasDados?: string[];
  sistemasRelacionados?: string[];
  declaracaoVeracidade?: boolean;
  cientePrazo?: boolean;
  autorizacaoUsoDados?: boolean;
  comunicanteEhTitular?: IncidenteDetails['comunicanteEhTitular'];
  dataOcorrencia?: Dayjs;
  dataCiencia?: Dayjs;
  naturezaIncidente?: string;
  descricaoImpacto?: string;
  dadosPossivelmenteAfetados?: string[];
  titularesAfetadosEstimado?: number;
  medidasJaTomadas?: string;
  riscoPreliminar?: RiscoPreliminar;
  tipoContato?: FaleDpoDetails['tipoContato'];
  declaracaoNaoTitularidadeIncidente?: boolean;
}

interface InteractionDrawerValues {
  texto?: string;
  anexos?: string;
  tipoNota?: InternalNote['tipoNota'];
  resumo?: string;
  proximaAcao?: string;
  prazoProximaAcao?: Dayjs;
}

const { Title, Text, Paragraph } = Typography;

const relacaoOptions = ['Cliente', 'Ex-cliente', 'Colaborador', 'Candidato', 'Parceiro', 'Fornecedor', 'Outro'];
const categoriasOptions = ['Cadastro', 'Contato', 'Financeiro', 'Contratual', 'Saúde', 'Biometria', 'Navegação', 'Histórico de atendimento'];
const sistemasOptions = ['CRM', 'ERP', 'Portal do Cliente', 'Atendimento', 'Marketing', 'Financeiro', 'RH'];
const dadosAfetadosOptions = ['Nome', 'E-mail', 'Telefone', 'Endereço', 'Credenciais', 'Dados financeiros', 'Histórico comercial', 'Logs de acesso'];

const tipoDireitoOptions = [
  'CONFIRMACAO',
  'ACESSO',
  'CORRECAO',
  'ANONIMIZACAO_ELIMINACAO',
  'PORTABILIDADE',
  'REVOGACAO_CONSENTIMENTO',
  'INFORMACOES_COMPARTILHAMENTO',
  'OPOSICAO',
  'OUTRO'
];

const tipoContatoOptions = ['DUVIDA', 'SUGESTAO', 'SOLICITACAO_GERAL', 'ORIENTACAO', 'RECLAMACAO', 'ELOGIO', 'OUTRO'];
const riscoOptions: RiscoPreliminar[] = ['BAIXO', 'MEDIO', 'ALTO', 'CRITICO'];

function nowIso() {
  return new Date().toISOString();
}

function formatDate(value?: string) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: value.includes('T') ? 'short' : undefined
  }).format(new Date(value));
}

function parseLines(value?: string) {
  return (value ?? '')
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function generateProtocol(tipoCaso: TipoCaso, cases: PrivacyCase[]) {
  const prefixByType: Record<TipoCaso, string> = {
    TITULARIDADE: 'TIT',
    INCIDENTE: 'INC',
    FALE_DPO: 'DPO'
  };
  const year = new Date().getFullYear();
  const prefix = `${prefixByType[tipoCaso]}-${year}`;
  const nextNumber =
    cases.filter((item) => item.protocolo.startsWith(prefix)).length + 1;
  return `${prefix}-${String(nextNumber).padStart(4, '0')}`;
}

function sortNewest<T extends { data?: string; createdAt?: string }>(items: T[]) {
  return [...items].sort((a, b) => {
    const left = new Date(a.data ?? a.createdAt ?? 0).getTime();
    const right = new Date(b.data ?? b.createdAt ?? 0).getTime();
    return right - left;
  });
}

function StatusTag({ status }: { status: string }) {
  return <Tag color={statusColors[status] ?? 'default'}>{formatEnum(status)}</Tag>;
}

function TipoCasoTag({ tipoCaso }: { tipoCaso: TipoCaso }) {
  return <Tag color={tipoCasoColors[tipoCaso]}>{tipoCasoLabels[tipoCaso]}</Tag>;
}

function RiscoTag({ risco }: { risco?: string }) {
  if (!risco) return null;
  const color = risco === 'CRITICO' ? 'red' : risco === 'ALTO' ? 'volcano' : risco === 'MEDIO' ? 'gold' : 'green';
  return <Tag color={color}>Risco {formatEnum(risco)}</Tag>;
}

function PrivacyCenterHome({
  onOpenForm,
  onOpenTracking,
  onOpenDpo
}: {
  onOpenForm: (tipoCaso: TipoCaso) => void;
  onOpenTracking: () => void;
  onOpenDpo: () => void;
}) {
  return (
    <div className="privacy-prototype">
      <section className="privacy-hero">
        <div>
          <Text className="privacy-eyebrow">Protótipo navegável</Text>
          <Title level={2}>Central de Privacidade unificada</Title>
          <Paragraph>
            Três portas públicas para o solicitante e uma fila operacional única para DPO e comitê, com protocolos,
            mensagens públicas, notas internas e workflow por tipo de caso.
          </Paragraph>
        </div>
        <Space wrap>
          <Button icon={<FileSearchOutlined />} onClick={onOpenTracking}>
            Acompanhar solicitação
          </Button>
          <Button type="primary" icon={<AuditOutlined />} onClick={onOpenDpo}>
            Abrir painel DPO simulado
          </Button>
        </Space>
      </section>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card className="privacy-entry-card" hoverable>
            <Space direction="vertical" size="middle">
              <SafetyCertificateOutlined className="privacy-entry-icon privacy-entry-icon-blue" />
              <div>
                <Title level={4}>Exercer direitos de titular</Title>
                <Paragraph type="secondary">
                  Use para confirmação, acesso, correção, eliminação, portabilidade, revogação ou oposição ao tratamento.
                </Paragraph>
              </div>
              <Button type="primary" block onClick={() => onOpenForm('TITULARIDADE')}>
                Iniciar solicitação
              </Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card className="privacy-entry-card" hoverable>
            <Space direction="vertical" size="middle">
              <InboxOutlined className="privacy-entry-icon privacy-entry-icon-red" />
              <div>
                <Title level={4}>Comunicar possível incidente</Title>
                <Paragraph type="secondary">
                  Use quando houver suspeita ou confirmação de incidente envolvendo dados pessoais.
                </Paragraph>
              </div>
              <Button danger block onClick={() => onOpenForm('INCIDENTE')}>
                Comunicar incidente
              </Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card className="privacy-entry-card" hoverable>
            <Space direction="vertical" size="middle">
              <CommentOutlined className="privacy-entry-icon privacy-entry-icon-purple" />
              <div>
                <Title level={4}>Fale com o DPO</Title>
                <Paragraph type="secondary">
                  Use para dúvidas, orientações, sugestões e contatos gerais que não sejam titularidade nem incidente.
                </Paragraph>
              </div>
              <Button block onClick={() => onOpenForm('FALE_DPO')}>
                Falar com o DPO
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

function CommonRequesterFields() {
  return (
    <>
      <Row gutter={12}>
        <Col xs={24} md={12}>
          <Form.Item name="nomeSolicitante" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
            <Input placeholder="Nome completo" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="emailSolicitante"
            label="E-mail"
            rules={[
              { required: true, message: 'Informe o e-mail' },
              { type: 'email', message: 'Informe um e-mail válido' }
            ]}
          >
            <Input placeholder="email@empresa.com" />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={12}>
        <Col xs={24} md={8}>
          <Form.Item name="telefone" label="Telefone">
            <Input placeholder="Opcional" />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item name="empresaRelacionada" label="Empresa relacionada">
            <Input placeholder="Empresa ou unidade" />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item name="relacaoComEmpresa" label="Relação com a empresa">
            <Select placeholder="Selecione" options={relacaoOptions.map((item) => ({ value: item, label: item }))} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="assunto" label="Assunto" rules={[{ required: true, message: 'Informe o assunto' }]}>
        <Input />
      </Form.Item>
    </>
  );
}

function AttachmentsField() {
  return (
    <Form.Item name="anexos" label="Anexos simulados">
      <Input.TextArea rows={2} placeholder="Informe nomes de arquivos, um por linha. Ex.: evidencia.png" />
    </Form.Item>
  );
}

function PublicCaseForm({
  tipoCaso,
  onSubmit,
  onBack,
  onRedirect
}: {
  tipoCaso: TipoCaso;
  onSubmit: (input: NewCaseInput) => void;
  onBack: () => void;
  onRedirect: (tipoCaso: TipoCaso) => void;
}) {
  const [form] = Form.useForm<PublicCaseFormValues>();
  const titleByType: Record<TipoCaso, string> = {
    TITULARIDADE: 'Formulário de Solicitação de Titular',
    INCIDENTE: 'Formulário de Comunicação de Incidente',
    FALE_DPO: 'Fale com o DPO'
  };

  function buildDetails(values: PublicCaseFormValues): PrivacyCaseDetails {
    if (tipoCaso === 'TITULARIDADE') {
      return {
        tipoDireito: values.tipoDireito ?? 'OUTRO',
        identificadorInterno: values.identificadorInterno,
        categoriasDados: values.categoriasDados ?? [],
        sistemasRelacionados: values.sistemasRelacionados ?? [],
        verificacaoIdentidadeStatus: 'NAO_INICIADA',
        prazoResposta: '7 dias',
        declaracaoVeracidade: Boolean(values.declaracaoVeracidade),
        cientePrazo: Boolean(values.cientePrazo),
        autorizacaoUsoDados: Boolean(values.autorizacaoUsoDados)
      } satisfies TitularidadeDetails;
    }

    if (tipoCaso === 'INCIDENTE') {
      return {
        comunicanteEhTitular: values.comunicanteEhTitular ?? 'NAO_SEI',
        dataOcorrencia: values.dataOcorrencia?.format('YYYY-MM-DD'),
        dataCiencia: values.dataCiencia?.format('YYYY-MM-DD'),
        naturezaIncidente: values.naturezaIncidente ?? '',
        descricaoImpacto: values.descricaoImpacto ?? '',
        dadosPossivelmenteAfetados: values.dadosPossivelmenteAfetados ?? [],
        titularesAfetadosEstimado: values.titularesAfetadosEstimado ? String(values.titularesAfetadosEstimado) : undefined,
        medidasJaTomadas: values.medidasJaTomadas,
        riscoPreliminar: values.riscoPreliminar ?? 'BAIXO'
      } satisfies IncidenteDetails;
    }

    return {
        tipoContato: values.tipoContato ?? 'OUTRO',
      declaracaoNaoTitularidadeIncidente: Boolean(values.declaracaoNaoTitularidadeIncidente),
      autorizacaoUsoDados: Boolean(values.autorizacaoUsoDados)
    } satisfies FaleDpoDetails;
  }

  function handleFinish(values: PublicCaseFormValues) {
    onSubmit({
      tipoCaso,
      nomeSolicitante: values.nomeSolicitante.trim(),
      emailSolicitante: values.emailSolicitante.trim(),
      telefone: values.telefone?.trim(),
      empresaRelacionada: values.empresaRelacionada?.trim(),
      relacaoComEmpresa: values.relacaoComEmpresa,
      assunto: values.assunto.trim(),
      descricao: values.descricao?.trim() || values.mensagem?.trim() || '',
      anexos: parseLines(values.anexos),
      detalhes: buildDetails(values)
    });
    form.resetFields();
  }

  return (
    <div className="privacy-prototype">
      <Card>
        <Flex justify="space-between" align="start" gap={16} wrap>
          <div>
            <Text className="privacy-eyebrow">{tipoCasoLabels[tipoCaso]}</Text>
            <Title level={3}>{titleByType[tipoCaso]}</Title>
          </div>
          <Button onClick={onBack}>Voltar</Button>
        </Flex>

        {tipoCaso === 'TITULARIDADE' && (
          <Alert
            showIcon
            type="info"
            message="Prazo de resposta: 7 dias"
            description="Solicite apenas os dados necessários para identificar o vínculo. Evite inserir documentos sensíveis quando não forem indispensáveis."
            style={{ marginBottom: 16 }}
          />
        )}

        {tipoCaso === 'INCIDENTE' && (
          <Alert
            showIcon
            type="warning"
            message="Canal para suspeita ou confirmação de incidente com dados pessoais"
            description="Informe evidências, impacto percebido e medidas já tomadas para apoiar a triagem inicial."
            style={{ marginBottom: 16 }}
          />
        )}

        {tipoCaso === 'FALE_DPO' && (
          <Alert
            showIcon
            type="info"
            message="Este canal não substitui titularidade nem comunicação de incidente"
            description={
              <Space wrap>
                <span>Se seu caso for um direito de titular ou incidente, use o canal adequado.</span>
                <Button size="small" onClick={() => onRedirect('TITULARIDADE')}>
                  Ir para titularidade
                </Button>
                <Button size="small" danger onClick={() => onRedirect('INCIDENTE')}>
                  Ir para incidente
                </Button>
              </Space>
            }
            style={{ marginBottom: 16 }}
          />
        )}

        <Form layout="vertical" form={form} onFinish={handleFinish} requiredMark={false}>
          <CommonRequesterFields />

          {tipoCaso === 'TITULARIDADE' && (
            <>
              <Row gutter={12}>
                <Col xs={24} md={12}>
                  <Form.Item name="tipoDireito" label="Tipo de direito" rules={[{ required: true, message: 'Selecione o direito' }]}>
                    <Select options={tipoDireitoOptions.map((item) => ({ value: item, label: formatEnum(item) }))} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="identificadorInterno" label="Identificador interno opcional">
                    <Input placeholder="Matrícula, código de cliente ou referência interna" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="descricao" label="Descrição" rules={[{ required: true, message: 'Descreva a solicitação' }]}>
                <Input.TextArea rows={4} />
              </Form.Item>
              <Row gutter={12}>
                <Col xs={24} md={12}>
                  <Form.Item name="categoriasDados" label="Categorias de dados">
                    <Select mode="multiple" options={categoriasOptions.map((item) => ({ value: item, label: item }))} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="sistemasRelacionados" label="Sistemas relacionados">
                    <Select mode="multiple" options={sistemasOptions.map((item) => ({ value: item, label: item }))} />
                  </Form.Item>
                </Col>
              </Row>
              <AttachmentsField />
              <Form.Item name="declaracaoVeracidade" valuePropName="checked" rules={[{ validator: (_, checked) => (checked ? Promise.resolve() : Promise.reject(new Error('Confirme a declaração'))) }]}>
                <Checkbox>Declaro que as informações prestadas são verdadeiras.</Checkbox>
              </Form.Item>
              <Form.Item name="cientePrazo" valuePropName="checked" rules={[{ validator: (_, checked) => (checked ? Promise.resolve() : Promise.reject(new Error('Confirme a ciência do prazo'))) }]}>
                <Checkbox>Estou ciente do prazo de resposta de 7 dias.</Checkbox>
              </Form.Item>
              <Form.Item name="autorizacaoUsoDados" valuePropName="checked" rules={[{ validator: (_, checked) => (checked ? Promise.resolve() : Promise.reject(new Error('Autorize o uso dos dados'))) }]}>
                <Checkbox>Autorizo o uso dos dados informados para tratamento desta solicitação.</Checkbox>
              </Form.Item>
            </>
          )}

          {tipoCaso === 'INCIDENTE' && (
            <>
              <Row gutter={12}>
                <Col xs={24} md={8}>
                  <Form.Item name="comunicanteEhTitular" label="Comunicante é titular?" rules={[{ required: true }]}>
                    <Radio.Group>
                      <Radio value="SIM">Sim</Radio>
                      <Radio value="NAO">Não</Radio>
                      <Radio value="NAO_SEI">Não sei</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item name="dataOcorrencia" label="Data de ocorrência">
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item name="dataCiencia" label="Data de ciência">
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="naturezaIncidente" label="Natureza do incidente" rules={[{ required: true, message: 'Informe a natureza' }]}>
                <Input placeholder="Ex.: acesso indevido, perda, compartilhamento incorreto" />
              </Form.Item>
              <Form.Item name="descricao" label="Descrição" rules={[{ required: true, message: 'Descreva o incidente' }]}>
                <Input.TextArea rows={4} />
              </Form.Item>
              <Form.Item name="descricaoImpacto" label="Impacto percebido" rules={[{ required: true, message: 'Informe o impacto percebido' }]}>
                <Input.TextArea rows={3} />
              </Form.Item>
              <Row gutter={12}>
                <Col xs={24} md={10}>
                  <Form.Item name="dadosPossivelmenteAfetados" label="Dados possivelmente afetados">
                    <Select mode="multiple" options={dadosAfetadosOptions.map((item) => ({ value: item, label: item }))} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={7}>
                  <Form.Item name="titularesAfetadosEstimado" label="Titulares afetados estimado">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={7}>
                  <Form.Item name="riscoPreliminar" label="Risco preliminar" rules={[{ required: true, message: 'Selecione o risco' }]}>
                    <Select options={riscoOptions.map((item) => ({ value: item, label: formatEnum(item) }))} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="medidasJaTomadas" label="Medidas já tomadas">
                <Input.TextArea rows={2} />
              </Form.Item>
              <AttachmentsField />
              <Form.Item name="autorizacaoUsoDados" valuePropName="checked" rules={[{ validator: (_, checked) => (checked ? Promise.resolve() : Promise.reject(new Error('Autorize o uso dos dados'))) }]}>
                <Checkbox>Autorizo o uso dos dados informados para tratar esta comunicação.</Checkbox>
              </Form.Item>
            </>
          )}

          {tipoCaso === 'FALE_DPO' && (
            <>
              <Form.Item name="tipoContato" label="Tipo de contato" rules={[{ required: true, message: 'Selecione o tipo de contato' }]}>
                <Select options={tipoContatoOptions.map((item) => ({ value: item, label: formatEnum(item) }))} />
              </Form.Item>
              <Form.Item name="mensagem" label="Mensagem" rules={[{ required: true, message: 'Informe a mensagem' }]}>
                <Input.TextArea rows={4} />
              </Form.Item>
              <AttachmentsField />
              <Form.Item name="declaracaoNaoTitularidadeIncidente" valuePropName="checked" rules={[{ validator: (_, checked) => (checked ? Promise.resolve() : Promise.reject(new Error('Confirme a declaração'))) }]}>
                <Checkbox>Entendo que este canal não é para exercício de direito de titular nem comunicação de incidente.</Checkbox>
              </Form.Item>
              <Form.Item name="autorizacaoUsoDados" valuePropName="checked" rules={[{ validator: (_, checked) => (checked ? Promise.resolve() : Promise.reject(new Error('Autorize o uso dos dados'))) }]}>
                <Checkbox>Autorizo o uso dos dados informados para resposta pelo portal.</Checkbox>
              </Form.Item>
            </>
          )}

          <Flex justify="end" gap={8} wrap>
            <Button onClick={onBack}>Cancelar</Button>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
              Enviar e gerar protocolo
            </Button>
          </Flex>
        </Form>
      </Card>
    </div>
  );
}

function SuccessScreen({
  protocolo,
  email,
  onTrack,
  onHome
}: {
  protocolo: string;
  email: string;
  onTrack: () => void;
  onHome: () => void;
}) {
  return (
    <div className="privacy-prototype">
      <Card className="privacy-success-card">
        <CheckCircleOutlined className="privacy-success-icon" />
        <Title level={3}>Solicitação registrada</Title>
        <Paragraph type="secondary">
          Use o protocolo e o e-mail informado para acompanhar mensagens, status e anexos simulados pelo portal.
        </Paragraph>
        <div className="privacy-protocol-box">{protocolo}</div>
        <Text type="secondary">E-mail de acompanhamento: {email}</Text>
        <Divider />
        <Space wrap>
          <Button type="primary" onClick={onTrack}>
            Acompanhar agora
          </Button>
          <Button onClick={onHome}>Voltar para Central de Privacidade</Button>
        </Space>
      </Card>
    </div>
  );
}

function PublicTimeline({ messages }: { messages: PrivacyMessage[] }) {
  const items = sortNewest(messages).map((item) => ({
    color: item.autor === 'DPO' ? 'blue' : item.autor === 'SISTEMA' ? 'gray' : 'green',
    children: (
      <Space direction="vertical" size={2}>
        <Space wrap>
          <Tag>{formatEnum(item.autor)}</Tag>
          <Text type="secondary">{formatDate(item.data)}</Text>
        </Space>
        <Text>{item.texto}</Text>
      </Space>
    )
  }));

  return items.length ? <Timeline items={items} /> : <Empty description="Sem mensagens públicas" />;
}

function CaseTracking({
  cases,
  prefillProtocol,
  prefillEmail,
  onBack,
  onOpenMessage
}: {
  cases: PrivacyCase[];
  prefillProtocol?: string;
  prefillEmail?: string;
  onBack: () => void;
  onOpenMessage: (caseId: string) => void;
}) {
  const [form] = Form.useForm();
  const [trackedCaseId, setTrackedCaseId] = useState<string | null>(null);
  const trackedCase = cases.find((item) => item.id === trackedCaseId) ?? null;

  function handleSearch(values: { protocolo: string; email: string }) {
    const found = cases.find(
      (item) =>
        item.protocolo.toUpperCase() === values.protocolo.trim().toUpperCase() &&
        item.emailSolicitante.toLowerCase() === values.email.trim().toLowerCase()
    );
    if (!found) {
      setTrackedCaseId(null);
      message.warning('Nenhum caso encontrado para protocolo e e-mail informados.');
      return;
    }
    setTrackedCaseId(found.id);
  }

  return (
    <div className="privacy-prototype">
      <Card>
        <Flex justify="space-between" align="start" gap={16} wrap>
          <div>
            <Text className="privacy-eyebrow">Portal público</Text>
            <Title level={3}>Acompanhar solicitação</Title>
            <Paragraph type="secondary">
              Informe protocolo e e-mail para consultar apenas informações públicas do caso.
            </Paragraph>
          </div>
          <Button onClick={onBack}>Voltar</Button>
        </Flex>

        <Form
          layout="vertical"
          form={form}
          onFinish={handleSearch}
          initialValues={{ protocolo: prefillProtocol, email: prefillEmail }}
        >
          <Row gutter={12}>
            <Col xs={24} md={10}>
              <Form.Item name="protocolo" label="Protocolo" rules={[{ required: true, message: 'Informe o protocolo' }]}>
                <Input placeholder="TIT-2026-0001" />
              </Form.Item>
            </Col>
            <Col xs={24} md={10}>
              <Form.Item name="email" label="E-mail" rules={[{ required: true, message: 'Informe o e-mail' }]}>
                <Input placeholder="email@empresa.com" />
              </Form.Item>
            </Col>
            <Col xs={24} md={4}>
              <Form.Item label=" ">
                <Button type="primary" htmlType="submit" block icon={<FileSearchOutlined />}>
                  Buscar
                </Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>

        {trackedCase && (
          <div className="privacy-tracking-result">
            <Flex justify="space-between" align="center" gap={12} wrap>
              <Space wrap>
                <Text strong className="privacy-protocol-inline">{trackedCase.protocolo}</Text>
                <TipoCasoTag tipoCaso={trackedCase.tipoCaso} />
                <StatusTag status={trackedCase.status} />
              </Space>
              <Button type="primary" icon={<MessageOutlined />} onClick={() => onOpenMessage(trackedCase.id)}>
                Enviar nova mensagem ao DPO
              </Button>
            </Flex>
            <Descriptions size="small" column={{ xs: 1, md: 2 }} bordered style={{ marginTop: 16 }}>
              <Descriptions.Item label="Criado em">{formatDate(trackedCase.createdAt)}</Descriptions.Item>
              <Descriptions.Item label="Canal de resposta">{trackedCase.canalResposta}</Descriptions.Item>
              <Descriptions.Item label="Assunto">{trackedCase.assunto}</Descriptions.Item>
              <Descriptions.Item label="Resumo">{trackedCase.descricao}</Descriptions.Item>
              <Descriptions.Item label="Anexos simulados" span={2}>
                {trackedCase.anexos.length ? trackedCase.anexos.map((item) => <Tag key={item}>{item}</Tag>) : 'Nenhum anexo'}
              </Descriptions.Item>
            </Descriptions>
            <Divider orientation="left">Histórico com o DPO</Divider>
            <PublicTimeline messages={trackedCase.messages} />
          </div>
        )}
      </Card>
    </div>
  );
}

function Metrics({ cases }: { cases: PrivacyCase[] }) {
  const metrics = useMemo(() => {
    const incidentsCritical = cases.filter((item) => {
      if (item.tipoCaso !== 'INCIDENTE') return false;
      const details = item.detalhes as IncidenteDetails;
      return ['ALTO', 'CRITICO'].includes(details.riscoPreliminar);
    }).length;

    return [
      { label: 'Total', value: cases.length },
      { label: 'Titularidade', value: cases.filter((item) => item.tipoCaso === 'TITULARIDADE').length },
      { label: 'Incidentes', value: cases.filter((item) => item.tipoCaso === 'INCIDENTE').length },
      { label: 'Fale com DPO', value: cases.filter((item) => item.tipoCaso === 'FALE_DPO').length },
      { label: 'Novos/recebidos', value: cases.filter((item) => item.status === 'RECEBIDO').length },
      { label: 'Em análise', value: cases.filter((item) => ['EM_ANALISE', 'TRIAGEM', 'AVALIACAO_RISCO'].includes(item.status)).length },
      { label: 'Aguardando solicitante', value: cases.filter((item) => item.status === 'AGUARDANDO_SOLICITANTE').length },
      { label: 'Concluídos', value: cases.filter((item) => item.status === 'CONCLUIDO').length },
      { label: 'Críticos', value: incidentsCritical }
    ];
  }, [cases]);

  return (
    <Row gutter={[12, 12]}>
      {metrics.map((item) => (
        <Col xs={12} md={8} xl={4} key={item.label}>
          <Card size="small">
            <Statistic title={item.label} value={item.value} />
          </Card>
        </Col>
      ))}
    </Row>
  );
}

function DpoDashboard({
  cases,
  onBack,
  onOpenDetail
}: {
  cases: PrivacyCase[];
  onBack: () => void;
  onOpenDetail: (caseId: string) => void;
}) {
  const [tipoFilter, setTipoFilter] = useState<TipoCaso | 'TODOS'>('TODOS');
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [query, setQuery] = useState('');

  const filteredCases = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return cases.filter((item) => {
      const matchesType = tipoFilter === 'TODOS' || item.tipoCaso === tipoFilter;
      const matchesStatus = statusFilter === 'TODOS' || item.status === statusFilter;
      const matchesQuery =
        !normalizedQuery ||
        [item.protocolo, item.nomeSolicitante, item.assunto].some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesType && matchesStatus && matchesQuery;
    });
  }, [cases, query, statusFilter, tipoFilter]);

  const statusOptions = Array.from(new Set(cases.map((item) => item.status)));
  const columns: ColumnsType<PrivacyCase> = [
    {
      title: 'Protocolo',
      dataIndex: 'protocolo',
      render: (value, record) => (
        <Space direction="vertical" size={2}>
          <Text strong>{value}</Text>
          <TipoCasoTag tipoCaso={record.tipoCaso} />
        </Space>
      )
    },
    {
      title: 'Solicitante',
      dataIndex: 'nomeSolicitante',
      responsive: ['md']
    },
    {
      title: 'Assunto',
      dataIndex: 'assunto'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (value) => <StatusTag status={value} />
    },
    {
      title: 'Criticidade',
      render: (_, record) => (record.tipoCaso === 'INCIDENTE' ? <RiscoTag risco={(record.detalhes as IncidenteDetails).riscoPreliminar} /> : <Text type="secondary">-</Text>)
    },
    {
      title: 'Atualizado',
      dataIndex: 'updatedAt',
      responsive: ['lg'],
      render: formatDate
    }
  ];

  return (
    <div className="privacy-prototype">
      <Card>
        <Flex justify="space-between" align="start" gap={16} wrap>
          <div>
            <Text className="privacy-eyebrow">Painel interno simulado</Text>
            <Title level={3}>Fila única DPO / Comitê</Title>
          </div>
          <Button onClick={onBack}>Voltar para portal público</Button>
        </Flex>

        <Metrics cases={cases} />

        <Card size="small" className="privacy-filter-card">
          <Row gutter={12}>
            <Col xs={24} md={7}>
              <Select
                value={tipoFilter}
                onChange={setTipoFilter}
                style={{ width: '100%' }}
                options={[
                  { value: 'TODOS', label: 'Todos os tipos' },
                  ...Object.entries(tipoCasoLabels).map(([value, label]) => ({ value, label }))
                ]}
              />
            </Col>
            <Col xs={24} md={7}>
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: '100%' }}
                options={[
                  { value: 'TODOS', label: 'Todos os status' },
                  ...statusOptions.map((item) => ({ value: item, label: formatEnum(item) }))
                ]}
              />
            </Col>
            <Col xs={24} md={10}>
              <Input.Search
                allowClear
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por protocolo, solicitante ou assunto"
              />
            </Col>
          </Row>
        </Card>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredCases}
          pagination={{ pageSize: 6 }}
          onRow={(record) => ({
            onClick: () => onOpenDetail(record.id)
          })}
          rowClassName="privacy-clickable-row"
        />
      </Card>
    </div>
  );
}

function DetailsByType({ item }: { item: PrivacyCase }) {
  if (item.tipoCaso === 'TITULARIDADE') {
    const details = item.detalhes as TitularidadeDetails;
    return (
      <Descriptions size="small" column={{ xs: 1, md: 2 }} bordered>
        <Descriptions.Item label="Tipo de direito">{formatEnum(details.tipoDireito)}</Descriptions.Item>
        <Descriptions.Item label="Verificação de identidade">{formatEnum(details.verificacaoIdentidadeStatus)}</Descriptions.Item>
        <Descriptions.Item label="Prazo">{details.prazoResposta}</Descriptions.Item>
        <Descriptions.Item label="Identificador interno">{details.identificadorInterno || 'Não informado'}</Descriptions.Item>
        <Descriptions.Item label="Categorias" span={2}>{details.categoriasDados.map((value) => <Tag key={value}>{value}</Tag>)}</Descriptions.Item>
        <Descriptions.Item label="Sistemas" span={2}>{details.sistemasRelacionados.map((value) => <Tag key={value}>{value}</Tag>)}</Descriptions.Item>
      </Descriptions>
    );
  }

  if (item.tipoCaso === 'INCIDENTE') {
    const details = item.detalhes as IncidenteDetails;
    return (
      <Descriptions size="small" column={{ xs: 1, md: 2 }} bordered>
        <Descriptions.Item label="Comunicante é titular?">{formatEnum(details.comunicanteEhTitular)}</Descriptions.Item>
        <Descriptions.Item label="Risco preliminar"><RiscoTag risco={details.riscoPreliminar} /></Descriptions.Item>
        <Descriptions.Item label="Data ocorrência">{details.dataOcorrencia ? formatDate(details.dataOcorrencia) : '-'}</Descriptions.Item>
        <Descriptions.Item label="Data ciência">{details.dataCiencia ? formatDate(details.dataCiencia) : '-'}</Descriptions.Item>
        <Descriptions.Item label="Natureza">{details.naturezaIncidente}</Descriptions.Item>
        <Descriptions.Item label="Titulares afetados">{details.titularesAfetadosEstimado || '-'}</Descriptions.Item>
        <Descriptions.Item label="Dados afetados" span={2}>{details.dadosPossivelmenteAfetados.map((value) => <Tag key={value}>{value}</Tag>)}</Descriptions.Item>
        <Descriptions.Item label="Impacto" span={2}>{details.descricaoImpacto}</Descriptions.Item>
        <Descriptions.Item label="Medidas tomadas" span={2}>{details.medidasJaTomadas || '-'}</Descriptions.Item>
      </Descriptions>
    );
  }

  const details = item.detalhes as FaleDpoDetails;
  return (
    <Descriptions size="small" column={{ xs: 1, md: 2 }} bordered>
      <Descriptions.Item label="Tipo de contato">{formatEnum(details.tipoContato)}</Descriptions.Item>
      <Descriptions.Item label="Declaração de canal correto">{details.declaracaoNaoTitularidadeIncidente ? 'Sim' : 'Não'}</Descriptions.Item>
      <Descriptions.Item label="Autorização de uso dos dados">{details.autorizacaoUsoDados ? 'Sim' : 'Não'}</Descriptions.Item>
    </Descriptions>
  );
}

function InternalTimeline({ logs }: { logs: PrivacyCase['workflowLogs'] }) {
  const items = sortNewest(logs).map((item) => ({
    color: 'blue',
    children: (
      <Space direction="vertical" size={2}>
        <Space wrap>
          <Text strong>{item.acao}</Text>
          <Text type="secondary">{formatDate(item.data)}</Text>
        </Space>
        <Text type="secondary">{item.responsavelInterno}</Text>
        {(item.de || item.para) && <Text>{item.de ? `${formatEnum(item.de)} -> ` : ''}{item.para ? formatEnum(item.para) : ''}</Text>}
      </Space>
    )
  }));
  return items.length ? <Timeline items={items} /> : <Empty description="Sem logs internos" />;
}

function InternalNotes({ notes }: { notes: InternalNote[] }) {
  const items = sortNewest(notes).map((item) => ({
    color: item.tipoNota === 'DECISAO' ? 'red' : 'purple',
    children: (
      <Space direction="vertical" size={2}>
        <Space wrap>
          <Tag color="purple">{formatEnum(item.tipoNota)}</Tag>
          <Text strong>{item.responsavelInterno}</Text>
          <Text type="secondary">{formatDate(item.data)}</Text>
        </Space>
        <Text>{item.resumo}</Text>
        {item.proximaAcao && <Text type="secondary">Próxima ação: {item.proximaAcao}</Text>}
        {item.prazoProximaAcao && <Text type="secondary">Prazo: {formatDate(item.prazoProximaAcao)}</Text>}
      </Space>
    )
  }));
  return items.length ? <Timeline items={items} /> : <Empty description="Sem notas internas" />;
}

function CaseDetail({
  item,
  onBack,
  onStatusChange,
  onOpenResponse,
  onOpenNote,
  onCreateIncident,
  onRedirectType
}: {
  item: PrivacyCase;
  onBack: () => void;
  onStatusChange: (status: string) => void;
  onOpenResponse: () => void;
  onOpenNote: () => void;
  onCreateIncident: () => void;
  onRedirectType: (tipoCaso: TipoCaso) => void;
}) {
  const workflow = workflowByTipo[item.tipoCaso];
  const current = Math.max(0, workflow.indexOf(item.status));

  return (
    <div className="privacy-prototype">
      <Card>
        <Flex justify="space-between" align="start" gap={16} wrap>
          <Space direction="vertical" size={6}>
            <Space wrap>
              <Text strong className="privacy-protocol-inline">{item.protocolo}</Text>
              <TipoCasoTag tipoCaso={item.tipoCaso} />
              <StatusTag status={item.status} />
              {item.tipoCaso === 'INCIDENTE' && <RiscoTag risco={(item.detalhes as IncidenteDetails).riscoPreliminar} />}
            </Space>
            <Text type="secondary">Criado em {formatDate(item.createdAt)} · Atualizado em {formatDate(item.updatedAt)}</Text>
          </Space>
          <Space wrap>
            <Button onClick={onOpenResponse} icon={<MessageOutlined />} type="primary">
              Responder solicitante
            </Button>
            <Button onClick={onOpenNote} icon={<AuditOutlined />}>
              Adicionar nota interna
            </Button>
            {item.tipoCaso === 'INCIDENTE' && (
              <Button onClick={onCreateIncident} danger icon={<SafetyCertificateOutlined />} disabled={Boolean(item.incidenteGerado)}>
                Criar incidente
              </Button>
            )}
            <Button onClick={onBack}>Voltar</Button>
          </Space>
        </Flex>

        <Divider orientation="left">Workflow operacional</Divider>
        <Steps
          size="small"
          current={current}
          type="navigation"
          onChange={(index) => onStatusChange(workflow[index])}
          items={workflow.map((status) => ({ title: formatEnum(status) }))}
        />

        <Divider orientation="left">Redirecionar tipo de caso</Divider>
        <Space wrap>
          {Object.entries(tipoCasoLabels).map(([value, label]) => (
            <Button
              key={value}
              disabled={value === item.tipoCaso}
              onClick={() => onRedirectType(value as TipoCaso)}
              icon={<UserSwitchOutlined />}
            >
              {label}
            </Button>
          ))}
        </Space>

        <Divider orientation="left">Dados do solicitante</Divider>
        <Descriptions size="small" column={{ xs: 1, md: 2 }} bordered>
          <Descriptions.Item label="Nome">{item.nomeSolicitante}</Descriptions.Item>
          <Descriptions.Item label="E-mail">{item.emailSolicitante}</Descriptions.Item>
          <Descriptions.Item label="Telefone">{item.telefone || '-'}</Descriptions.Item>
          <Descriptions.Item label="Empresa relacionada">{item.empresaRelacionada || '-'}</Descriptions.Item>
          <Descriptions.Item label="Relação">{item.relacaoComEmpresa || '-'}</Descriptions.Item>
          <Descriptions.Item label="Responsável interno">{item.responsavelInterno || '-'}</Descriptions.Item>
        </Descriptions>

        <Divider orientation="left">Classificação e detalhes</Divider>
        <DetailsByType item={item} />

        <Divider orientation="left">Mensagem original</Divider>
        <Card size="small" className="privacy-muted-card">
          <Text strong>{item.assunto}</Text>
          <Paragraph style={{ marginTop: 8, marginBottom: 0 }}>{item.descricao}</Paragraph>
        </Card>

        <Divider orientation="left">Anexos simulados</Divider>
        {item.anexos.length ? item.anexos.map((name) => <Tag key={name}>{name}</Tag>) : <Text type="secondary">Nenhum anexo</Text>}

        {item.tipoCaso === 'INCIDENTE' && (
          <Card size="small" className="privacy-muted-card" style={{ marginTop: 16 }}>
            <Flex justify="space-between" gap={12} wrap>
              <Space direction="vertical" size={2}>
                <Text strong>Handoff para cadastro de incidente</Text>
                <Text type="secondary">
                  A comunicação é uma entrada simples. A investigação, contenção, ANPD e plano pós-incidente ficam no cadastro de incidente.
                </Text>
                {item.incidenteGerado && (
                  <Space wrap>
                    <Tag color="red">{item.incidenteGerado.codigo}</Tag>
                    <Text type="secondary">Criado em {formatDate(item.incidenteGerado.criadoEm)} por {item.incidenteGerado.criadoPor}</Text>
                  </Space>
                )}
              </Space>
              <Button type="primary" danger onClick={onCreateIncident} disabled={Boolean(item.incidenteGerado)}>
                Criar incidente
              </Button>
            </Flex>
          </Card>
        )}

        <Tabs
          className="privacy-detail-tabs"
          items={[
            {
              key: 'messages',
              label: 'Histórico com o solicitante',
              children: <PublicTimeline messages={item.messages} />
            },
            {
              key: 'notes',
              label: 'Notas internas',
              children: <InternalNotes notes={item.internalNotes} />
            },
            {
              key: 'logs',
              label: 'Linha do tempo interna',
              children: <InternalTimeline logs={item.workflowLogs} />
            }
          ]}
        />
      </Card>
    </div>
  );
}

function InteractionDrawer({
  open,
  mode,
  onClose,
  onSubmit
}: {
  open: boolean;
  mode: DrawerMode;
  onClose: () => void;
  onSubmit: (values: InteractionDrawerValues) => void;
}) {
  const [form] = Form.useForm<InteractionDrawerValues>();
  const isNote = mode === 'internal-note';
  const title =
    mode === 'public-message'
      ? 'Enviar mensagem ao DPO'
      : mode === 'dpo-response'
        ? 'Responder solicitante'
        : 'Adicionar nota interna';

  function handleFinish(values: InteractionDrawerValues) {
    onSubmit(values);
    form.resetFields();
  }

  return (
    <Drawer title={title} open={open} onClose={onClose} width={520} destroyOnClose>
      <Form layout="vertical" form={form} onFinish={handleFinish}>
        {isNote ? (
          <>
            <Form.Item name="tipoNota" label="Tipo de nota" rules={[{ required: true, message: 'Selecione o tipo' }]}>
              <Select
                options={['TRIAGEM', 'ORIENTACAO_INTERNA', 'ENCAMINHAMENTO', 'OBSERVACAO', 'DECISAO', 'OUTRO'].map((item) => ({
                  value: item,
                  label: formatEnum(item)
                }))}
              />
            </Form.Item>
            <Form.Item name="resumo" label="Resumo" rules={[{ required: true, message: 'Informe o resumo' }]}>
              <Input.TextArea rows={4} />
            </Form.Item>
            <Form.Item name="proximaAcao" label="Próxima ação">
              <Input />
            </Form.Item>
            <Form.Item name="prazoProximaAcao" label="Prazo da próxima ação">
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item name="texto" label="Mensagem" rules={[{ required: true, message: 'Informe a mensagem' }]}>
              <Input.TextArea rows={5} />
            </Form.Item>
            <Form.Item name="anexos" label="Anexos simulados">
              <Input.TextArea rows={2} placeholder="Nomes dos arquivos, um por linha" />
            </Form.Item>
          </>
        )}
        <Flex justify="end" gap={8}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="primary" htmlType="submit">
            Salvar
          </Button>
        </Flex>
      </Form>
    </Drawer>
  );
}

function CentralPrivacidadePrototype() {
  const [cases, setCases] = useState<PrivacyCase[]>(initialPrivacyCases);
  const [view, setView] = useState<ViewMode>('home');
  const [selectedType, setSelectedType] = useState<TipoCaso>('TITULARIDADE');
  const [successData, setSuccessData] = useState<{ protocolo: string; email: string } | null>(null);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const selectedCase = cases.find((item) => item.id === selectedCaseId) ?? null;

  function openForm(tipoCaso: TipoCaso) {
    setSelectedType(tipoCaso);
    setView('form');
  }

  function handleCreateCase(input: NewCaseInput) {
    const createdAt = nowIso();
    const protocolo = generateProtocol(input.tipoCaso, cases);
    const newCase: PrivacyCase = {
      id: `case-${Date.now()}`,
      tenantId: 1,
      empresaId: 1,
      tipoCaso: input.tipoCaso,
      protocolo,
      status: 'RECEBIDO',
      createdAt,
      updatedAt: createdAt,
      nomeSolicitante: input.nomeSolicitante,
      emailSolicitante: input.emailSolicitante,
      telefone: input.telefone,
      empresaRelacionada: input.empresaRelacionada,
      relacaoComEmpresa: input.relacaoComEmpresa,
      assunto: input.assunto,
      descricao: input.descricao,
      canalResposta: 'PORTAL',
      responsavelInterno: 'Fila DPO',
      anexos: input.anexos,
      messages: [
        {
          id: `msg-${Date.now()}`,
          data: createdAt,
          autor: 'SOLICITANTE',
          texto: `${tipoCasoLabels[input.tipoCaso]} registrada pelo portal.`,
          visibilidade: 'PUBLICA'
        }
      ],
      internalNotes: [
        {
          id: `note-${Date.now()}`,
          data: createdAt,
          responsavelInterno: 'Sistema',
          tipoNota: 'TRIAGEM',
          resumo: 'Caso recebido e encaminhado para triagem inicial.',
          proximaAcao: 'Classificar responsável e prioridade.'
        }
      ],
      workflowLogs: [
        {
          id: `log-${Date.now()}`,
          data: createdAt,
          responsavelInterno: 'Sistema',
          acao: 'Caso registrado',
          para: 'RECEBIDO'
        }
      ],
      detalhes: input.detalhes
    };

    setCases((current) => [newCase, ...current]);
    setSuccessData({ protocolo, email: input.emailSolicitante });
    setView('success');
  }

  function updateCase(caseId: string, updater: (item: PrivacyCase) => PrivacyCase) {
    setCases((current) => current.map((item) => (item.id === caseId ? updater(item) : item)));
  }

  function handleDrawerSubmit(values: InteractionDrawerValues) {
    if (!selectedCase || !drawerMode) return;
    const timestamp = nowIso();

    if (drawerMode === 'internal-note') {
      const tipoNota = values.tipoNota ?? 'OUTRO';
      const resumo = values.resumo?.trim() || 'Nota interna registrada.';
      updateCase(selectedCase.id, (item) => ({
        ...item,
        updatedAt: timestamp,
        internalNotes: [
          {
            id: `note-${Date.now()}`,
            data: timestamp,
            responsavelInterno: 'Ana DPO',
            tipoNota,
            resumo,
            proximaAcao: values.proximaAcao,
            prazoProximaAcao: values.prazoProximaAcao?.format('YYYY-MM-DD')
          },
          ...item.internalNotes
        ],
        workflowLogs: [
          {
            id: `log-${Date.now()}`,
            data: timestamp,
            responsavelInterno: 'Ana DPO',
            acao: 'Nota interna adicionada'
          },
          ...item.workflowLogs
        ]
      }));
      message.success('Nota interna adicionada.');
    } else {
      const author = drawerMode === 'dpo-response' ? 'DPO' : 'SOLICITANTE';
      const texto = values.texto?.trim() || 'Mensagem registrada pelo portal.';
      updateCase(selectedCase.id, (item) => ({
        ...item,
        updatedAt: timestamp,
        anexos: [...item.anexos, ...parseLines(values.anexos)],
        messages: [
          {
            id: `msg-${Date.now()}`,
            data: timestamp,
            autor: author,
            texto,
            visibilidade: 'PUBLICA'
          },
          ...item.messages
        ],
        workflowLogs: [
          {
            id: `log-${Date.now()}`,
            data: timestamp,
            responsavelInterno: author === 'DPO' ? 'Ana DPO' : 'Portal',
            acao: author === 'DPO' ? 'Resposta enviada ao solicitante' : 'Mensagem recebida do solicitante'
          },
          ...item.workflowLogs
        ]
      }));
      message.success(author === 'DPO' ? 'Resposta registrada no portal.' : 'Mensagem enviada ao DPO.');
    }

    setDrawerMode(null);
  }

  function handleStatusChange(status: string) {
    if (!selectedCase) return;
    const previousStatus = selectedCase.status;
    const timestamp = nowIso();
    updateCase(selectedCase.id, (item) => ({
      ...item,
      status,
      updatedAt: timestamp,
      workflowLogs: [
        {
          id: `log-${Date.now()}`,
          data: timestamp,
          responsavelInterno: 'Ana DPO',
          acao: 'Status alterado',
          de: previousStatus,
          para: status
        },
        ...item.workflowLogs
      ]
    }));
  }

  function handleCreateIncidentFromCommunication() {
    if (!selectedCase || selectedCase.tipoCaso !== 'INCIDENTE' || selectedCase.incidenteGerado) return;

    const timestamp = nowIso();
    const codigo = `INC-CAD-${new Date().getFullYear()}-${String(
      cases.filter((item) => item.incidenteGerado).length + 1
    ).padStart(4, '0')}`;

    updateCase(selectedCase.id, (item) => ({
      ...item,
      status: 'INCIDENTE_CRIADO',
      updatedAt: timestamp,
      incidenteGerado: {
        id: `incident-${Date.now()}`,
        codigo,
        criadoEm: timestamp,
        criadoPor: 'Ana DPO',
        resumo: `Incidente criado a partir da comunicação ${item.protocolo}: ${item.assunto}`,
        origemComunicacaoProtocolo: item.protocolo
      },
      internalNotes: [
        {
          id: `note-${Date.now()}`,
          data: timestamp,
          responsavelInterno: 'Ana DPO',
          tipoNota: 'ENCAMINHAMENTO',
          resumo: `Cadastro de incidente ${codigo} criado a partir desta comunicação.`,
          proximaAcao: 'Conduzir investigação, contenção, avaliação regulatória e pós-incidente no cadastro de incidente.'
        },
        ...item.internalNotes
      ],
      workflowLogs: [
        {
          id: `log-${Date.now()}`,
          data: timestamp,
          responsavelInterno: 'Ana DPO',
          acao: 'Incidente criado a partir da comunicação',
          de: item.status,
          para: 'INCIDENTE_CRIADO'
        },
        ...item.workflowLogs
      ]
    }));
    message.success(`Incidente ${codigo} criado no protótipo.`);
  }

  function handleRedirectType(tipoCaso: TipoCaso) {
    if (!selectedCase) return;
    const previousType = selectedCase.tipoCaso;
    const timestamp = nowIso();
    updateCase(selectedCase.id, (item) => ({
      ...item,
      tipoCaso,
      status: 'RECEBIDO',
      updatedAt: timestamp,
      internalNotes: [
        {
          id: `note-${Date.now()}`,
          data: timestamp,
          responsavelInterno: 'Ana DPO',
          tipoNota: 'ENCAMINHAMENTO',
          resumo: `Tipo de caso redirecionado de ${tipoCasoLabels[previousType]} para ${tipoCasoLabels[tipoCaso]}.`,
          proximaAcao: 'Reavaliar classificação e workflow do caso.'
        },
        ...item.internalNotes
      ],
      workflowLogs: [
        {
          id: `log-${Date.now()}`,
          data: timestamp,
          responsavelInterno: 'Ana DPO',
          acao: 'Tipo de caso redirecionado',
          de: previousType,
          para: tipoCaso
        },
        ...item.workflowLogs
      ]
    }));
    message.success('Tipo de caso redirecionado no protótipo.');
  }

  return (
    <>
      {view === 'home' && (
        <PrivacyCenterHome
          onOpenForm={openForm}
          onOpenTracking={() => setView('tracking')}
          onOpenDpo={() => setView('dpo')}
        />
      )}
      {view === 'form' && (
        <PublicCaseForm
          tipoCaso={selectedType}
          onSubmit={handleCreateCase}
          onBack={() => setView('home')}
          onRedirect={openForm}
        />
      )}
      {view === 'success' && successData && (
        <SuccessScreen
          protocolo={successData.protocolo}
          email={successData.email}
          onTrack={() => setView('tracking')}
          onHome={() => setView('home')}
        />
      )}
      {view === 'tracking' && (
        <CaseTracking
          cases={cases}
          prefillProtocol={successData?.protocolo}
          prefillEmail={successData?.email}
          onBack={() => setView('home')}
          onOpenMessage={(caseId) => {
            setSelectedCaseId(caseId);
            setDrawerMode('public-message');
          }}
        />
      )}
      {view === 'dpo' && !selectedCase && (
        <DpoDashboard
          cases={cases}
          onBack={() => setView('home')}
          onOpenDetail={(caseId) => setSelectedCaseId(caseId)}
        />
      )}
      {view === 'dpo' && selectedCase && (
        <CaseDetail
          item={selectedCase}
          onBack={() => setSelectedCaseId(null)}
          onStatusChange={handleStatusChange}
          onOpenResponse={() => setDrawerMode('dpo-response')}
          onOpenNote={() => setDrawerMode('internal-note')}
          onCreateIncident={handleCreateIncidentFromCommunication}
          onRedirectType={handleRedirectType}
        />
      )}
      <InteractionDrawer
        open={Boolean(drawerMode)}
        mode={drawerMode}
        onClose={() => setDrawerMode(null)}
        onSubmit={handleDrawerSubmit}
      />
    </>
  );
}

export default CentralPrivacidadePrototype;
