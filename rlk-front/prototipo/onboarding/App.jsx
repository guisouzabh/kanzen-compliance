import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../src/services/api';
import { useEmpresaContext } from '../../src/contexts/EmpresaContext';

const steps = [
  {
    id: 'welcome',
    title: 'Boas-vindas',
    eyebrow: 'Introdução',
    description: 'Entenda o caminho inicial para estruturar a adequação LGPD da sua empresa.'
  },
  {
    id: 'company',
    title: 'Início',
    eyebrow: 'Dados da empresa',
    description: 'Informe os dados essenciais para iniciar o diagnóstico e a governança.'
  },
  {
    id: 'structure',
    title: 'Estrutura Organizacional',
    eyebrow: 'Áreas envolvidas',
    description: 'Mapeie as áreas que participam do tratamento de dados pessoais.'
  },
  {
    id: 'governance',
    title: 'Governança',
    eyebrow: 'Responsabilidade',
    description: 'Defina como a empresa conduz decisões, prioridades e prestação de contas.'
  },
  {
    id: 'diagnosis',
    title: 'Pré-Diagnóstico',
    eyebrow: 'Readiness LGPD',
    description: 'Responda perguntas objetivas para gerar score e ações iniciais.'
  },
  {
    id: 'actions',
    title: 'Ações',
    eyebrow: 'Plano gerado',
    description: 'Veja as ações recomendadas e a pontuação inicial de maturidade.'
  },
  {
    id: 'finish',
    title: 'Finalização',
    eyebrow: 'Próximo passo',
    description: 'Conclua o onboarding e avance para criação do usuário.'
  }
];

const defaultAreas = [
  'RH / Gestão de Pessoas',
  'Financeiro',
  'TI',
  'Jurídico',
  'Comercial',
  'Marketing'
];

const governanceOptions = [
  'DPO interno',
  'DPO as a service',
  'Comitê de Privacidade',
  'Sem estrutura de governança'
];

const diagnosisQuestions = [
  {
    id: 'privacyByDesign',
    label: 'A LGPD é aplicada desde o início dos projetos',
    action: 'aplicar LGPD desde o início de novos projetos'
  },
  {
    id: 'rightsProcess',
    label: 'Existe processo de atendimento aos direitos dos titulares',
    action: 'formalizar processo de atendimento aos direitos dos titulares'
  },
  {
    id: 'thirdPartyEvaluation',
    label: 'Existe avaliação de terceiros',
    action: 'avaliar terceiros e operadores que tratam dados pessoais'
  },
  {
    id: 'contractClauses',
    label: 'Contratos incluem cláusulas LGPD',
    action: 'incluir cláusulas LGPD em contratos e aditivos'
  },
  {
    id: 'securityPolicy',
    label: 'Existe política de segurança',
    action: 'publicar política de segurança da informação'
  },
  {
    id: 'securityTraining',
    label: 'Existe treinamento de segurança',
    action: 'treinar colaboradores em segurança da informação'
  },
  {
    id: 'secureDisposal',
    label: 'Existe processo seguro de descarte',
    action: 'definir processo seguro de descarte de dados'
  },
  {
    id: 'firewallProtection',
    label: 'Existe proteção por firewall',
    action: 'validar proteção por firewall e controles de perímetro'
  },
  {
    id: 'incidentProcess',
    label: 'Existe processo de resposta a incidentes',
    action: 'estruturar processo de resposta a incidentes'
  },
  {
    id: 'cookieManagement',
    label: 'Existe gestão de cookies',
    action: 'implantar gestão de cookies e consentimentos'
  },
  {
    id: 'lgpdTraining',
    label: 'Existe treinamento LGPD',
    action: 'realizar treinamento LGPD para equipes-chave'
  }
];

const initialAnswers = diagnosisQuestions.reduce((acc, question) => {
  acc[question.id] = null;
  return acc;
}, {});

const styles = {
  shell: {
    display: 'grid',
    gridTemplateColumns: '292px 1fr',
    background:
      'radial-gradient(circle at top left, rgba(37, 99, 235, 0.12), transparent 30%), linear-gradient(135deg, #f8fbff 0%, #f4f7fb 44%, #eef4ff 100%)',
    color: '#101828',
    fontFamily: 'Inter, Poppins, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    borderRadius: 16,
    overflow: 'hidden',
    border: '1px solid rgba(226, 232, 240, 0.92)'
  },
  sidebar: {
    padding: '28px 22px',
    borderRight: '1px solid rgba(148, 163, 184, 0.24)',
    background: 'rgba(255, 255, 255, 0.78)'
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 34
  },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    display: 'grid',
    placeItems: 'center',
    color: '#ffffff',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)',
    boxShadow: '0 16px 34px rgba(37, 99, 235, 0.28)'
  },
  brandTitle: {
    margin: 0,
    fontSize: 15,
    letterSpacing: 0,
    fontWeight: 800
  },
  brandSubtitle: {
    margin: '3px 0 0',
    fontSize: 12,
    color: '#64748b'
  },
  nav: {
    display: 'grid',
    gap: 8
  },
  navItem: {
    width: '100%',
    display: 'grid',
    gridTemplateColumns: '32px 1fr',
    gap: 11,
    alignItems: 'center',
    padding: '10px 11px',
    border: '1px solid transparent',
    borderRadius: 14,
    background: 'transparent',
    textAlign: 'left',
    color: '#475569',
    cursor: 'pointer',
    transition: 'all 180ms ease'
  },
  navItemActive: {
    color: '#0f172a',
    background: '#ffffff',
    border: '1px solid rgba(37, 99, 235, 0.18)',
    boxShadow: '0 12px 28px rgba(15, 23, 42, 0.08)'
  },
  navIndex: {
    width: 32,
    height: 32,
    borderRadius: 11,
    display: 'grid',
    placeItems: 'center',
    background: '#e2e8f0',
    color: '#475569',
    fontSize: 13,
    fontWeight: 800
  },
  navIndexActive: {
    background: 'linear-gradient(135deg, #2563eb, #38bdf8)',
    color: '#ffffff'
  },
  navTitle: {
    display: 'block',
    fontSize: 13,
    lineHeight: 1.2,
    fontWeight: 800
  },
  navEyebrow: {
    display: 'block',
    marginTop: 3,
    fontSize: 11,
    color: '#94a3b8'
  },
  sidebarFooter: {
    marginTop: 28,
    padding: 16,
    borderRadius: 16,
    background: '#f8fafc',
    border: '1px solid #e2e8f0'
  },
  main: {
    padding: '34px 44px 42px',
    minWidth: 0
  },
  topbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 24,
    marginBottom: 24
  },
  progressWrap: {
    width: 280
  },
  progressMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 8,
    fontSize: 12,
    color: '#64748b',
    fontWeight: 700
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 99,
    background: '#e2e8f0',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    background: 'linear-gradient(90deg, #2563eb, #38bdf8)',
    transition: 'width 220ms ease'
  },
  headerCard: {
    borderRadius: 16,
    padding: 24,
    background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.98), rgba(30, 64, 175, 0.9))',
    color: '#ffffff',
    boxShadow: '0 22px 52px rgba(15, 23, 42, 0.18)',
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 22
  },
  headerGlow: {
    position: 'absolute',
    right: -120,
    top: -120,
    width: 300,
    height: 300,
    borderRadius: '50%',
    background: 'rgba(56, 189, 248, 0.2)'
  },
  eyebrow: {
    margin: 0,
    color: '#bfdbfe',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    fontWeight: 900
  },
  title: {
    margin: '10px 0 8px',
    fontFamily: 'Poppins, Inter, system-ui, sans-serif',
    fontSize: 34,
    lineHeight: 1.1,
    letterSpacing: 0,
    fontWeight: 800
  },
  subtitle: {
    margin: 0,
    maxWidth: 720,
    color: '#dbeafe',
    fontSize: 15,
    lineHeight: 1.65
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 328px',
    gap: 22,
    alignItems: 'start'
  },
  card: {
    borderRadius: 16,
    background: 'rgba(255, 255, 255, 0.92)',
    border: '1px solid rgba(226, 232, 240, 0.92)',
    boxShadow: '0 18px 42px rgba(15, 23, 42, 0.08)'
  },
  cardBody: {
    padding: 24
  },
  sectionTitle: {
    margin: '0 0 6px',
    fontSize: 19,
    fontWeight: 850,
    letterSpacing: 0
  },
  sectionText: {
    margin: '0 0 20px',
    color: '#64748b',
    fontSize: 14,
    lineHeight: 1.6
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 16
  },
  field: {
    display: 'grid',
    gap: 8
  },
  label: {
    fontSize: 12,
    fontWeight: 850,
    color: '#334155'
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    border: '1px solid #dbe3ef',
    borderRadius: 12,
    padding: '12px 13px',
    color: '#0f172a',
    fontSize: 14,
    outline: 'none',
    background: '#ffffff',
    boxShadow: '0 1px 0 rgba(15, 23, 42, 0.02)'
  },
  areaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 12
  },
  selectable: {
    border: '1px solid #dbe3ef',
    background: '#ffffff',
    borderRadius: 14,
    padding: 14,
    minHeight: 74,
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 180ms ease'
  },
  selectableActive: {
    borderColor: '#2563eb',
    background: '#eff6ff',
    boxShadow: '0 12px 28px rgba(37, 99, 235, 0.12)'
  },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    padding: '8px 11px',
    background: '#eef6ff',
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: 800
  },
  addArea: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    gap: 10,
    marginTop: 18
  },
  governanceGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 14
  },
  radioTitle: {
    display: 'block',
    color: '#0f172a',
    fontWeight: 850,
    fontSize: 14
  },
  radioDesc: {
    display: 'block',
    marginTop: 8,
    color: '#64748b',
    fontSize: 12,
    lineHeight: 1.5
  },
  questionList: {
    display: 'grid',
    gap: 11
  },
  question: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    gap: 16,
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    border: '1px solid #e2e8f0',
    background: '#ffffff'
  },
  questionText: {
    fontSize: 14,
    fontWeight: 750,
    color: '#1e293b'
  },
  segmented: {
    display: 'inline-grid',
    gridTemplateColumns: '1fr 1fr',
    padding: 4,
    borderRadius: 12,
    background: '#f1f5f9',
    gap: 4
  },
  segment: {
    border: 0,
    borderRadius: 9,
    padding: '8px 13px',
    background: 'transparent',
    color: '#64748b',
    fontWeight: 850,
    cursor: 'pointer'
  },
  segmentYes: {
    color: '#047857',
    background: '#d1fae5'
  },
  segmentNo: {
    color: '#b91c1c',
    background: '#fee2e2'
  },
  summaryCard: {
    position: 'sticky',
    top: 28
  },
  scoreCircle: {
    width: 132,
    height: 132,
    borderRadius: '50%',
    margin: '6px auto 18px',
    display: 'grid',
    placeItems: 'center',
    background: 'conic-gradient(#2563eb var(--score), #e2e8f0 0)',
    position: 'relative'
  },
  scoreInner: {
    width: 106,
    height: 106,
    borderRadius: '50%',
    background: '#ffffff',
    display: 'grid',
    placeItems: 'center',
    color: '#0f172a',
    fontSize: 28,
    fontWeight: 900
  },
  statGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 10
  },
  stat: {
    padding: 12,
    borderRadius: 14,
    background: '#f8fafc',
    border: '1px solid #e2e8f0'
  },
  statValue: {
    display: 'block',
    fontSize: 20,
    color: '#0f172a',
    fontWeight: 900
  },
  statLabel: {
    display: 'block',
    marginTop: 3,
    fontSize: 11,
    color: '#64748b',
    fontWeight: 750
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 12
  },
  actionCard: {
    padding: 15,
    borderRadius: 15,
    border: '1px solid #dbeafe',
    background: 'linear-gradient(180deg, #ffffff, #f8fbff)',
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)'
  },
  actionIcon: {
    width: 28,
    height: 28,
    display: 'grid',
    placeItems: 'center',
    borderRadius: 10,
    color: '#1d4ed8',
    background: '#dbeafe',
    marginBottom: 12,
    fontWeight: 900
  },
  actionText: {
    margin: 0,
    fontSize: 13,
    lineHeight: 1.5,
    color: '#1e293b',
    fontWeight: 750
  },
  finishHero: {
    padding: 30,
    borderRadius: 16,
    background: 'linear-gradient(135deg, #ffffff, #eef6ff)',
    border: '1px solid #dbeafe',
    textAlign: 'center',
    boxShadow: '0 18px 42px rgba(15, 23, 42, 0.08)'
  },
  finishTitle: {
    margin: '4px 0 10px',
    fontSize: 31,
    fontFamily: 'Poppins, Inter, system-ui, sans-serif',
    fontWeight: 850,
    letterSpacing: 0
  },
  finishText: {
    margin: '0 auto 22px',
    color: '#64748b',
    maxWidth: 620,
    lineHeight: 1.7
  },
  nextStepsWrap: {
    margin: '22px auto 0',
    maxWidth: 760,
    textAlign: 'left'
  },
  nextStepsIntro: {
    margin: '0 0 14px',
    padding: 16,
    borderRadius: 14,
    background: '#ffffff',
    border: '1px solid #dbeafe',
    color: '#475569',
    fontSize: 14,
    lineHeight: 1.6,
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.05)'
  },
  nextStepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 12
  },
  nextStepCard: {
    border: '1px solid #dbeafe',
    borderRadius: 15,
    padding: 16,
    background: '#ffffff',
    color: '#1e293b',
    textAlign: 'left',
    cursor: 'pointer',
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)'
  },
  nextStepTitle: {
    display: 'block',
    marginTop: 12,
    color: '#0f172a',
    fontSize: 13,
    fontWeight: 900,
    lineHeight: 1.35
  },
  nextStepDesc: {
    display: 'block',
    marginTop: 8,
    color: '#64748b',
    fontSize: 12,
    lineHeight: 1.5
  },
  buttonRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginTop: 22
  },
  button: {
    border: '1px solid #dbe3ef',
    borderRadius: 12,
    padding: '11px 16px',
    background: '#ffffff',
    color: '#334155',
    fontSize: 14,
    fontWeight: 850,
    cursor: 'pointer',
    transition: 'all 180ms ease'
  },
  primaryButton: {
    border: 0,
    color: '#ffffff',
    background: 'linear-gradient(135deg, #2563eb, #38bdf8)',
    boxShadow: '0 14px 28px rgba(37, 99, 235, 0.24)'
  },
  muted: {
    color: '#64748b'
  },
  small: {
    fontSize: 12,
    lineHeight: 1.5
  },
  divider: {
    height: 1,
    background: '#e2e8f0',
    margin: '18px 0'
  }
};

function governanceDescription(option) {
  const descriptions = {
    'DPO interno': 'Responsável interno formalmente nomeado para orientar e operar a governança de privacidade.',
    'DPO as a service': 'Especialista externo com rotina de acompanhamento, orientação e interface regulatória.',
    'Comitê de Privacidade': 'Grupo multidisciplinar para decisões, priorização e acompanhamento das ações LGPD.',
    'Sem estrutura de governança': 'A empresa ainda precisa estruturar papéis, responsabilidades e rito de decisão.'
  };

  return descriptions[option];
}

function App() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [company, setCompany] = useState({
    nomeEmpresa: '',
    cnpj: '',
    unidade: '',
    responsavel: '',
    email: ''
  });
  const [areas, setAreas] = useState(defaultAreas);
  const [selectedAreas, setSelectedAreas] = useState(defaultAreas);
  const [newArea, setNewArea] = useState('');
  const [governance, setGovernance] = useState('Sem estrutura de governança');
  const [answers, setAnswers] = useState(initialAnswers);
  const { empresaSelecionada } = useEmpresaContext();
  const [carregandoProgresso, setCarregandoProgresso] = useState(true);
  const [salvandoProgresso, setSalvandoProgresso] = useState(false);
  const [concluindo, setConcluindo] = useState(false);
  const [resultadoConclusao, setResultadoConclusao] = useState(null);

  useEffect(() => {
    if (!empresaSelecionada) {
      setCarregandoProgresso(false);
      return;
    }

    let ativo = true;
    async function carregarProgresso() {
      setCarregandoProgresso(true);
      try {
        const resp = await api.get('/onboarding', { params: { empresa_id: empresaSelecionada } });
        const dados = resp.data;
        if (!ativo || !dados?.respostas) return;

        const salvo = dados.respostas;
        if (salvo.company) setCompany(salvo.company);
        if (salvo.areas) setAreas(salvo.areas);
        if (salvo.selectedAreas) setSelectedAreas(salvo.selectedAreas);
        if (salvo.governance) setGovernance(salvo.governance);
        if (salvo.answers) setAnswers(salvo.answers);

        const indiceEtapa = steps.findIndex((step) => step.id === dados.etapa_atual);
        if (indiceEtapa >= 0 && dados.onboarding_status !== 'CONCLUIDO') {
          setCurrentStep(indiceEtapa);
        }
      } catch (err) {
        console.error('Erro ao carregar progresso do onboarding', err);
      } finally {
        if (ativo) setCarregandoProgresso(false);
      }
    }

    carregarProgresso();
    return () => {
      ativo = false;
    };
  }, [empresaSelecionada]);

  async function salvarProgresso(proximaEtapaId) {
    if (!empresaSelecionada) return;
    setSalvandoProgresso(true);
    try {
      await api.put('/onboarding', {
        empresa_id: empresaSelecionada,
        etapa_atual: proximaEtapaId,
        respostas: { company, areas, selectedAreas, governance, answers }
      });
    } catch (err) {
      console.error('Erro ao salvar progresso do onboarding', err);
    } finally {
      setSalvandoProgresso(false);
    }
  }

  async function concluirOnboarding() {
    if (!empresaSelecionada) {
      setCurrentStep((previous) => Math.min(previous + 1, steps.length - 1));
      return;
    }
    setConcluindo(true);
    try {
      const resp = await api.post('/onboarding/concluir', {
        empresa_id: empresaSelecionada,
        respostas: { company, areas, selectedAreas, governance, answers }
      });
      setResultadoConclusao(resp.data);
      window.dispatchEvent(new Event('onboarding:atualizado'));
    } catch (err) {
      console.error('Erro ao concluir onboarding', err);
    } finally {
      setConcluindo(false);
      setCurrentStep((previous) => Math.min(previous + 1, steps.length - 1));
    }
  }

  const answeredCount = useMemo(
    () => Object.values(answers).filter((answer) => answer !== null).length,
    [answers]
  );

  const yesCount = useMemo(
    () => Object.values(answers).filter((answer) => answer === true).length,
    [answers]
  );

  const noCount = useMemo(
    () => Object.values(answers).filter((answer) => answer === false).length,
    [answers]
  );

  const score = useMemo(() => {
    const max = diagnosisQuestions.length * 3;
    const points = yesCount * 3;
    return Math.round((points / max) * 100);
  }, [yesCount]);

  const generatedActions = useMemo(() => {
    const actions = [];

    if (governance === 'Sem estrutura de governança') {
      actions.push('Nomear DPO ou estruturar Comitê de Privacidade');
    }

    actions.push('Criar inventário inicial de dados pessoais');

    diagnosisQuestions.forEach((question) => {
      if (answers[question.id] === false) {
        actions.push(`Implementar: ${question.action}`);
      }
    });

    return actions;
  }, [answers, governance]);

  const progress = Math.round(((currentStep + 1) / steps.length) * 100);
  const activeStep = steps[currentStep];

  function updateCompanyField(field, value) {
    setCompany((previous) => ({ ...previous, [field]: value }));
  }

  function toggleArea(area) {
    setSelectedAreas((previous) =>
      previous.includes(area) ? previous.filter((item) => item !== area) : [...previous, area]
    );
  }

  function addArea() {
    const trimmedArea = newArea.trim();

    if (!trimmedArea || areas.includes(trimmedArea)) {
      setNewArea('');
      return;
    }

    setAreas((previous) => [...previous, trimmedArea]);
    setSelectedAreas((previous) => [...previous, trimmedArea]);
    setNewArea('');
  }

  function setAnswer(questionId, value) {
    setAnswers((previous) => ({ ...previous, [questionId]: value }));
  }

  function goNext() {
    if (currentStep === steps.length - 2) {
      concluirOnboarding();
      return;
    }
    const proximaEtapa = steps[Math.min(currentStep + 1, steps.length - 1)];
    setCurrentStep((previous) => Math.min(previous + 1, steps.length - 1));
    salvarProgresso(proximaEtapa.id);
  }

  function goPrevious() {
    setCurrentStep((previous) => Math.max(previous - 1, 0));
  }

  function renderWelcome() {
    return (
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <h2 style={styles.sectionTitle}>Onboarding orientado para adequação LGPD</h2>
          <p style={styles.sectionText}>
            Este fluxo transforma informações iniciais da empresa em uma primeira estrutura de governança, diagnóstico
            de prontidão, ações recomendadas e um score básico de maturidade. A proposta é acelerar a saída de um
            cadastro simples para um plano operacional de privacidade.
          </p>

          <div style={styles.areaGrid}>
            {[
              ['01', 'Governança', 'Define papéis, responsáveis e estrutura inicial de decisão.'],
              ['02', 'Diagnóstico', 'Avalia práticas essenciais de segurança, contratos, direitos e incidentes.'],
              ['03', 'Ações', 'Converte lacunas em tarefas para o módulo de AÇÕES.']
            ].map(([index, title, description]) => (
              <div key={title} style={styles.actionCard}>
                <div style={styles.actionIcon}>{index}</div>
                <p style={styles.actionText}>{title}</p>
                <p style={{ ...styles.sectionText, margin: '8px 0 0', fontSize: 12 }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function renderCompany() {
    const fields = [
      ['nomeEmpresa', 'Nome da empresa', 'Ex.: Kanzen Compliance'],
      ['cnpj', 'CNPJ', '00.000.000/0001-00'],
      ['unidade', 'Unidade', 'Matriz, filial ou operação'],
      ['responsavel', 'Responsável', 'Nome do responsável pelo onboarding'],
      ['email', 'E-mail', 'responsavel@empresa.com.br']
    ];

    return (
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <h2 style={styles.sectionTitle}>Dados da empresa</h2>
          <p style={styles.sectionText}>
            Essas informações criam a base do ambiente e identificam quem será acionado durante a implantação.
          </p>

          <div style={styles.formGrid}>
            {fields.map(([field, label, placeholder]) => (
              <label key={field} style={styles.field}>
                <span style={styles.label}>{label}</span>
                <input
                  style={styles.input}
                  value={company[field]}
                  placeholder={placeholder}
                  onChange={(event) => updateCompanyField(field, event.target.value)}
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function renderStructure() {
    return (
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <h2 style={styles.sectionTitle}>Estrutura organizacional sugerida</h2>
          <p style={styles.sectionText}>
            Selecione as áreas que entram no inventário inicial. O desenho organizacional ajuda a distribuir
            responsabilidades e priorizar entrevistas.
          </p>

          <div style={styles.areaGrid}>
            {areas.map((area) => {
              const selected = selectedAreas.includes(area);

              return (
                <button
                  key={area}
                  type="button"
                  style={{
                    ...styles.selectable,
                    ...(selected ? styles.selectableActive : {})
                  }}
                  onClick={() => toggleArea(area)}
                >
                  <span style={styles.radioTitle}>{area}</span>
                  <span style={styles.radioDesc}>{selected ? 'Incluída no onboarding' : 'Clique para incluir'}</span>
                </button>
              );
            })}
          </div>

          <div style={styles.addArea}>
            <input
              style={styles.input}
              value={newArea}
              placeholder="Adicionar área customizada"
              onChange={(event) => setNewArea(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addArea();
                }
              }}
            />
            <button type="button" style={{ ...styles.button, ...styles.primaryButton }} onClick={addArea}>
              Adicionar
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderGovernance() {
    return (
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <h2 style={styles.sectionTitle}>Modelo de governança</h2>
          <p style={styles.sectionText}>
            A governança define quem decide, acompanha riscos e mantém a adequação funcionando depois do onboarding.
          </p>

          <div style={styles.governanceGrid}>
            {governanceOptions.map((option) => {
              const selected = governance === option;

              return (
                <button
                  key={option}
                  type="button"
                  style={{
                    ...styles.selectable,
                    minHeight: 118,
                    ...(selected ? styles.selectableActive : {})
                  }}
                  onClick={() => setGovernance(option)}
                >
                  <span style={styles.radioTitle}>{option}</span>
                  <span style={styles.radioDesc}>{governanceDescription(option)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderDiagnosis() {
    return (
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <h2 style={styles.sectionTitle}>Pré-diagnóstico de prontidão</h2>
          <p style={styles.sectionText}>
            Cada resposta SIM adiciona 3 pontos. Respostas NÃO viram ações automáticas para o plano inicial.
          </p>

          <div style={styles.questionList}>
            {diagnosisQuestions.map((question, index) => (
              <div key={question.id} style={styles.question}>
                <span style={styles.questionText}>
                  {String(index + 1).padStart(2, '0')}. {question.label}
                </span>
                <span style={styles.segmented}>
                  <button
                    type="button"
                    style={{
                      ...styles.segment,
                      ...(answers[question.id] === true ? styles.segmentYes : {})
                    }}
                    onClick={() => setAnswer(question.id, true)}
                  >
                    SIM
                  </button>
                  <button
                    type="button"
                    style={{
                      ...styles.segment,
                      ...(answers[question.id] === false ? styles.segmentNo : {})
                    }}
                    onClick={() => setAnswer(question.id, false)}
                  >
                    NÃO
                  </button>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function renderActions() {
    return (
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <h2 style={styles.sectionTitle}>Ações geradas automaticamente</h2>
          <p style={styles.sectionText}>
            O plano inicial combina estrutura de governança, inventário e lacunas identificadas no pré-diagnóstico.
          </p>

          <div style={styles.actionsGrid}>
            {generatedActions.map((action, index) => (
              <div key={`${action}-${index}`} style={styles.actionCard}>
                <div style={styles.actionIcon}>{index + 1}</div>
                <p style={styles.actionText}>{action}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function renderFinish() {
    const nextSteps = [
      {
        index: '01',
        title: 'Criar usuários',
        description: 'Convide responsáveis por governança, áreas de negócio e execução das ações.',
        to: '/usuarios'
      },
      {
        index: '02',
        title: 'Visualizar Projeto Adequação LGPD',
        description: 'Acompanhe as ações geradas, prioridades e responsáveis no módulo AÇÕES.',
        to: '/projetos-acoes'
      },
      {
        index: '03',
        title: 'Visualizar o Treinamento Rápido sobre nossa metodologia',
        description: 'Alinhe o time sobre a forma de trabalho antes da primeira rodada operacional.',
        to: '/capacitacao'
      }
    ];

    return (
      <div style={styles.finishHero}>
        <p style={styles.eyebrow}>Onboarding concluído</p>
        <h2 style={styles.finishTitle}>🎉 Sua adequação já começou!</h2>
        <p style={styles.finishText}>
          {resultadoConclusao?.parecer ??
            `A empresa iniciou sua jornada LGPD com score de ${score}% e ${generatedActions.length} ação${
              generatedActions.length === 1 ? '' : 'es'
            } pronta${generatedActions.length === 1 ? '' : 's'} para execução no módulo AÇÕES.`}
        </p>

        <div style={{ ...styles.statGrid, maxWidth: 520, margin: '0 auto 22px' }}>
          <div style={styles.stat}>
            <span style={styles.statValue}>{score}%</span>
            <span style={styles.statLabel}>Maturidade inicial</span>
          </div>
          <div style={styles.stat}>
            <span style={styles.statValue}>{generatedActions.length}</span>
            <span style={styles.statLabel}>Ações no módulo AÇÕES</span>
          </div>
        </div>

        <div style={styles.nextStepsWrap}>
          <p style={styles.nextStepsIntro}>
            O onboarding criou o ponto de partida. Agora a empresa precisa transformar o diagnóstico em operação:
            distribuir responsabilidades, abrir o plano de adequação e preparar o time para executar a metodologia.
          </p>

          <div style={styles.nextStepsGrid}>
            {nextSteps.map((step, index) => (
              <button
                key={step.title}
                type="button"
                onClick={() => navigate(step.to)}
                style={{
                  ...styles.nextStepCard,
                  ...(index === 0 ? styles.primaryButton : {})
                }}
              >
                <span
                  style={{
                    ...styles.actionIcon,
                    marginBottom: 0,
                    ...(index === 0 ? { background: 'rgba(255, 255, 255, 0.18)', color: '#ffffff' } : {})
                  }}
                >
                  {step.index}
                </span>
                <span style={{ ...styles.nextStepTitle, ...(index === 0 ? { color: '#ffffff' } : {}) }}>
                  {step.title}
                </span>
                <span style={{ ...styles.nextStepDesc, ...(index === 0 ? { color: '#dbeafe' } : {}) }}>
                  {step.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function renderStepContent() {
    const renderers = {
      welcome: renderWelcome,
      company: renderCompany,
      structure: renderStructure,
      governance: renderGovernance,
      diagnosis: renderDiagnosis,
      actions: renderActions,
      finish: renderFinish
    };

    return renderers[activeStep.id]();
  }

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandMark}>K</div>
          <div>
            <h1 style={styles.brandTitle}>Kanzen LGPD</h1>
            <p style={styles.brandSubtitle}>Onboarding compliance</p>
          </div>
        </div>

        <nav style={styles.nav} aria-label="Etapas do onboarding">
          {steps.map((step, index) => {
            const active = index === currentStep;

            return (
              <button
                key={step.id}
                type="button"
                style={{
                  ...styles.navItem,
                  ...(active ? styles.navItemActive : {})
                }}
                onClick={() => setCurrentStep(index)}
              >
                <span
                  style={{
                    ...styles.navIndex,
                    ...(active ? styles.navIndexActive : {})
                  }}
                >
                  {index + 1}
                </span>
                <span>
                  <span style={styles.navTitle}>{step.title}</span>
                  <span style={styles.navEyebrow}>{step.eyebrow}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div style={styles.sidebarFooter}>
          <span style={styles.chip}>Score em tempo real</span>
          <div style={styles.divider} />
          <p style={{ ...styles.sectionText, margin: 0, fontSize: 12 }}>
            Dica de arquitetura: mantenha regras de score e geração de ações versionadas para auditoria e evolução do
            produto.
          </p>
        </div>
      </aside>

      <main style={styles.main}>
        <div style={styles.topbar}>
          <div>
            <p style={{ ...styles.eyebrow, color: '#2563eb' }}>Protótipo SaaS</p>
            <h2 style={{ ...styles.sectionTitle, fontSize: 22, marginTop: 5 }}>Onboarding LGPD</h2>
          </div>

          <div style={styles.progressWrap}>
            <div style={styles.progressMeta}>
              <span>Etapa {currentStep + 1} de {steps.length}</span>
              <span>{progress}%</span>
            </div>
            <div style={styles.progressTrack}>
              <div style={{ ...styles.progressFill, width: `${progress}%` }} />
            </div>
          </div>
        </div>

        {!carregandoProgresso && !empresaSelecionada ? (
          <div
            style={{
              background: '#fff4e5',
              border: '1px solid #f5b26b',
              borderRadius: 12,
              padding: '12px 16px',
              marginBottom: 16,
              color: '#8a5a1f',
              fontSize: 13
            }}
          >
            Nenhuma empresa selecionada. Suas respostas não serão salvas até que uma empresa esteja vinculada ao seu
            usuário — fale com um administrador ou selecione uma empresa pelo menu do seu usuário.
          </div>
        ) : null}

        <section style={styles.headerCard}>
          <div style={styles.headerGlow} />
          <div style={{ position: 'relative' }}>
            <p style={styles.eyebrow}>{activeStep.eyebrow}</p>
            <h1 style={styles.title}>{activeStep.title}</h1>
            <p style={styles.subtitle}>{activeStep.description}</p>
          </div>
        </section>

        <div style={styles.contentGrid}>
          <div>
            {renderStepContent()}

            <div style={styles.buttonRow}>
              <button type="button" style={styles.button} onClick={goPrevious} disabled={currentStep === 0}>
                Voltar
              </button>
              <button
                type="button"
                style={{ ...styles.button, ...styles.primaryButton }}
                onClick={goNext}
                disabled={currentStep === steps.length - 1 || salvandoProgresso || concluindo}
              >
                {concluindo ? 'Concluindo...' : currentStep === steps.length - 2 ? 'Finalizar' : 'Continuar'}
              </button>
            </div>
          </div>

          <aside style={{ ...styles.card, ...styles.summaryCard }}>
            <div style={styles.cardBody}>
              <h3 style={styles.sectionTitle}>Maturidade inicial</h3>
              <p style={styles.sectionText}>
                Score calculado com base nas 11 respostas do pré-diagnóstico.
              </p>

              <div style={{ ...styles.scoreCircle, '--score': `${score}%` }}>
                <div style={styles.scoreInner}>{score}%</div>
              </div>

              <div style={styles.statGrid}>
                <div style={styles.stat}>
                  <span style={styles.statValue}>{yesCount}</span>
                  <span style={styles.statLabel}>SIM</span>
                </div>
                <div style={styles.stat}>
                  <span style={styles.statValue}>{noCount}</span>
                  <span style={styles.statLabel}>NÃO</span>
                </div>
                <div style={styles.stat}>
                  <span style={styles.statValue}>{answeredCount}</span>
                  <span style={styles.statLabel}>Respondidas</span>
                </div>
                <div style={styles.stat}>
                  <span style={styles.statValue}>{generatedActions.length}</span>
                  <span style={styles.statLabel}>Ações</span>
                </div>
              </div>

              <div style={styles.divider} />

              <p style={{ ...styles.sectionText, marginBottom: 10, fontSize: 12 }}>Áreas selecionadas</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selectedAreas.slice(0, 6).map((area) => (
                  <span key={area} style={styles.chip}>{area}</span>
                ))}
                {selectedAreas.length > 6 ? <span style={styles.chip}>+{selectedAreas.length - 6}</span> : null}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default App;
