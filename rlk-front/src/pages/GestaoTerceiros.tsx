import { useEffect, useMemo, useState } from 'react';
import {
  Alert, App, Button, Card, Checkbox, Col, Drawer, Input,
  Layout, Modal, Progress, Radio, Row, Select, Space,
  Statistic, Steps, Table, Tabs, Tag, Tooltip, Typography,
} from 'antd';
import type { TableProps } from 'antd';
import {
  ApartmentOutlined, AuditOutlined, ExclamationCircleOutlined,
  FileProtectOutlined, GlobalOutlined, LinkOutlined, PlusOutlined,
  SafetyCertificateOutlined, ShareAltOutlined, WarningOutlined,
} from '@ant-design/icons';
import { CATALOGO_PADRAO } from '../../prototipo/inventario/mocks/catalogoCategorias';
import { COMPARTILHAMENTOS_MOCK } from '../../prototipo/inventario/mocks/compartilhamentos';
import { DADOS_TRATADOS_MOCK } from '../../prototipo/inventario/mocks/dadosTratados';
import { PROCESSOS_MOCK } from '../../prototipo/inventario/mocks/processos';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Content } = Layout;

// ─── Types ─────────────────────────────────────────────────────────────────

type RiscoNivel = 'BAIXO' | 'MEDIO' | 'ALTO';
type PapelTerceiro = 'OPERADOR' | 'CONTROLADOR' | 'CONTROLADOR_CONJUNTO' | 'SUBOPERADOR';
type StatusAuditoria = 'RASCUNHO' | 'AGUARDANDO_TERCEIRO' | 'EM_ANALISE' | 'APROVADA' | 'REPROVADA' | 'RESSALVA';
type ParecerStatus = 'PENDENTE' | 'APROVADO' | 'REPROVADO' | 'RESSALVA';
type RespostaLgpd = 'S' | 'N' | 'NA';

interface Terceiro {
  id: number;
  razao_social: string;
  nome_fantasia?: string;
  cnpj?: string;
  dpo_nome?: string;
  dpo_email?: string;
}

interface FlagsAnpd {
  crit_larga_escala: boolean;
  crit_afeta_direitos: boolean;
  crit_tec_emergente: boolean;
  crit_vigilancia: boolean;
  crit_decisao_automatizada: boolean;
  crit_dados_sensiveis: boolean;
}

interface Parecer {
  area: 'TI_SEGURANCA' | 'DPO' | 'JURIDICO';
  status: ParecerStatus;
  comentario: string;
}

interface Evidencia {
  id: string;
  titulo: string;
  comentario: string;
  usuario: string;
}

interface Auditoria {
  id: number;
  terceiro_id: number;
  titulo: string;
  referencia: string;
  objeto_servico: string;
  papel?: PapelTerceiro;
  existe_contrato: boolean;
  contrato_data: string;
  contrato_vigencia: string;
  compartilha_dados: boolean;
  categoria_gatilho: string[];
  clausula_privacidade: boolean;
  clausula_notif_incidente: boolean;
  prazo_notif_incidente: string;
  permite_subcontratacao: boolean;
  transferencia_internacional: boolean;
  flags: FlagsAnpd;
  risco: RiscoNivel;
  status: StatusAuditoria;
  score_lgpd?: number;
  pareceres: Parecer[];
  respostas: Partial<Record<number, RespostaLgpd>>;
  evidencias: Evidencia[];
  instrucoes: string;
}

// ─── Seed data ─────────────────────────────────────────────────────────────

const LGPD_PERGUNTAS = [
  { id: 1,  texto: 'Realiza tratamento de dados pessoais sensíveis?' },
  { id: 2,  texto: 'Mantém registro/inventário das operações de tratamento?' },
  { id: 3,  texto: 'Realiza identificação e mensuração de riscos no tratamento?' },
  { id: 4,  texto: 'Todos os dados necessários são fornecidos pela empresa contratante?' },
  { id: 5,  texto: 'Realiza tratamento de dados pessoais fora do território nacional?' },
  { id: 6,  texto: 'O tratamento envolve terceiros/subcontratados?' },
  { id: 7,  texto: 'Ocorre tratamento de dados em ambiente de nuvem?' },
  { id: 8,  texto: 'Disponibiliza canais de atendimento aos titulares (LGPD)?' },
  { id: 9,  texto: 'Possui plano de resposta a incidentes com notificação tempestiva?' },
  { id: 10, texto: 'Sofreu incidente de violação de dados nos últimos 2 anos?' },
  { id: 11, texto: 'É certificada em algum framework de segurança (ISO 27001, SOC 2, etc.)?' },
];

const FLAGS_VAZIO: FlagsAnpd = {
  crit_larga_escala: false, crit_afeta_direitos: false,
  crit_tec_emergente: false, crit_vigilancia: false,
  crit_decisao_automatizada: false, crit_dados_sensiveis: false,
};

const PARECERES_INICIAIS: Parecer[] = [
  { area: 'TI_SEGURANCA', status: 'PENDENTE', comentario: '' },
  { area: 'DPO',          status: 'PENDENTE', comentario: '' },
  { area: 'JURIDICO',     status: 'PENDENTE', comentario: '' },
];

const TERCEIROS_SEED: Terceiro[] = [
  { id: 1, razao_social: 'Microsoft Corporation',            nome_fantasia: 'Microsoft',  cnpj: 'US-91-1144442',        dpo_nome: 'Privacy Operations', dpo_email: 'privacy@microsoft.com'    },
  { id: 2, razao_social: 'AWS Serviços Brasil Ltda.',        nome_fantasia: 'AWS',        cnpj: '00.000.000/0001-00',   dpo_nome: 'Account Compliance', dpo_email: 'compliance@aws.example'   },
  { id: 3, razao_social: 'Clínica Biométrica Integrada S.A.',nome_fantasia: 'BioID Saúde',cnpj: '11.222.333/0001-44',   dpo_nome: 'Marina Costa',       dpo_email: 'marina@bioid.example'     },
];

const AUDITORIAS_SEED: Auditoria[] = [
  {
    id: 1, terceiro_id: 1, titulo: 'Microsoft 365 – Produtividade', referencia: 'CONT-2024-001',
    objeto_servico: 'Suite de produtividade e e-mail corporativo', papel: 'OPERADOR',
    existe_contrato: true, contrato_data: '2024-01-15', contrato_vigencia: '12 meses',
    compartilha_dados: true, categoria_gatilho: ['TROCA_DADOS_PESSOAIS'],
    clausula_privacidade: true, clausula_notif_incidente: true, prazo_notif_incidente: '72h',
    permite_subcontratacao: true, transferencia_internacional: true,
    flags: { crit_larga_escala: true, crit_afeta_direitos: true, crit_tec_emergente: false, crit_vigilancia: false, crit_decisao_automatizada: false, crit_dados_sensiveis: true },
    risco: 'ALTO', status: 'APROVADA', score_lgpd: 82,
    pareceres: [
      { area: 'TI_SEGURANCA', status: 'APROVADO',  comentario: 'Controles adequados' },
      { area: 'DPO',          status: 'RESSALVA',  comentario: 'Revisar SCC anualmente' },
      { area: 'JURIDICO',     status: 'APROVADO',  comentario: '' },
    ],
    respostas: { 1: 'N', 2: 'S', 3: 'S', 4: 'S', 5: 'S', 6: 'S', 7: 'S', 8: 'S', 9: 'S', 10: 'N', 11: 'S' },
    evidencias: [
      { id: 'ev-1', titulo: 'DPA Microsoft 365', comentario: 'Contrato de processamento de dados assinado', usuario: 'admin@empresa.com' },
      { id: 'ev-2', titulo: 'ISO 27001 Certificate', comentario: 'Certificado vigente até 2025-12', usuario: 'ti@empresa.com' },
    ],
    instrucoes: 'Preencha o questionário com base nos serviços Microsoft 365 utilizados pela organização. Em caso de dúvida sobre uma pergunta, selecione N/A e adicione comentário na seção de observações.',
  },
  {
    id: 2, terceiro_id: 1, titulo: 'Azure – Infraestrutura Cloud', referencia: 'CONT-2024-002',
    objeto_servico: 'Servidores e armazenamento em nuvem', papel: 'OPERADOR',
    existe_contrato: true, contrato_data: '2024-03-01', contrato_vigencia: '24 meses',
    compartilha_dados: true, categoria_gatilho: ['TROCA_DADOS_PESSOAIS', 'INFO_CONFIDENCIAL_CRITICA'],
    clausula_privacidade: true, clausula_notif_incidente: true, prazo_notif_incidente: '48h',
    permite_subcontratacao: true, transferencia_internacional: true,
    flags: { crit_larga_escala: true, crit_afeta_direitos: false, crit_tec_emergente: true, crit_vigilancia: false, crit_decisao_automatizada: false, crit_dados_sensiveis: false },
    risco: 'ALTO', status: 'EM_ANALISE', score_lgpd: undefined,
    pareceres: [
      { area: 'TI_SEGURANCA', status: 'APROVADO', comentario: 'ISO 27001 verificada' },
      { area: 'DPO',          status: 'PENDENTE', comentario: '' },
      { area: 'JURIDICO',     status: 'PENDENTE', comentario: '' },
    ],
    respostas: {},
    evidencias: [],
    instrucoes: '',
  },
  {
    id: 3, terceiro_id: 1, titulo: 'GitHub Copilot – Dev', referencia: '',
    objeto_servico: 'Assistente de codificação com IA generativa', papel: 'OPERADOR',
    existe_contrato: false, contrato_data: '', contrato_vigencia: '',
    compartilha_dados: false, categoria_gatilho: [],
    clausula_privacidade: false, clausula_notif_incidente: false, prazo_notif_incidente: '',
    permite_subcontratacao: false, transferencia_internacional: true,
    flags: { ...FLAGS_VAZIO },
    risco: 'BAIXO', status: 'RASCUNHO', score_lgpd: undefined,
    pareceres: PARECERES_INICIAIS.map(p => ({ ...p })),
    respostas: {},
    evidencias: [],
    instrucoes: '',
  },
  {
    id: 4, terceiro_id: 2, titulo: 'EC2 – Backend', referencia: 'CONT-2023-011',
    objeto_servico: 'Servidores para hospedagem do backend da aplicação', papel: 'OPERADOR',
    existe_contrato: true, contrato_data: '2023-06-01', contrato_vigencia: '36 meses',
    compartilha_dados: false, categoria_gatilho: ['INFO_CONFIDENCIAL_CRITICA'],
    clausula_privacidade: true, clausula_notif_incidente: true, prazo_notif_incidente: '24h',
    permite_subcontratacao: false, transferencia_internacional: false,
    flags: { ...FLAGS_VAZIO },
    risco: 'BAIXO', status: 'APROVADA', score_lgpd: 90,
    pareceres: [
      { area: 'TI_SEGURANCA', status: 'APROVADO', comentario: '' },
      { area: 'DPO',          status: 'APROVADO', comentario: '' },
      { area: 'JURIDICO',     status: 'APROVADO', comentario: '' },
    ],
    respostas: {},
    evidencias: [],
    instrucoes: '',
  },
  {
    id: 5, terceiro_id: 2, titulo: 'S3 – Armazenamento de Documentos', referencia: 'CONT-2023-012',
    objeto_servico: 'Bucket para documentos com dados pessoais de clientes', papel: 'OPERADOR',
    existe_contrato: true, contrato_data: '2023-06-01', contrato_vigencia: '36 meses',
    compartilha_dados: true, categoria_gatilho: ['TROCA_DADOS_PESSOAIS'],
    clausula_privacidade: false, clausula_notif_incidente: false, prazo_notif_incidente: '',
    permite_subcontratacao: false, transferencia_internacional: true,
    flags: { crit_larga_escala: true, crit_afeta_direitos: false, crit_tec_emergente: false, crit_vigilancia: false, crit_decisao_automatizada: false, crit_dados_sensiveis: true },
    risco: 'ALTO', status: 'EM_ANALISE', score_lgpd: undefined,
    pareceres: PARECERES_INICIAIS.map(p => ({ ...p })),
    respostas: {},
    evidencias: [],
    instrucoes: '',
  },
  {
    id: 6, terceiro_id: 3, titulo: 'Processamento Biométrico – RH', referencia: 'CONT-2025-001',
    objeto_servico: 'Coleta e processamento biométrico para controle de acesso', papel: 'OPERADOR',
    existe_contrato: true, contrato_data: '2025-01-10', contrato_vigencia: '12 meses',
    compartilha_dados: true, categoria_gatilho: ['TROCA_DADOS_PESSOAIS'],
    clausula_privacidade: true, clausula_notif_incidente: false, prazo_notif_incidente: '',
    permite_subcontratacao: false, transferencia_internacional: false,
    flags: { crit_larga_escala: true, crit_afeta_direitos: true, crit_tec_emergente: true, crit_vigilancia: true, crit_decisao_automatizada: false, crit_dados_sensiveis: true },
    risco: 'ALTO', status: 'REPROVADA', score_lgpd: 42,
    pareceres: [
      { area: 'TI_SEGURANCA', status: 'REPROVADO', comentario: 'Sem relatório de vulnerabilidades' },
      { area: 'DPO',          status: 'REPROVADO', comentario: 'Dados biométricos sem salvaguardas adequadas' },
      { area: 'JURIDICO',     status: 'REPROVADO', comentario: 'Falta cláusula de notificação de incidente' },
    ],
    respostas: {},
    evidencias: [],
    instrucoes: '',
  },
];

const TERCEIRO_MOCK_ID_MAP: Record<number, string> = {
  1: 'terceiro-microsoft',
  2: 'terceiro-aws',
  3: 'terceiro-bioid',
};

// ─── Helpers / Configs ─────────────────────────────────────────────────────

function calcularRisco(f: FlagsAnpd): RiscoNivel {
  const geral     = f.crit_larga_escala || f.crit_afeta_direitos;
  const especifico = f.crit_tec_emergente || f.crit_vigilancia || f.crit_decisao_automatizada || f.crit_dados_sensiveis;
  if (geral && especifico) return 'ALTO';
  if (geral || especifico) return 'MEDIO';
  return 'BAIXO';
}

const RISCO_CFG: Record<RiscoNivel, { label: string; color: string; hex: string }> = {
  BAIXO:  { label: 'Baixo',  color: 'success', hex: '#52c41a' },
  MEDIO:  { label: 'Médio',  color: 'warning', hex: '#faad14' },
  ALTO:   { label: 'Alto',   color: 'error',   hex: '#ff4d4f' },
};

const STATUS_CFG: Record<StatusAuditoria, { label: string; color: string }> = {
  RASCUNHO:           { label: 'Rascunho',          color: 'default'    },
  AGUARDANDO_TERCEIRO:{ label: 'Aguard. terceiro',   color: 'processing' },
  EM_ANALISE:         { label: 'Em análise',         color: 'blue'       },
  APROVADA:           { label: 'Aprovada',           color: 'success'    },
  REPROVADA:          { label: 'Reprovada',          color: 'error'      },
  RESSALVA:           { label: 'Com ressalva',       color: 'warning'    },
};

const PARECER_CFG: Record<ParecerStatus, { label: string; color: string }> = {
  PENDENTE:  { label: 'Pendente',  color: 'default' },
  APROVADO:  { label: 'Aprovado',  color: 'success' },
  REPROVADO: { label: 'Reprovado', color: 'error'   },
  RESSALVA:  { label: 'Ressalva',  color: 'warning' },
};

const PAPEL_CFG: Record<PapelTerceiro, { label: string; color: string }> = {
  OPERADOR:            { label: 'Operador',             color: 'blue'     },
  CONTROLADOR:         { label: 'Controlador',          color: 'purple'   },
  CONTROLADOR_CONJUNTO:{ label: 'Controlador Conjunto', color: 'geekblue' },
  SUBOPERADOR:         { label: 'Suboperador',          color: 'cyan'     },
};

const AREA_LABEL: Record<string, string> = {
  TI_SEGURANCA: 'TI / Segurança',
  DPO:          'DPO / Privacidade',
  JURIDICO:     'Jurídico',
};

const MINUTA_RISCO: Record<RiscoNivel, string> = {
  BAIXO:  'Cláusula padrão de privacidade',
  MEDIO:  'Cláusula reforçada de privacidade',
  ALTO:   'Cláusula robusta + DPA específico',
};

const STEP_TITLES = ['Identificação', 'Contrato', 'Cláusulas', 'Risco ANPD', 'Questionário LGPD', 'Evidências', 'Pareceres'];

// ─── AuditoriaModal ────────────────────────────────────────────────────────

type ModalData = Omit<Auditoria, 'id' | 'terceiro_id' | 'risco'>;

function emptyModalData(): ModalData {
  return {
    titulo: '', referencia: '', objeto_servico: '',
    papel: undefined, existe_contrato: false,
    contrato_data: '', contrato_vigencia: '',
    compartilha_dados: false, categoria_gatilho: [],
    clausula_privacidade: false, clausula_notif_incidente: false,
    prazo_notif_incidente: '', permite_subcontratacao: false,
    transferencia_internacional: false,
    flags: { ...FLAGS_VAZIO },
    status: 'RASCUNHO',
    pareceres: PARECERES_INICIAIS.map(p => ({ ...p })),
    respostas: {},
    evidencias: [],
    instrucoes: '',
  };
}

interface AuditoriaModalProps {
  open: boolean;
  terceiro: Terceiro | null;
  editing: Auditoria | null;
  onSave: (data: ModalData & { risco: RiscoNivel }) => void;
  onCancel: () => void;
}

function AuditoriaModal({ open, terceiro, editing, onSave, onCancel }: AuditoriaModalProps) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<ModalData>(emptyModalData);
  const [modalTab, setModalTab] = useState<'avaliacao' | 'fornecedor'>('avaliacao');
  const [novaEvidencia, setNovaEvidencia] = useState({ titulo: '', comentario: '', usuario: 'admin@empresa.com' });

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setModalTab('avaliacao');
    if (editing) {
      const { id: _id, terceiro_id: _tid, risco: _r, ...rest } = editing;
      setD({ ...rest, flags: { ...editing.flags }, pareceres: editing.pareceres.map(p => ({ ...p })), respostas: { ...editing.respostas } });
    } else {
      setD(emptyModalData());
    }
  }, [open, editing]);

  const set = <K extends keyof ModalData>(k: K, v: ModalData[K]) => setD(prev => ({ ...prev, [k]: v }));
  const setFlag = (k: keyof FlagsAnpd, v: boolean) => setD(prev => ({ ...prev, flags: { ...prev.flags, [k]: v } }));
  const setResposta = (id: number, v: RespostaLgpd) => setD(prev => ({ ...prev, respostas: { ...prev.respostas, [id]: v } }));
  const setParecer = (area: string, field: 'status' | 'comentario', v: string) =>
    setD(prev => ({ ...prev, pareceres: prev.pareceres.map(p => p.area === area ? { ...p, [field]: v } : p) }));

  const addEvidencia = () => {
    if (!novaEvidencia.titulo.trim()) return;
    setD(prev => ({
      ...prev,
      evidencias: [...prev.evidencias, { id: `ev-${Date.now()}`, ...novaEvidencia }],
    }));
    setNovaEvidencia(p => ({ ...p, titulo: '', comentario: '' }));
  };
  const removeEvidencia = (id: string) =>
    setD(prev => ({ ...prev, evidencias: prev.evidencias.filter(e => e.id !== id) }));

  const risco = calcularRisco(d.flags);
  const riscoCfg = RISCO_CFG[risco];
  const respondidas = Object.keys(d.respostas).length;

  // ── Step content ─────────────────────────────────────────────────────────

  const renderStep = () => {
    switch (step) {
      case 0: return (
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <div>
            <Text strong>Título da avaliação *</Text>
            <Input style={{ marginTop: 4 }} placeholder="Ex.: Microsoft 365 – Produtividade" value={d.titulo} onChange={e => set('titulo', e.target.value)} />
          </div>
          <div>
            <Text strong>Referência / Nº contrato</Text>
            <Input style={{ marginTop: 4 }} placeholder="Ex.: CONT-2024-001" value={d.referencia} onChange={e => set('referencia', e.target.value)} />
          </div>
          <div>
            <Text strong>Objeto do serviço</Text>
            <TextArea style={{ marginTop: 4 }} rows={3} placeholder="Descreva o escopo do serviço prestado pelo terceiro" value={d.objeto_servico} onChange={e => set('objeto_servico', e.target.value)} />
          </div>
          <div>
            <Text strong>Categoria — gatilho de avaliação</Text>
            <div style={{ marginTop: 6 }}>
              {[
                { key: 'TROCA_DADOS_PESSOAIS',     label: 'Troca de dados pessoais (Controladora / Operadora)' },
                { key: 'INFO_CONFIDENCIAL_CRITICA', label: 'Armazenamento / tratamento de informação confidencial crítica' },
              ].map(opt => (
                <div key={opt.key} style={{ marginBottom: 4 }}>
                  <Checkbox
                    checked={d.categoria_gatilho.includes(opt.key)}
                    onChange={e => set('categoria_gatilho', e.target.checked
                      ? [...d.categoria_gatilho, opt.key]
                      : d.categoria_gatilho.filter(x => x !== opt.key))}
                  >{opt.label}</Checkbox>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Text strong>Status</Text>
            <Select style={{ width: '100%', marginTop: 4 }} value={d.status} onChange={v => set('status', v)}
              options={Object.entries(STATUS_CFG).map(([k, v]) => ({ value: k, label: v.label }))} />
          </div>
          <div>
            <Text strong>Instruções para o fornecedor</Text>
            <TextArea
              style={{ marginTop: 4 }}
              rows={3}
              placeholder="Explique ao fornecedor como preencher este questionário. Estas instruções aparecem na versão enviada ao fornecedor."
              value={d.instrucoes}
              onChange={e => set('instrucoes', e.target.value)}
            />
          </div>
        </Space>
      );

      case 1: return (
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Checkbox checked={d.existe_contrato} onChange={e => set('existe_contrato', e.target.checked)}>
            <Text strong>Existe contrato formalizado?</Text>
          </Checkbox>
          {d.existe_contrato && (
            <Row gutter={12}>
              <Col span={12}>
                <Text strong>Data do contrato</Text>
                <Input type="date" style={{ marginTop: 4 }} value={d.contrato_data} onChange={e => set('contrato_data', e.target.value)} />
              </Col>
              <Col span={12}>
                <Text strong>Prazo de vigência</Text>
                <Input style={{ marginTop: 4 }} placeholder="Ex.: 24 meses" value={d.contrato_vigencia} onChange={e => set('contrato_vigencia', e.target.value)} />
              </Col>
            </Row>
          )}
          <div>
            <Text strong>Papel jurídico do terceiro</Text>
            <Select allowClear style={{ width: '100%', marginTop: 4 }} placeholder="Selecione o papel" value={d.papel} onChange={v => set('papel', v)}
              options={Object.entries(PAPEL_CFG).map(([k, v]) => ({ value: k, label: v.label }))} />
          </div>
          <Checkbox checked={d.compartilha_dados} onChange={e => set('compartilha_dados', e.target.checked)}>
            O objeto envolve compartilhamento de dados pessoais?
          </Checkbox>
        </Space>
      );

      case 2: return (
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          <Card size="small" title="Cláusulas contratuais">
            <Space direction="vertical" size={10}>
              <Checkbox checked={d.clausula_privacidade} onChange={e => set('clausula_privacidade', e.target.checked)}>
                Existe cláusula de privacidade e proteção de dados (DPA)?
              </Checkbox>
              <Checkbox checked={d.clausula_notif_incidente} onChange={e => set('clausula_notif_incidente', e.target.checked)}>
                Existe cláusula de notificação em caso de incidente?
              </Checkbox>
              {d.clausula_notif_incidente && (
                <div style={{ paddingLeft: 24 }}>
                  <Text strong>Prazo de notificação</Text>
                  <Input style={{ marginTop: 4, maxWidth: 200 }} placeholder="Ex.: 72h" value={d.prazo_notif_incidente} onChange={e => set('prazo_notif_incidente', e.target.value)} />
                </div>
              )}
              <Checkbox checked={d.permite_subcontratacao} onChange={e => set('permite_subcontratacao', e.target.checked)}>
                O contrato permite subcontratação (suboperadores)?
              </Checkbox>
              <Checkbox checked={d.transferencia_internacional} onChange={e => set('transferencia_internacional', e.target.checked)}>
                Prevê transferência internacional de dados?
              </Checkbox>
            </Space>
          </Card>
          {!d.clausula_privacidade && (
            <Alert type="warning" showIcon message="Sem cláusula de privacidade — DPA pendente de formalização." />
          )}
          {d.transferencia_internacional && (
            <Alert type="info" showIcon message="Transferência internacional exige SCC/BCR ou base legal específica da LGPD." />
          )}
        </Space>
      );

      case 3: return (
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Card size="small" title={<Text strong>Critério Geral</Text>}>
                <Space direction="vertical" size={10}>
                  <Checkbox checked={d.flags.crit_larga_escala}    onChange={e => setFlag('crit_larga_escala', e.target.checked)}>Tratamento em larga escala</Checkbox>
                  <Checkbox checked={d.flags.crit_afeta_direitos}   onChange={e => setFlag('crit_afeta_direitos', e.target.checked)}>Afeta significativamente direitos fundamentais dos titulares</Checkbox>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card size="small" title={<Text strong>Critério Específico</Text>}>
                <Space direction="vertical" size={10}>
                  <Checkbox checked={d.flags.crit_tec_emergente}        onChange={e => setFlag('crit_tec_emergente', e.target.checked)}>Uso de tecnologias emergentes ou inovadoras</Checkbox>
                  <Checkbox checked={d.flags.crit_vigilancia}           onChange={e => setFlag('crit_vigilancia', e.target.checked)}>Vigilância ou controle de zonas acessíveis ao público</Checkbox>
                  <Checkbox checked={d.flags.crit_decisao_automatizada} onChange={e => setFlag('crit_decisao_automatizada', e.target.checked)}>Decisões baseadas exclusivamente em tratamento automatizado</Checkbox>
                  <Checkbox checked={d.flags.crit_dados_sensiveis}      onChange={e => setFlag('crit_dados_sensiveis', e.target.checked)}>Dados sensíveis, crianças, adolescentes ou idosos</Checkbox>
                </Space>
              </Card>
            </Col>
          </Row>

          <Card
            style={{ borderColor: riscoCfg.hex, background: `${riscoCfg.hex}12`, textAlign: 'center' }}
          >
            <Space direction="vertical" size={6}>
              <Text type="secondary">Risco calculado — Critério ANPD</Text>
              <Tag color={riscoCfg.color} style={{ fontSize: 20, padding: '6px 32px', fontWeight: 700 }}>
                {riscoCfg.label}
              </Tag>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Minuta recomendada: <Text strong>{MINUTA_RISCO[risco]}</Text>
              </Text>
            </Space>
          </Card>
        </Space>
      );

      case 4: return (
        <Space direction="vertical" style={{ width: '100%' }} size={6}>
          <div style={{ marginBottom: 8 }}>
            <Text type="secondary">{respondidas} de {LGPD_PERGUNTAS.length} perguntas respondidas</Text>
            <Progress percent={Math.round((respondidas / LGPD_PERGUNTAS.length) * 100)} size="small" style={{ marginTop: 4 }} />
          </div>
          {LGPD_PERGUNTAS.map(p => (
            <Card key={p.id} size="small">
              <Space direction="vertical" size={6} style={{ width: '100%' }}>
                <Text>{p.id}. {p.texto}</Text>
                <Radio.Group value={d.respostas[p.id]} onChange={e => setResposta(p.id, e.target.value)} size="small">
                  <Radio.Button value="S">Sim</Radio.Button>
                  <Radio.Button value="N">Não</Radio.Button>
                  <Radio.Button value="NA">N/A</Radio.Button>
                </Radio.Group>
              </Space>
            </Card>
          ))}
        </Space>
      );

      case 5: return (
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Text type="secondary">
            Adicione registros, prints, certificados ou documentos que fundamentam as informações desta avaliação.
          </Text>
          <Card size="small" title="Nova evidência">
            <Space direction="vertical" style={{ width: '100%' }} size={10}>
              <div>
                <Text strong>Título *</Text>
                <Input
                  style={{ marginTop: 4 }}
                  placeholder="Ex.: Certificado ISO 27001, Print do painel de controle"
                  value={novaEvidencia.titulo}
                  onChange={e => setNovaEvidencia(p => ({ ...p, titulo: e.target.value }))}
                />
              </div>
              <div>
                <Text strong>Comentário</Text>
                <TextArea
                  style={{ marginTop: 4 }}
                  rows={2}
                  placeholder="Contexto ou observação sobre a evidência"
                  value={novaEvidencia.comentario}
                  onChange={e => setNovaEvidencia(p => ({ ...p, comentario: e.target.value }))}
                />
              </div>
              <div>
                <Text strong>Usuário responsável</Text>
                <Input
                  style={{ marginTop: 4 }}
                  value={novaEvidencia.usuario}
                  onChange={e => setNovaEvidencia(p => ({ ...p, usuario: e.target.value }))}
                />
              </div>
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={addEvidencia}
                disabled={!novaEvidencia.titulo.trim()}
              >
                Adicionar evidência
              </Button>
            </Space>
          </Card>
          {d.evidencias.length === 0 ? (
            <Text type="secondary">Nenhuma evidência adicionada ainda.</Text>
          ) : (
            <Space direction="vertical" size={8} style={{ width: '100%' }}>
              {d.evidencias.map(ev => (
                <Card
                  key={ev.id}
                  size="small"
                  title={ev.titulo}
                  extra={
                    <Button type="text" danger size="small" onClick={() => removeEvidencia(ev.id)}>
                      Remover
                    </Button>
                  }
                >
                  <Space direction="vertical" size={4}>
                    {ev.comentario && <Text>{ev.comentario}</Text>}
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Adicionado por: <Text strong>{ev.usuario}</Text>
                    </Text>
                  </Space>
                </Card>
              ))}
            </Space>
          )}
        </Space>
      );

      case 6: return (
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          <Text type="secondary">
            O parecer do DPO é obrigatório quando há troca de dados pessoais. Risco Alto exige aprovação da Diretoria.
          </Text>
          {d.pareceres.map(p => (
            <Card
              key={p.area}
              size="small"
              title={<Text strong>{AREA_LABEL[p.area]}</Text>}
              extra={<Tag color={PARECER_CFG[p.status].color}>{PARECER_CFG[p.status].label}</Tag>}
            >
              <Space direction="vertical" style={{ width: '100%' }} size={8}>
                <Select
                  style={{ width: '100%' }}
                  value={p.status}
                  onChange={v => setParecer(p.area, 'status', v)}
                  options={Object.entries(PARECER_CFG).map(([k, v]) => ({ value: k, label: v.label }))}
                />
                <TextArea rows={2} placeholder="Comentários ou justificativa (opcional)" value={p.comentario} onChange={e => setParecer(p.area, 'comentario', e.target.value)} />
              </Space>
            </Card>
          ))}
        </Space>
      );

      default: return null;
    }
  };

  const renderFornecedorView = () => (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Card size="small" style={{ background: '#f6f8fa' }}>
        <Space direction="vertical" size={4}>
          <Text strong style={{ fontSize: 15 }}>{d.titulo || 'Avaliação sem título'}</Text>
          {d.referencia && <Text type="secondary">Ref.: {d.referencia}</Text>}
          {terceiro && (
            <Text type="secondary">
              Fornecedor: <Text strong>{terceiro.nome_fantasia ?? terceiro.razao_social}</Text>
            </Text>
          )}
        </Space>
      </Card>

      {d.instrucoes ? (
        <Alert type="info" showIcon message="Instruções de preenchimento" description={d.instrucoes} />
      ) : (
        <Alert
          type="warning"
          showIcon
          message="Sem instruções definidas"
          description="Defina as instruções no passo Identificação (aba Avaliação) para que apareçam aqui."
        />
      )}

      <Card title="Questionário LGPD" size="small">
        <Space direction="vertical" size={8} style={{ width: '100%' }}>
          {LGPD_PERGUNTAS.map(p => (
            <Card key={p.id} size="small" style={{ background: '#fafafa' }}>
              <Space direction="vertical" size={6} style={{ width: '100%' }}>
                <Text>{p.id}. {p.texto}</Text>
                <Radio.Group value={d.respostas[p.id]} size="small" disabled>
                  <Radio.Button value="S">Sim</Radio.Button>
                  <Radio.Button value="N">Não</Radio.Button>
                  <Radio.Button value="NA">N/A</Radio.Button>
                </Radio.Group>
              </Space>
            </Card>
          ))}
        </Space>
      </Card>

      <Card title={`Evidências (${d.evidencias.length})`} size="small">
        {d.evidencias.length === 0 ? (
          <Text type="secondary">Nenhuma evidência cadastrada. Adicione na aba Avaliação → Evidências.</Text>
        ) : (
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            {d.evidencias.map(ev => (
              <Card key={ev.id} size="small" title={ev.titulo} style={{ background: '#fafafa' }}>
                {ev.comentario && <Text>{ev.comentario}</Text>}
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Adicionado por: <Text strong>{ev.usuario}</Text>
                </Text>
              </Card>
            ))}
          </Space>
        )}
      </Card>
    </Space>
  );

  return (
    <Modal
      open={open}
      title={
        <Space>
          <AuditOutlined />
          {editing ? 'Editar avaliação' : 'Nova avaliação'}
          {terceiro && <Text type="secondary">— {terceiro.nome_fantasia ?? terceiro.razao_social}</Text>}
        </Space>
      }
      width={860}
      onCancel={onCancel}
      destroyOnClose
      footer={
        modalTab === 'fornecedor' ? (
          <Button onClick={onCancel}>Fechar</Button>
        ) : (
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>
              Anterior
            </Button>
            <Space>
              <Button onClick={onCancel}>Cancelar</Button>
              {step < STEP_TITLES.length - 1
                ? <Button type="primary" onClick={() => setStep(s => s + 1)}>Próximo</Button>
                : <Button type="primary" onClick={() => onSave({ ...d, risco })}>Salvar</Button>
              }
            </Space>
          </Space>
        )
      }
    >
      <Tabs activeKey={modalTab} onChange={k => setModalTab(k as 'avaliacao' | 'fornecedor')}>
        <Tabs.TabPane tab="Avaliação" key="avaliacao">
          <Steps
            current={step}
            size="small"
            onChange={setStep}
            items={STEP_TITLES.map(t => ({ title: t }))}
            style={{ marginBottom: 24 }}
          />
          <div style={{ minHeight: 340, overflowY: 'auto', maxHeight: 460 }}>
            {renderStep()}
          </div>
        </Tabs.TabPane>
        <Tabs.TabPane tab="Versão para Fornecedor" key="fornecedor">
          <div style={{ maxHeight: 560, overflowY: 'auto', paddingRight: 4 }}>
            {renderFornecedorView()}
          </div>
        </Tabs.TabPane>
      </Tabs>
    </Modal>
  );
}

// ─── DrawerCompartilhamentoInventario ─────────────────────────────────────

interface DrawerCompartilhamentoProps {
  open: boolean;
  terceiro: Terceiro | null;
  onClose: () => void;
}

function DrawerCompartilhamentoInventario({ open, terceiro, onClose }: DrawerCompartilhamentoProps) {
  const mockTerceiroId = terceiro ? TERCEIRO_MOCK_ID_MAP[terceiro.id] : null;

  const processosCompartilhados = mockTerceiroId == null ? [] : PROCESSOS_MOCK.flatMap(processo => {
    const comp = COMPARTILHAMENTOS_MOCK[processo.id] ?? {};
    const dadosIds = Object.entries(comp)
      .filter(([, ids]) => ids.includes(mockTerceiroId as string))
      .map(([dadoId]) => dadoId);
    if (!dadosIds.length) return [];
    const dados = (DADOS_TRATADOS_MOCK[processo.id] ?? []).filter(d => dadosIds.includes(d.id));
    return [{ processo, dados }];
  });

  return (
    <Drawer
      title={
        <Space>
          <ShareAltOutlined />
          Compartilhamento de dados
          {terceiro && (
            <Tag color="blue" style={{ marginLeft: 4 }}>
              {terceiro.nome_fantasia ?? terceiro.razao_social}
            </Tag>
          )}
        </Space>
      }
      open={open}
      onClose={onClose}
      width={560}
      destroyOnClose
    >
      {terceiro && processosCompartilhados.length === 0 && (
        <Text type="secondary">
          Este terceiro não participa de nenhum compartilhamento registrado no inventário de dados.
        </Text>
      )}
      {processosCompartilhados.length > 0 && (
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Text type="secondary">
            {processosCompartilhados.length} processo{processosCompartilhados.length !== 1 ? 's' : ''} com dados compartilhados com este terceiro.
          </Text>
          {processosCompartilhados.map(({ processo, dados }) => (
            <Card
              key={processo.id}
              size="small"
              title={
                <Space size={4}>
                  <Tag style={{ marginRight: 0, fontWeight: 600 }}>{processo.id}</Tag>
                  <Text strong style={{ fontSize: 13 }}>{processo.nome}</Text>
                </Space>
              }
              extra={
                <Tooltip title="Em breve">
                  <Button size="small" disabled icon={<LinkOutlined />}>
                    Ver no inventário
                  </Button>
                </Tooltip>
              }
            >
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {processo.area} · {processo.responsavel}
                </Text>
                <Space direction="vertical" size={4} style={{ width: '100%' }}>
                  {dados.map(dado => {
                    const categoria = CATALOGO_PADRAO.find(c => c.id === dado.categoriaId);
                    return (
                      <Space key={dado.id} size={4} wrap>
                        <Tag>{dado.dadoEspecifico}</Tag>
                        {categoria && <Tag color="geekblue">{categoria.nome}</Tag>}
                        {dado.sensivel && <Tag color="volcano">Sensível</Tag>}
                        {dado.menor && <Tag color="cyan">Menor</Tag>}
                      </Space>
                    );
                  })}
                </Space>
              </Space>
            </Card>
          ))}
        </Space>
      )}
    </Drawer>
  );
}

// ─── GestaoTerceiros ───────────────────────────────────────────────────────

export default function GestaoTerceiros() {
  const { message } = App.useApp();
  const [terceiros, setTerceiros] = useState<Terceiro[]>(TERCEIROS_SEED);
  const [auditorias, setAuditorias] = useState<Auditoria[]>(AUDITORIAS_SEED);

  const [drawerOpen, setDrawerOpen]     = useState(false);
  const [editingTerceiro, setEditingTerceiro] = useState<Terceiro | null>(null);
  const [terceiroForm, setTerceiroForm] = useState<Partial<Terceiro>>({});

  const [modalOpen, setModalOpen]             = useState(false);
  const [modalTerceiro, setModalTerceiro]     = useState<Terceiro | null>(null);
  const [editingAuditoria, setEditingAuditoria] = useState<Auditoria | null>(null);

  const [compartilhamentoOpen, setCompartilhamentoOpen]         = useState(false);
  const [compartilhamentoTerceiro, setCompartilhamentoTerceiro] = useState<Terceiro | null>(null);

  const metrics = useMemo(() => ({
    altoRisco:         auditorias.filter(a => a.risco === 'ALTO').length,
    semClausula:       auditorias.filter(a => !a.clausula_privacidade).length,
    internacional:     auditorias.filter(a => a.transferencia_internacional).length,
    semQuestionario:   auditorias.filter(a => a.score_lgpd === undefined).length,
    parecPendentes:    auditorias.filter(a => a.pareceres.some(p => p.status === 'PENDENTE')).length,
    emAnalise:         auditorias.filter(a => a.status === 'EM_ANALISE').length,
    suboperadores:     auditorias.filter(a => a.permite_subcontratacao).length,
  }), [auditorias]);

  function openNova(t: Terceiro) {
    setModalTerceiro(t);
    setEditingAuditoria(null);
    setModalOpen(true);
  }

  function openEditar(a: Auditoria) {
    setModalTerceiro(terceiros.find(t => t.id === a.terceiro_id) ?? null);
    setEditingAuditoria(a);
    setModalOpen(true);
  }

  function handleSaveAuditoria(data: ModalData & { risco: RiscoNivel }) {
    if (editingAuditoria) {
      setAuditorias(prev => prev.map(a => a.id === editingAuditoria.id ? { ...a, ...data } : a));
      message.success('Avaliação atualizada');
    } else {
      const next: Auditoria = {
        ...data,
        id: Math.max(0, ...auditorias.map(a => a.id)) + 1,
        terceiro_id: modalTerceiro!.id,
      };
      setAuditorias(prev => [next, ...prev]);
      message.success('Avaliação criada');
    }
    setModalOpen(false);
  }

  function handleSaveTerceiro() {
    if (!terceiroForm.razao_social?.trim()) { message.error('Informe a razão social'); return; }
    if (editingTerceiro) {
      setTerceiros(prev => prev.map(t => t.id === editingTerceiro.id ? { ...t, ...terceiroForm } : t));
      message.success('Terceiro atualizado');
    } else {
      setTerceiros(prev => [{ ...(terceiroForm as Terceiro), id: Math.max(0, ...terceiros.map(t => t.id)) + 1 }, ...prev]);
      message.success('Terceiro cadastrado');
    }
    setDrawerOpen(false);
  }

  // ── Auditoria nested columns ──────────────────────────────────────────────

  const auditoriaColumns: TableProps<Auditoria>['columns'] = [
    {
      title: 'Título',
      render: (_, a) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontSize: 13 }}>{a.titulo}</Text>
          {a.referencia && <Text type="secondary" style={{ fontSize: 12 }}>{a.referencia}</Text>}
        </Space>
      ),
    },
    {
      title: 'Papel', dataIndex: 'papel', width: 160,
      render: (v?: PapelTerceiro) => v
        ? <Tag color={PAPEL_CFG[v].color}>{PAPEL_CFG[v].label}</Tag>
        : <Tag color="default">Indefinido</Tag>,
    },
    {
      title: 'Risco', dataIndex: 'risco', width: 90,
      render: (v: RiscoNivel) => <Tag color={RISCO_CFG[v].color}>{RISCO_CFG[v].label}</Tag>,
    },
    {
      title: 'Status', dataIndex: 'status', width: 130,
      render: (v: StatusAuditoria) => <Tag color={STATUS_CFG[v].color}>{STATUS_CFG[v].label}</Tag>,
    },
    {
      title: 'Pareceres', width: 110,
      render: (_, a) => (
        <Space size={3}>
          {a.pareceres.map(p => (
            <Tooltip key={p.area} title={`${AREA_LABEL[p.area]}: ${PARECER_CFG[p.status].label}`}>
              <Tag color={PARECER_CFG[p.status].color} style={{ marginRight: 0, padding: '0 5px', fontSize: 11 }}>
                {p.area === 'TI_SEGURANCA' ? 'TI' : p.area}
              </Tag>
            </Tooltip>
          ))}
        </Space>
      ),
    },
    {
      title: 'Questionário', width: 140,
      render: (_, a) => a.score_lgpd !== undefined
        ? <Progress percent={a.score_lgpd} size="small" />
        : <Text type="secondary" style={{ fontSize: 12 }}>Pendente</Text>,
    },
    {
      width: 70,
      render: (_, a) => <Button size="small" onClick={() => openEditar(a)}>Editar</Button>,
    },
  ];

  // ── Terceiro main columns ─────────────────────────────────────────────────

  const terceiroColumns: TableProps<Terceiro>['columns'] = [
    {
      title: 'Terceiro',
      render: (_, t) => (
        <Space direction="vertical" size={0}>
          <Text strong>{t.nome_fantasia ?? t.razao_social}</Text>
          {t.nome_fantasia && <Text type="secondary" style={{ fontSize: 12 }}>{t.razao_social}</Text>}
          {t.cnpj && <Text type="secondary" style={{ fontSize: 11 }}>{t.cnpj}</Text>}
        </Space>
      ),
    },
    {
      title: 'DPO',
      render: (_, t) => t.dpo_nome
        ? <Space direction="vertical" size={0}><Text style={{ fontSize: 13 }}>{t.dpo_nome}</Text><Text type="secondary" style={{ fontSize: 12 }}>{t.dpo_email}</Text></Space>
        : <Text type="secondary">—</Text>,
    },
    {
      title: 'Avaliações', width: 100,
      render: (_, t) => {
        const n = auditorias.filter(a => a.terceiro_id === t.id).length;
        return <Tag icon={<AuditOutlined />}>{n}</Tag>;
      },
    },
    {
      title: 'Risco máx.', width: 100,
      render: (_, t) => {
        const avals = auditorias.filter(a => a.terceiro_id === t.id);
        if (!avals.length) return <Text type="secondary">—</Text>;
        const r: RiscoNivel = avals.some(a => a.risco === 'ALTO') ? 'ALTO' : avals.some(a => a.risco === 'MEDIO') ? 'MEDIO' : 'BAIXO';
        return <Tag color={RISCO_CFG[r].color}>{RISCO_CFG[r].label}</Tag>;
      },
    },
    {
      width: 200,
      render: (_, t) => (
        <Space size={4}>
          <Button size="small" type="primary" icon={<PlusOutlined />} onClick={() => openNova(t)}>Avaliar</Button>
          <Button size="small" onClick={() => { setEditingTerceiro(t); setTerceiroForm({ ...t }); setDrawerOpen(true); }}>Editar</Button>
          <Tooltip title="Ver compartilhamentos no inventário">
            <Button
              size="small"
              icon={<ShareAltOutlined />}
              onClick={() => { setCompartilhamentoTerceiro(t); setCompartilhamentoOpen(true); }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <Content style={{ padding: 0 }}>
      <Space direction="vertical" size={16} style={{ width: '100%' }}>

        <Space style={{ width: '100%', justifyContent: 'space-between' }} align="start">
          <div>
            <Title level={2} style={{ margin: 0 }}>Gestão de Terceiros</Title>
            <Text type="secondary">Governança de fornecedores e operadores com acesso a dados pessoais.</Text>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingTerceiro(null); setTerceiroForm({}); setDrawerOpen(true); }}>
            Novo terceiro
          </Button>
        </Space>

        <Alert type="info" showIcon message="Protótipo"
          description="Valida o conceito Terceiro → N Avaliações com risco calculado pelo critério ANPD e pareceres por área (TI / DPO / Jurídico)." />

        <Row gutter={[12, 12]}>
          {[
            { title: 'Risco alto',       value: metrics.altoRisco,       icon: <WarningOutlined />,             danger: metrics.altoRisco > 0 },
            { title: 'Sem cláusula',     value: metrics.semClausula,     icon: <FileProtectOutlined />,         danger: metrics.semClausula > 0 },
            { title: 'Internacional',    value: metrics.internacional,   icon: <GlobalOutlined /> },
            { title: 'Sem questionário', value: metrics.semQuestionario, icon: <ExclamationCircleOutlined /> },
            { title: 'Pareceres pend.',  value: metrics.parecPendentes,  icon: <AuditOutlined /> },
            { title: 'Em análise',       value: metrics.emAnalise,       icon: <SafetyCertificateOutlined /> },
            { title: 'Suboperadores',    value: metrics.suboperadores,   icon: <ApartmentOutlined /> },
          ].map(m => (
            <Col key={m.title} xs={12} sm={8} md={6} xl={3}>
              <Card size="small">
                <Statistic title={m.title} value={m.value} prefix={m.icon} valueStyle={m.danger ? { color: '#ff4d4f' } : undefined} />
              </Card>
            </Col>
          ))}
        </Row>

        <Card title="Terceiros governados">
          <Table
            rowKey="id"
            columns={terceiroColumns}
            dataSource={terceiros}
            size="middle"
            pagination={false}
            expandable={{
              expandedRowRender: t => {
                const avals = auditorias.filter(a => a.terceiro_id === t.id);
                return (
                  <div style={{ padding: '8px 0 4px' }}>
                    <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text strong style={{ fontSize: 13 }}>
                        Avaliações de {t.nome_fantasia ?? t.razao_social}
                      </Text>
                      <Button size="small" icon={<PlusOutlined />} onClick={() => openNova(t)}>
                        Nova avaliação
                      </Button>
                    </Space>
                    {avals.length === 0
                      ? <Text type="secondary">Nenhuma avaliação cadastrada.</Text>
                      : <Table rowKey="id" columns={auditoriaColumns} dataSource={avals} size="small" pagination={false} />
                    }
                  </div>
                );
              },
            }}
          />
        </Card>

      </Space>

      <Drawer
        title={editingTerceiro ? 'Editar terceiro' : 'Novo terceiro'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={460}
        destroyOnClose
        extra={<Button type="primary" onClick={handleSaveTerceiro}>Salvar</Button>}
      >
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <div>
            <Text strong>Razão social *</Text>
            <Input style={{ marginTop: 4 }} value={terceiroForm.razao_social} onChange={e => setTerceiroForm(p => ({ ...p, razao_social: e.target.value }))} />
          </div>
          <div>
            <Text strong>Nome fantasia</Text>
            <Input style={{ marginTop: 4 }} value={terceiroForm.nome_fantasia} onChange={e => setTerceiroForm(p => ({ ...p, nome_fantasia: e.target.value }))} />
          </div>
          <div>
            <Text strong>CNPJ / Documento</Text>
            <Input style={{ marginTop: 4 }} placeholder="CNPJ, NIF ou identificador estrangeiro" value={terceiroForm.cnpj} onChange={e => setTerceiroForm(p => ({ ...p, cnpj: e.target.value }))} />
          </div>
          <Row gutter={12}>
            <Col span={12}>
              <Text strong>DPO — Nome</Text>
              <Input style={{ marginTop: 4 }} value={terceiroForm.dpo_nome} onChange={e => setTerceiroForm(p => ({ ...p, dpo_nome: e.target.value }))} />
            </Col>
            <Col span={12}>
              <Text strong>DPO — E-mail</Text>
              <Input style={{ marginTop: 4 }} value={terceiroForm.dpo_email} onChange={e => setTerceiroForm(p => ({ ...p, dpo_email: e.target.value }))} />
            </Col>
          </Row>
        </Space>
      </Drawer>

      <AuditoriaModal
        open={modalOpen}
        terceiro={modalTerceiro}
        editing={editingAuditoria}
        onSave={handleSaveAuditoria}
        onCancel={() => setModalOpen(false)}
      />

      <DrawerCompartilhamentoInventario
        open={compartilhamentoOpen}
        terceiro={compartilhamentoTerceiro}
        onClose={() => setCompartilhamentoOpen(false)}
      />
    </Content>
  );
}
