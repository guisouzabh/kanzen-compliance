import { useEffect, useMemo, useState } from 'react';
import { Card, Col, Empty, Row, Spin, Statistic, Tag, Typography } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FieldTimeOutlined,
  WarningOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';
import './Home.css';

const { Text, Title } = Typography;

interface PlanoAcao {
  id: number;
  nome: string;
  status?: 'RASCUNHO' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO';
}

interface ItemComPrazo {
  status: 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';
  prazo: string | null;
  data_conclusao: string | null;
}

interface MatrizAcaoRow extends ItemComPrazo {
  id: number;
  plano_id: number | null;
}

interface AtividadeRow extends ItemComPrazo {
  id: number;
  acao_plano_id: number | null;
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

function computeIndicators(itens: ItemComPrazo[], hoje: Dayjs): Indicators {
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

function IndicatorRow({ indicators }: { indicators: Indicators }) {
  const items = [
    { title: 'Concluídas', value: indicators.concluidasTotal, icon: <CheckCircleOutlined /> },
    { title: 'Concl. últ. 10 dias', value: indicators.concluidasUltimos10Dias, icon: <FieldTimeOutlined /> },
    {
      title: 'Atrasadas',
      value: indicators.atrasadas,
      icon: <WarningOutlined />,
      danger: indicators.atrasadas > 0
    },
    { title: 'Perto de vencer', value: indicators.pertoDeVencer, icon: <ClockCircleOutlined /> }
  ];

  return (
    <Row gutter={[8, 8]}>
      {items.map((item) => (
        <Col key={item.title} span={12}>
          <Statistic
            title={item.title}
            value={item.value}
            prefix={item.icon}
            valueStyle={{ fontSize: 20, color: item.danger ? '#ff4d4f' : undefined }}
          />
        </Col>
      ))}
    </Row>
  );
}

function Home() {
  const { empresaSelecionada } = useEmpresaContext();
  const [planos, setPlanos] = useState<PlanoAcao[]>([]);
  const [acoesPorPlano, setAcoesPorPlano] = useState<Record<number, MatrizAcaoRow[]>>({});
  const [atividadesPorPlano, setAtividadesPorPlano] = useState<Record<number, AtividadeRow[]>>({});
  const [carregando, setCarregando] = useState(false);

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
      api.get('/planos', { params: { tipo: 'ACOES', empresa_id: empresaSelecionada } }),
      api.get('/matriz-acoes', { params: { empresa_id: empresaSelecionada } }),
      api.get('/matriz-acoes/atividades/resumo', { params: { empresa_id: empresaSelecionada } })
    ])
      .then(([planosResp, acoesResp, atividadesResp]) => {
        if (!ativo) return;
        setPlanos(planosResp.data || []);

        const acoesAgrupadas: Record<number, MatrizAcaoRow[]> = {};
        for (const acao of (acoesResp.data || []) as MatrizAcaoRow[]) {
          if (acao.plano_id == null) continue;
          if (!acoesAgrupadas[acao.plano_id]) acoesAgrupadas[acao.plano_id] = [];
          acoesAgrupadas[acao.plano_id].push(acao);
        }
        setAcoesPorPlano(acoesAgrupadas);

        const atividadesAgrupadas: Record<number, AtividadeRow[]> = {};
        for (const atividade of (atividadesResp.data || []) as AtividadeRow[]) {
          if (atividade.acao_plano_id == null) continue;
          if (!atividadesAgrupadas[atividade.acao_plano_id]) atividadesAgrupadas[atividade.acao_plano_id] = [];
          atividadesAgrupadas[atividade.acao_plano_id].push(atividade);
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

  return (
    <div className="home-page">
      <div className="home-header">
        <div className="home-header-copy">
          <Title level={3} className="bo-page-title">
            Planos de Ação
          </Title>
          <Text type="secondary">Indicadores de execução por plano.</Text>
        </div>
      </div>

      {carregando ? (
        <Spin />
      ) : planos.length === 0 ? (
        <Card className="home-card">
          <Empty description="Nenhum plano de ações cadastrado" />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {planos.map((plano) => {
            const acoes = acoesPorPlano[plano.id] ?? [];
            const atividades = atividadesPorPlano[plano.id] ?? [];
            const indicadoresAcoes = computeIndicators(acoes, hoje);
            const indicadoresAtividades = computeIndicators(atividades, hoje);
            const statusInfo = plano.status ? planoStatusLabel[plano.status] : undefined;

            return (
              <Col key={plano.id} xs={24} sm={12} xl={8}>
                <Card
                  className="home-card"
                  size="small"
                  title={<Link to={`/planos-acoes/${plano.id}`}>{plano.nome}</Link>}
                  extra={statusInfo ? <Tag color={statusInfo.color}>{statusInfo.label}</Tag> : null}
                >
                  <Text type="secondary" className="home-indicator-label">
                    Ações
                  </Text>
                  {acoes.length === 0 ? (
                    <Empty description="Sem ações" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  ) : (
                    <IndicatorRow indicators={indicadoresAcoes} />
                  )}

                  <Text type="secondary" className="home-indicator-label">
                    Atividades
                  </Text>
                  {atividades.length === 0 ? (
                    <Empty description="Sem atividades" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  ) : (
                    <IndicatorRow indicators={indicadoresAtividades} />
                  )}
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </div>
  );
}

export default Home;
