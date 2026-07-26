import { useEffect, useMemo, useState } from 'react';
import { Card, Collapse, Empty, Progress, Spin, Tag, Typography } from 'antd';
import type { CollapseProps } from 'antd';
import {
  AuditOutlined,
  CaretRightOutlined,
  DatabaseOutlined,
  ReadOutlined,
  SolutionOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/pt-br';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';
import './Home.css';

dayjs.locale('pt-br');

const { Text, Title } = Typography;

interface PlanoAcao {
  id: number;
  nome: string;
  status?: 'RASCUNHO' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO';
}

interface MatrizAcaoRow {
  id: number;
  projeto_id: number | null;
  acao: string;
  status: 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';
  prazo: string | null;
  data_conclusao: string | null;
}

interface AtividadeRow {
  id: number;
  acao_projeto_id: number | null;
  titulo: string;
  status: 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';
  prazo: string | null;
  data_conclusao: string | null;
}

interface AgendaItem {
  key: string;
  data: Dayjs;
  titulo: string;
  tipo: 'Ação' | 'Atividade';
}

interface Indicators {
  concluidasTotal: number;
  concluidasUltimos10Dias: number;
  atrasadas: number;
  pertoDeVencer: number;
}

const planoStatusLabel: Record<string, { label: string; color: string }> = {
  RASCUNHO: { label: 'Rascunho', color: 'default' },
  EM_ANDAMENTO: { label: 'Em andamento', color: 'blue' },
  CONCLUIDO: { label: 'Concluído', color: 'green' },
  CANCELADO: { label: 'Cancelado', color: 'red' }
};

const maturidadePorModulo = [
  { modulo: 'Governança', percentual: 82 },
  { modulo: 'Inventário de Dados', percentual: 65 },
  { modulo: 'Requisitos Legais', percentual: 74 },
  { modulo: 'Gestão de Terceiros', percentual: 58 },
  { modulo: 'Segurança da Informação', percentual: 70 }
];

const ODIN_MENSAGEM_PADRAO =
  'Sua jornada de adequação já começou. Acompanhe ao lado seu índice geral de maturidade, que será atualizado ' +
  'automaticamente conforme as ações e atividades forem concluídas. Logo abaixo, o Plano de Ação de Adequação LGPD ' +
  'reúne todas as iniciativas geradas durante o onboarding, permitindo acompanhar responsáveis, prazos, pendências e ' +
  'o progresso de cada ação até a conclusão do projeto.';

const atalhos = [
  { label: 'Inventário de Dados', icon: <DatabaseOutlined />, path: '/inventario-dados/prototipo' },
  { label: 'Requisitos Legais', icon: <AuditOutlined />, path: '/requisitos' },
  { label: 'Gestão de Terceiros', icon: <SolutionOutlined />, path: '/gestao-terceiros' },
  { label: 'Capacitação', icon: <ReadOutlined />, path: '/capacitacao' }
];

function computeIndicators(itens: { status: string; prazo: string | null; data_conclusao: string | null }[], hoje: Dayjs): Indicators {
  const em10Dias = hoje.add(10, 'day');
  const dezDiasAtras = hoje.subtract(10, 'day');

  let concluidasTotal = 0;
  let concluidasUltimos10Dias = 0;
  let atrasadas = 0;
  let pertoDeVencer = 0;

  for (const item of itens) {
    if (item.status === 'CONCLUIDA') {
      concluidasTotal += 1;
      if (item.data_conclusao && dayjs(item.data_conclusao).isAfter(dezDiasAtras)) {
        concluidasUltimos10Dias += 1;
      }
      continue;
    }
    if (!item.prazo) continue;
    const prazo = dayjs(item.prazo);
    if (prazo.isBefore(hoje, 'day')) {
      atrasadas += 1;
    } else if (!prazo.isAfter(em10Dias, 'day')) {
      pertoDeVencer += 1;
    }
  }

  return { concluidasTotal, concluidasUltimos10Dias, atrasadas, pertoDeVencer };
}

function acaoDisplayStatus(acao: MatrizAcaoRow, hoje: Dayjs): { label: string; color: string } {
  if (acao.status === 'CONCLUIDA') return { label: 'Concluída', color: 'green' };
  if (acao.status === 'IMPEDIDA') return { label: 'Impedida', color: 'default' };
  if (acao.prazo && dayjs(acao.prazo).isBefore(hoje, 'day')) return { label: 'Atrasada', color: 'red' };
  if (acao.status === 'EM_ANDAMENTO') return { label: 'Em andamento', color: 'blue' };
  return { label: 'Planejada', color: 'gold' };
}

function ResumoChips({
  indicators,
  temItens,
  semItensLabel
}: {
  indicators: Indicators;
  temItens: boolean;
  semItensLabel: string;
}) {
  if (!temItens) {
    return <Text className="home-resumo-vazio">{semItensLabel}</Text>;
  }

  return (
    <>
      <Tag className="home-chip home-chip-success">{indicators.concluidasTotal} concl.</Tag>
      {indicators.atrasadas > 0 && (
        <Tag className="home-chip home-chip-error">{indicators.atrasadas} atrasada</Tag>
      )}
      {indicators.pertoDeVencer > 0 && (
        <Tag className="home-chip home-chip-warning">{indicators.pertoDeVencer} a vencer</Tag>
      )}
    </>
  );
}

function Home() {
  const { empresaSelecionada } = useEmpresaContext();
  const [planos, setPlanos] = useState<PlanoAcao[]>([]);
  const [acoesPorPlano, setAcoesPorPlano] = useState<Record<number, MatrizAcaoRow[]>>({});
  const [atividadesPorPlano, setAtividadesPorPlano] = useState<Record<number, AtividadeRow[]>>({});
  const [carregando, setCarregando] = useState(false);
  const [planosAbertos, setPlanosAbertos] = useState<string[]>([]);

  useEffect(() => {
    if (!empresaSelecionada) {
      setPlanos([]);
      setAcoesPorPlano({});
      setAtividadesPorPlano({});
      return;
    }

    let ativo = true;
    setCarregando(true);

    Promise.all([
      api.get('/projetos', { params: { tipo: 'ACOES', empresa_id: empresaSelecionada } }),
      api.get('/matriz-acoes', { params: { empresa_id: empresaSelecionada } }),
      api.get('/matriz-acoes/atividades/resumo', { params: { empresa_id: empresaSelecionada } })
    ])
      .then(([planosResp, acoesResp, atividadesResp]) => {
        if (!ativo) return;
        setPlanos(planosResp.data || []);

        const acoesAgrupadas: Record<number, MatrizAcaoRow[]> = {};
        for (const acao of (acoesResp.data || []) as MatrizAcaoRow[]) {
          if (acao.projeto_id == null) continue;
          if (!acoesAgrupadas[acao.projeto_id]) acoesAgrupadas[acao.projeto_id] = [];
          acoesAgrupadas[acao.projeto_id].push(acao);
        }
        setAcoesPorPlano(acoesAgrupadas);

        const atividadesAgrupadas: Record<number, AtividadeRow[]> = {};
        for (const atividade of (atividadesResp.data || []) as AtividadeRow[]) {
          if (atividade.acao_projeto_id == null) continue;
          if (!atividadesAgrupadas[atividade.acao_projeto_id]) atividadesAgrupadas[atividade.acao_projeto_id] = [];
          atividadesAgrupadas[atividade.acao_projeto_id].push(atividade);
        }
        setAtividadesPorPlano(atividadesAgrupadas);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [empresaSelecionada]);

  const hoje = useMemo(() => dayjs(), []);

  const indicadoresGerais = useMemo(() => {
    const todasAcoes = Object.values(acoesPorPlano).flat();
    return computeIndicators(todasAcoes, hoje);
  }, [acoesPorPlano, hoje]);

  const agendaItens = useMemo(() => {
    const limite = hoje.add(7, 'day').endOf('day');
    const itens: AgendaItem[] = [];

    for (const acao of Object.values(acoesPorPlano).flat()) {
      if (acao.status === 'CONCLUIDA' || !acao.prazo) continue;
      const prazo = dayjs(acao.prazo);
      if (prazo.isBefore(hoje, 'day') || prazo.isAfter(limite)) continue;
      itens.push({ key: `acao-${acao.id}`, data: prazo, titulo: acao.acao, tipo: 'Ação' });
    }

    for (const atividade of Object.values(atividadesPorPlano).flat()) {
      if (atividade.status === 'CONCLUIDA' || !atividade.prazo) continue;
      const prazo = dayjs(atividade.prazo);
      if (prazo.isBefore(hoje, 'day') || prazo.isAfter(limite)) continue;
      itens.push({ key: `atividade-${atividade.id}`, data: prazo, titulo: atividade.titulo, tipo: 'Atividade' });
    }

    return itens.sort((a, b) => a.data.valueOf() - b.data.valueOf());
  }, [acoesPorPlano, atividadesPorPlano, hoje]);

  const maturidadeGeral = useMemo(
    () =>
      Math.round(
        maturidadePorModulo.reduce((soma, item) => soma + item.percentual, 0) / maturidadePorModulo.length
      ),
    []
  );

  const maturidadeGeralLabel =
    maturidadeGeral >= 70 ? 'maduro' : maturidadeGeral >= 40 ? 'em evolução' : 'inicial';

  const collapseItems: CollapseProps['items'] = planos.map((plano) => {
    const acoes = acoesPorPlano[plano.id] ?? [];
    const atividades = atividadesPorPlano[plano.id] ?? [];
    const indicadoresAcoes = computeIndicators(acoes, hoje);
    const indicadoresAtividades = computeIndicators(atividades, hoje);
    const statusInfo = plano.status ? planoStatusLabel[plano.status] : undefined;
    const pct = acoes.length ? Math.round((indicadoresAcoes.concluidasTotal / acoes.length) * 100) : 0;
    const concluido = plano.status === 'CONCLUIDO';

    return {
      key: String(plano.id),
      className: 'home-plano-card',
      label: (
        <div className="home-plano-header">
          <div className="home-plano-titulo-linha">
            <span className="home-plano-nome">{plano.nome}</span>
            <span className="home-plano-pct">· {pct}%</span>
            {statusInfo && <Tag color={statusInfo.color}>{statusInfo.label}</Tag>}
          </div>
          <Progress
            percent={pct}
            showInfo={false}
            size={['100%', 6]}
            strokeColor={concluido ? { '0%': '#27ae60', '100%': '#389e0d' } : { '0%': '#0a3b8f', '100%': '#1d5fd1' }}
            trailColor="#eef2f9"
            className="home-plano-progress"
          />
          <div className="home-plano-resumo">
            <div className="home-plano-resumo-grupo">
              <Text className="home-resumo-label">Ações</Text>
              <ResumoChips indicators={indicadoresAcoes} temItens={acoes.length > 0} semItensLabel="Sem ações" />
            </div>
            <div className="home-plano-resumo-sep" />
            <div className="home-plano-resumo-grupo">
              <Text className="home-resumo-label">Atividades</Text>
              <ResumoChips
                indicators={indicadoresAtividades}
                temItens={atividades.length > 0}
                semItensLabel="Sem atividades"
              />
            </div>
          </div>
        </div>
      ),
      children: (
        <div className="home-plano-acoes-lista">
          {acoes.length === 0 ? (
            <Text type="secondary">Nenhuma ação cadastrada neste plano.</Text>
          ) : (
            acoes.map((acao) => {
              const status = acaoDisplayStatus(acao, hoje);
              return (
                <div key={acao.id} className="home-plano-acao-item">
                  <Text>{acao.acao}</Text>
                  <Tag color={status.color}>{status.label}</Tag>
                </div>
              );
            })
          )}
        </div>
      )
    };
  });

  return (
    <div className="home-page">
      <div className="home-kpi-strip">
        <div className="home-kpi-item">
          <span className="home-kpi-valor">{indicadoresGerais.concluidasTotal}</span>
          <span className="home-kpi-label">concluídas</span>
        </div>
        <div className="home-kpi-divisor" />
        <div className="home-kpi-item">
          <span className={`home-kpi-valor${indicadoresGerais.atrasadas > 0 ? ' home-kpi-valor-alerta' : ''}`}>
            {indicadoresGerais.atrasadas}
          </span>
          <span className="home-kpi-label">atrasadas</span>
        </div>
        <div className="home-kpi-divisor" />
        <div className="home-kpi-item">
          <span className="home-kpi-valor">{indicadoresGerais.pertoDeVencer}</span>
          <span className="home-kpi-label">perto de vencer</span>
        </div>
        <div className="home-kpi-divisor" />
        <div className="home-kpi-item">
          <span className="home-kpi-valor">{indicadoresGerais.concluidasUltimos10Dias}</span>
          <span className="home-kpi-label">concl. últ. 10 dias</span>
        </div>
      </div>

      <div className="home-corpo">
        <div className="home-coluna-principal">
          <div className="home-maturidade-grid">
            <Card className="home-card home-maturidade-geral">
              <Text strong className="home-maturidade-titulo">
                Maturidade geral
              </Text>
              <Progress
                type="circle"
                percent={maturidadeGeral}
                size={112}
                strokeColor="#0a3b8f"
                trailColor="#eef2f9"
                format={() => (
                  <div className="home-maturidade-valor">
                    <div className="home-maturidade-numero">{maturidadeGeral}%</div>
                    <div className="home-maturidade-legenda">{maturidadeGeralLabel}</div>
                  </div>
                )}
              />
            </Card>
            <Card className="home-card home-odin-diagnostico">
              <div className="home-odin-header">
                <ThunderboltOutlined className="home-odin-icon" />
                <span className="home-odin-titulo">Odin</span>
              </div>
              <Text className="home-odin-texto">{ODIN_MENSAGEM_PADRAO}</Text>
            </Card>
          </div>

          <Title level={5} className="home-planos-titulo">
            Planos de ação
          </Title>

          {carregando ? (
            <Spin />
          ) : planos.length === 0 ? (
            <Card className="home-card">
              <Empty description="Nenhum plano de ações cadastrado" />
            </Card>
          ) : (
            <Collapse
              ghost
              activeKey={planosAbertos}
              onChange={(keys) => setPlanosAbertos(keys as string[])}
              expandIcon={({ isActive }) => (
                <CaretRightOutlined rotate={isActive ? 90 : 0} className="home-plano-chevron" />
              )}
              className="home-planos-collapse"
              items={collapseItems}
            />
          )}
        </div>

        <aside className="home-sidebar">
          <Card className="home-card" title="Agenda — próximos 7 dias" size="small">
            {agendaItens.length === 0 ? (
              <Text type="secondary" className="home-agenda-vazio">
                Nada previsto para os próximos 7 dias.
              </Text>
            ) : (
              <div className="home-agenda-lista">
                {agendaItens.map((item) => (
                  <div key={item.key} className="home-agenda-item">
                    <span className="home-agenda-dia">{item.data.format('ddd DD/MM')}</span>
                    <span className="home-agenda-texto">
                      {item.titulo}
                      <span className="home-agenda-tipo">{item.tipo}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="home-card" title="Atalhos" size="small">
            <div className="home-atalhos-lista">
              {atalhos.map((item) => (
                <Link key={item.path} to={item.path} className="home-atalho">
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default Home;
