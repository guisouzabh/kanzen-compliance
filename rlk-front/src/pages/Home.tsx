import { useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Button, Card, Checkbox, Pagination, Space, Tag, Typography } from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CommentOutlined,
  ExclamationCircleOutlined,
  FileSearchOutlined,
  RightOutlined,
  SafetyCertificateOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { activities, homeReferenceDate } from '../mocks/homeActivities';
import type { PlanKey } from '../mocks/homeActivities';
import './Home.css';

const { Paragraph, Text, Title } = Typography;

type PendingKind = 'ACAO' | 'SOLICITACAO';
type PendingRisk = 'ATRASADA' | 'VENCE_HOJE' | 'PROXIMA';

interface PendingItem {
  id: string;
  kind: PendingKind;
  title: string;
  owner: string;
  dueDate: string;
  risk: PendingRisk;
  area: string;
  href: string;
  planKey: PlanKey;
}

interface RecentComment {
  id: string;
  author: string;
  target: string;
  type: PendingKind;
  text: string;
  when: string;
  href: string;
}

const maturity = {
  score: 62,
  level: 'Maturidade inicial assistida',
  completed: 7,
  gaps: 4,
  areas: 6,
  actions: 9,
  recommendations: [
    'Nomear responsáveis por governança e rito mensal de acompanhamento.',
    'Completar inventário inicial nas áreas RH, Comercial e Financeiro.',
    'Formalizar processo de atendimento aos direitos dos titulares.'
  ]
};

const pendingItems: PendingItem[] = [
  {
    id: 'MAT-1042',
    kind: 'ACAO',
    title: 'Publicar política de retenção e descarte de dados',
    owner: 'Jurídico',
    dueDate: '2026-05-21',
    risk: 'ATRASADA',
    area: 'Governança',
    href: '/matriz-acoes',
    planKey: 'adequacao'
  },
  {
    id: 'TIT-2026-018',
    kind: 'SOLICITACAO',
    title: 'Responder solicitação de acesso do titular',
    owner: 'DPO',
    dueDate: '2026-05-26',
    risk: 'VENCE_HOJE',
    area: 'Titulares',
    href: '/solicitacoes-titular',
    planKey: 'adequacao'
  },
  {
    id: 'MAT-1037',
    kind: 'ACAO',
    title: 'Revisar cláusulas LGPD dos fornecedores críticos',
    owner: 'Compras',
    dueDate: '2026-05-27',
    risk: 'PROXIMA',
    area: 'Contratos',
    href: '/matriz-acoes',
    planKey: 'adequacao'
  },
  {
    id: 'MAT-1028',
    kind: 'ACAO',
    title: 'Concluir evidências do treinamento obrigatório',
    owner: 'RH',
    dueDate: '2026-05-28',
    risk: 'PROXIMA',
    area: 'Capacitação',
    href: '/capacitacao',
    planKey: 'adequacao'
  },
  {
    id: 'INC-2026-006',
    kind: 'SOLICITACAO',
    title: 'Classificar risco preliminar de incidente reportado',
    owner: 'Segurança',
    dueDate: '2026-05-22',
    risk: 'ATRASADA',
    area: 'Incidentes',
    href: '/prototipos/incidente-seguranca',
    planKey: 'adequacao'
  },
  {
    id: 'MAT-1019',
    kind: 'ACAO',
    title: 'Atualizar mapa de sistemas com dados sensíveis',
    owner: 'TI',
    dueDate: '2026-05-29',
    risk: 'PROXIMA',
    area: 'Inventário',
    href: '/inventario-dados',
    planKey: 'governanca-2026'
  },
  {
    id: 'TIT-2026-014',
    kind: 'SOLICITACAO',
    title: 'Validar identidade antes de enviar cópia dos dados',
    owner: 'Atendimento',
    dueDate: '2026-05-24',
    risk: 'ATRASADA',
    area: 'Titulares',
    href: '/solicitacoes-titular',
    planKey: 'adequacao'
  },
  {
    id: 'MAT-1008',
    kind: 'ACAO',
    title: 'Definir base legal para campanhas de marketing',
    owner: 'Marketing',
    dueDate: '2026-05-30',
    risk: 'PROXIMA',
    area: 'Base legal',
    href: '/base-legais',
    planKey: 'governanca-2026'
  },
  {
    id: 'MAT-1003',
    kind: 'ACAO',
    title: 'Registrar operador externo no processo de folha',
    owner: 'RH',
    dueDate: '2026-05-31',
    risk: 'PROXIMA',
    area: 'Processos',
    href: '/processos',
    planKey: 'governanca-2026'
  },
  {
    id: 'DPO-2026-021',
    kind: 'SOLICITACAO',
    title: 'Responder dúvida sobre compartilhamento com parceiro',
    owner: 'DPO',
    dueDate: '2026-05-27',
    risk: 'PROXIMA',
    area: 'Fale com DPO',
    href: '/prototipos/central-privacidade',
    planKey: 'governanca-2026'
  },
  {
    id: 'MAT-0998',
    kind: 'ACAO',
    title: 'Revisar matriz de risco do processo comercial',
    owner: 'Comercial',
    dueDate: '2026-06-01',
    risk: 'PROXIMA',
    area: 'Riscos',
    href: '/riscos',
    planKey: 'governanca-2026'
  },
  {
    id: 'MAT-0992',
    kind: 'ACAO',
    title: 'Homologar fornecedor de armazenamento em nuvem',
    owner: 'TI',
    dueDate: '2026-06-02',
    risk: 'PROXIMA',
    area: 'Terceiros',
    href: '/matriz-acoes',
    planKey: 'governanca-2027'
  }
];

const recentComments: RecentComment[] = [
  {
    id: 'COM-01',
    author: 'Marina',
    target: 'Publicar política de retenção e descarte',
    type: 'ACAO',
    text: 'Incluí a minuta revisada. Falta só confirmar se o prazo de descarte financeiro está alinhado com o contador.',
    when: 'Hoje, 09:42',
    href: '/matriz-acoes'
  },
  {
    id: 'COM-02',
    author: 'Rafael',
    target: 'Solicitação TIT-2026-018',
    type: 'SOLICITACAO',
    text: 'O titular enviou documento adicional e pediu retorno até o fim do dia.',
    when: 'Hoje, 08:17',
    href: '/solicitacoes-titular'
  },
  {
    id: 'COM-03',
    author: 'Bianca',
    target: 'Revisar cláusulas LGPD dos fornecedores críticos',
    type: 'ACAO',
    text: 'Fornecedores de folha e CRM já foram priorizados; contratos menores ficam para a próxima rodada.',
    when: 'Ontem, 17:55',
    href: '/matriz-acoes'
  },
  {
    id: 'COM-04',
    author: 'Daniel',
    target: 'Incidente reportado pelo atendimento',
    type: 'SOLICITACAO',
    text: 'Classifiquei evidência como risco médio. Preciso da validação do DPO antes de encerrar a triagem.',
    when: 'Ontem, 15:20',
    href: '/prototipos/incidente-seguranca'
  }
];

const riskConfig: Record<PendingRisk, { color: string; label: string; icon: ReactNode }> = {
  ATRASADA: { color: 'red', label: 'Atrasada', icon: <ExclamationCircleOutlined /> },
  VENCE_HOJE: { color: 'gold', label: 'Vence hoje', icon: <ClockCircleOutlined /> },
  PROXIMA: { color: 'blue', label: 'Perto de vencer', icon: <ClockCircleOutlined /> }
};
const currentUserActivityScope = 'DPO';
const planFilterOptions: Array<{ label: string; value: PlanKey }> = [
  { label: 'Plano de Adequação', value: 'adequacao' },
  { label: 'Plano Governança 2026', value: 'governanca-2026' },
  { label: 'Plano de Governança 2027', value: 'governanca-2027' }
];

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(year, month - 1, day)
  );
}

function formatShortWeekday(value: dayjs.Dayjs) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(new Date(value.year(), value.month(), value.date()));
}

function formatShortDate(value: dayjs.Dayjs) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(
    new Date(value.year(), value.month(), value.date())
  );
}

function getNextBusinessDays(startDate: dayjs.Dayjs, quantity: number) {
  const days: dayjs.Dayjs[] = [];
  let cursor = startDate;

  while (days.length < quantity) {
    const dayOfWeek = cursor.day();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (!isWeekend) {
      days.push(cursor);
    }

    cursor = cursor.add(1, 'day');
  }

  return days;
}

function Home() {
  const [pendingPage, setPendingPage] = useState(1);
  const [selectedPlanKeys, setSelectedPlanKeys] = useState<PlanKey[]>(planFilterOptions.map((option) => option.value));
  const pendingPageSize = 4;
  const selectedPlanSet = useMemo(() => new Set(selectedPlanKeys), [selectedPlanKeys]);
  const filteredPendingItems = useMemo(
    () => pendingItems.filter((item) => selectedPlanSet.has(item.planKey)),
    [selectedPlanSet]
  );

  const visiblePendingItems = useMemo(() => {
    const start = (pendingPage - 1) * pendingPageSize;
    return filteredPendingItems.slice(start, start + pendingPageSize);
  }, [filteredPendingItems, pendingPage, pendingPageSize]);

  const overdueCount = filteredPendingItems.filter((item) => item.risk === 'ATRASADA').length;
  const nearDueCount = filteredPendingItems.length - overdueCount;
  const myActivities = useMemo(() => {
    return activities.filter((activity) =>
      selectedPlanSet.has(activity.planKey) &&
      (activity.owner === currentUserActivityScope || activity.participants.includes(currentUserActivityScope))
    );
  }, [selectedPlanSet]);
  const nextBusinessDays = useMemo(() => {
    const startDate = dayjs(homeReferenceDate);

    return getNextBusinessDays(startDate, 5).map((date) => {
      const dateKey = date.format('YYYY-MM-DD');
      const dayActivities = myActivities
        .filter((activity) => activity.date === dateKey)
        .sort((left, right) => left.time.localeCompare(right.time));

      return { date, dateKey, activities: dayActivities };
    });
  }, [myActivities]);
  const nextBusinessDaysActivityCount = nextBusinessDays.reduce((total, day) => total + day.activities.length, 0);

  return (
    <div className="home-page">
      <div className="home-header">
        <div className="home-header-copy">
          <Text className="bo-page-subtitle">Protótipo de página inicial</Text>
          <Title level={3} className="bo-page-title">
            Home operacional
          </Title>
          <Paragraph type="secondary" style={{ margin: '4px 0 0' }}>
            Visão inicial para maturidade, pendências críticas da empresa e interações recentes onde você participa.
          </Paragraph>
        </div>
        <Space wrap>
          <Button icon={<FileSearchOutlined />}>
            <Link to="/dashboard">Ver dashboard executivo</Link>
          </Button>
          <Button type="primary" icon={<SafetyCertificateOutlined />}>
            <Link to="/prototipo/onboarding">Abrir onboarding</Link>
          </Button>
        </Space>
      </div>

      <div className="home-plan-filter">
        <Text strong>Planos de ação</Text>
        <Checkbox.Group
          value={selectedPlanKeys}
          options={planFilterOptions}
          onChange={(values) => {
            setSelectedPlanKeys(values as PlanKey[]);
            setPendingPage(1);
          }}
        />
      </div>

      <div className="home-grid">
        <Card className="home-card" title="Painel de maturidade inicial">
          <div className="home-maturity-shell">
            <div className="home-score-circle" style={{ '--score': `${maturity.score}%` } as CSSProperties}>
              <div className="home-score-inner">{maturity.score}%</div>
            </div>
            <div>
              <Tag color="processing" icon={<CheckCircleOutlined />}>
                {maturity.level}
              </Tag>
              <Title level={4} style={{ margin: '10px 0 6px' }}>
                Base LGPD pronta para priorização
              </Title>
              <Paragraph type="secondary" style={{ margin: 0 }}>
                Recorte inspirado no onboarding: respostas positivas viram avanço de maturidade; lacunas viram ações
                iniciais para governança, inventário e atendimento ao titular.
              </Paragraph>
            </div>
          </div>

          <div className="home-stat-grid">
            <div className="home-stat">
              <span className="home-stat-value">{maturity.completed}</span>
              <span className="home-stat-label">práticas atendidas</span>
            </div>
            <div className="home-stat">
              <span className="home-stat-value">{maturity.gaps}</span>
              <span className="home-stat-label">lacunas abertas</span>
            </div>
            <div className="home-stat">
              <span className="home-stat-value">{maturity.areas}</span>
              <span className="home-stat-label">áreas no escopo</span>
            </div>
            <div className="home-stat">
              <span className="home-stat-value">{maturity.actions}</span>
              <span className="home-stat-label">ações iniciais</span>
            </div>
          </div>

          <div className="home-recommendations">
            {maturity.recommendations.map((recommendation, index) => (
              <div className="home-recommendation" key={recommendation}>
                <span className="home-recommendation-index">{String(index + 1).padStart(2, '0')}</span>
                <Text>{recommendation}</Text>
              </div>
            ))}
          </div>

          <div className="home-pending-panel">
            <div className="home-inline-section-header">
              <div>
                <Text className="bo-page-subtitle">Pendências da empresa</Text>
                <Title level={5} style={{ margin: '2px 0 0' }}>
                  Ações atrasadas ou perto de vencer
                </Title>
              </div>
              <Space size={4} wrap>
                <Tag color="red">{overdueCount} atrasadas</Tag>
                <Tag color="blue">{nearDueCount} próximas</Tag>
              </Space>
            </div>

            <div className="home-pending-list home-pending-list-compact">
              {visiblePendingItems.map((item) => {
                const risk = riskConfig[item.risk];
                return (
                  <div className="home-pending-item" key={item.id}>
                    <div>
                      <Space size={6} wrap>
                        <Tag color={item.kind === 'ACAO' ? 'purple' : 'cyan'}>
                          {item.kind === 'ACAO' ? 'Ação' : 'Solicitação'}
                        </Tag>
                        <Text type="secondary">{item.id}</Text>
                        <Tag color={risk.color} icon={risk.icon}>
                          {risk.label}
                        </Tag>
                      </Space>
                      <div style={{ marginTop: 4 }}>
                        <Text strong>{item.title}</Text>
                      </div>
                      <div className="home-item-meta">
                        <Tag>{item.area}</Tag>
                        <Text type="secondary">Responsável: {item.owner}</Text>
                        <Text type="secondary">Prazo: {formatDate(item.dueDate)}</Text>
                      </div>
                    </div>
                    <Button size="small" icon={<RightOutlined />}>
                      <Link to={item.href}>Abrir</Link>
                    </Button>
                  </div>
                );
              })}
            </div>

            <Pagination
              size="small"
              current={pendingPage}
              pageSize={pendingPageSize}
              total={filteredPendingItems.length}
              showSizeChanger={false}
              align="end"
              style={{ marginTop: 8 }}
              onChange={setPendingPage}
            />
          </div>
        </Card>

        <Card
          className="home-card home-activity-panel"
          title="Meus itens de atividades"
          extra={
            <Space size={6} wrap>
              <Tag icon={<ClockCircleOutlined />}>{nextBusinessDaysActivityCount} nos próximos 5 dias úteis</Tag>
              <Button size="small" icon={<CalendarOutlined />}>
                <Link to="/atividades">Ver calendário</Link>
              </Button>
            </Space>
          }
        >
          <div className="home-upcoming-days">
            {nextBusinessDays.map((day) => (
              <div className="home-upcoming-day" key={day.dateKey}>
                <div className="home-upcoming-day-header">
                  <span>{formatShortWeekday(day.date)}</span>
                  <strong>{formatShortDate(day.date)}</strong>
                </div>

                <div className="home-upcoming-events">
                  {day.activities.length === 0 ? (
                    <Text type="secondary">Sem itens meus.</Text>
                  ) : (
                    day.activities.map((activity) => (
                      <div className="home-upcoming-event" key={activity.id}>
                        <Space size={6} wrap>
                          <Text strong>{activity.time}</Text>
                          <Tag color={activity.parentKind === 'ACAO' ? 'purple' : 'geekblue'}>
                            {activity.parentKind === 'ACAO' ? 'Ação' : 'Plano'}
                          </Tag>
                        </Space>
                        <Text className="home-upcoming-title">{activity.title}</Text>
                        <Text type="secondary">
                          {activity.durationMinutes} min · {activity.owner}
                        </Text>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="home-comments-grid">
        <Card
          className="home-card"
          title="Últimos comentários em que participo"
          extra={<Tag icon={<CommentOutlined />}>{recentComments.length} recentes</Tag>}
        >
          <div className="home-comment-list">
            {recentComments.map((comment) => (
              <div className="home-comment" key={comment.id}>
                <div className="home-comment-avatar">{comment.author.slice(0, 2).toUpperCase()}</div>
                <div>
                  <Space size={6} wrap>
                    <Text strong>{comment.author}</Text>
                    <Tag color={comment.type === 'ACAO' ? 'purple' : 'cyan'}>
                      {comment.type === 'ACAO' ? 'Ação' : 'Solicitação'}
                    </Tag>
                    <Text type="secondary">{comment.when}</Text>
                  </Space>
                  <Text type="secondary" style={{ display: 'block', marginTop: 3 }}>
                    {comment.target}
                  </Text>
                  <Paragraph className="home-comment-text" style={{ margin: '6px 0 8px' }}>
                    {comment.text}
                  </Paragraph>
                  <Link to={comment.href}>Abrir contexto</Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="home-card" title="Leitura arquitetural do protótipo">
          <Space direction="vertical" size="middle">
            <Paragraph type="secondary" style={{ margin: 0 }}>
              Esta home separa três responsabilidades: indicador de maturidade, fila operacional paginada e atividade
              colaborativa. Em produção, cada bloco pode evoluir para um endpoint próprio sem travar a experiência.
            </Paragraph>
            <div className="home-stat-grid">
              <div className="home-stat">
                <span className="home-stat-value">4</span>
                <span className="home-stat-label">itens por página</span>
              </div>
              <div className="home-stat">
                <span className="home-stat-value">3</span>
                <span className="home-stat-label">tipos de prioridade</span>
              </div>
              <div className="home-stat">
                <span className="home-stat-value">2</span>
                <span className="home-stat-label">fontes de comentário</span>
              </div>
              <div className="home-stat">
                <span className="home-stat-value">0</span>
                <span className="home-stat-label">dependências novas</span>
              </div>
            </div>
          </Space>
        </Card>
      </div>
    </div>
  );
}

export default Home;
