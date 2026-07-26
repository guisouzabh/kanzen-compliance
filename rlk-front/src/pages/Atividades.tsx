import { useEffect, useMemo, useState } from 'react';
import { Calendar, Card, Empty, Spin, Tag, Typography } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';
import './Home.css';

const { Paragraph, Text, Title } = Typography;

type AtividadeStatus = 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';

interface AtividadeAgenda {
  id: number;
  titulo: string;
  status: AtividadeStatus;
  prazo: string | null;
  responsavel_nome: string | null;
  acao_projeto_id: number | null;
  acao_titulo: string;
}

function formatSelectedDate(value: Dayjs) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).format(
    new Date(value.year(), value.month(), value.date())
  );
}

function Atividades() {
  const { empresaSelecionada } = useEmpresaContext();
  const [atividades, setAtividades] = useState<AtividadeAgenda[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => dayjs());

  useEffect(() => {
    if (!empresaSelecionada) {
      setAtividades([]);
      return;
    }

    let ativo = true;
    setCarregando(true);
    api
      .get('/matriz-acoes/atividades/resumo', { params: { empresa_id: empresaSelecionada } })
      .then((resp) => {
        if (!ativo) return;
        const comPrazo = ((resp.data || []) as AtividadeAgenda[]).filter((atividade) => atividade.prazo);
        setAtividades(comPrazo);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [empresaSelecionada]);

  const atividadesPorData = useMemo(() => {
    return atividades.reduce<Map<string, AtividadeAgenda[]>>((map, atividade) => {
      const chave = dayjs(atividade.prazo).format('YYYY-MM-DD');
      const atual = map.get(chave) ?? [];
      map.set(chave, [...atual, atividade]);
      return map;
    }, new Map());
  }, [atividades]);

  const atividadesDoDia = atividadesPorData.get(selectedDate.format('YYYY-MM-DD')) ?? [];

  return (
    <div className="home-page">
      <div className="home-header">
        <div className="home-header-copy">
          <Text className="bo-page-subtitle">Agenda operacional</Text>
          <Title level={3} className="bo-page-title">
            Atividades
          </Title>
          <Paragraph type="secondary" style={{ margin: '4px 0 0' }}>
            Calendário de atividades com prazo, vinculadas às ações dos projetos.
          </Paragraph>
        </div>
      </div>

      <Card
        className="home-card"
        title="Calendário de atividades"
        extra={<Tag icon={<ClockCircleOutlined />}>{atividades.length} com prazo</Tag>}
      >
        {carregando ? (
          <Spin />
        ) : (
          <div className="home-activity-grid">
            <Calendar
              fullscreen={false}
              value={selectedDate}
              onSelect={setSelectedDate}
              cellRender={(current, info) => {
                if (info.type !== 'date') return info.originNode;
                const doDia = atividadesPorData.get(current.format('YYYY-MM-DD')) ?? [];
                return doDia.length > 0 ? <span className="home-calendar-dot">{doDia.length}</span> : null;
              }}
            />

            <div className="home-activity-agenda">
              <div>
                <Text type="secondary">Agenda selecionada</Text>
                <Title level={4} style={{ margin: '4px 0 0' }}>
                  {formatSelectedDate(selectedDate)}
                </Title>
              </div>

              {atividadesDoDia.length === 0 ? (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nenhuma atividade nesta data." />
              ) : (
                <div className="home-activity-list">
                  {atividadesDoDia.map((atividade) => (
                    <div className="home-activity-item" key={atividade.id}>
                      <div className="home-activity-time">
                        <ClockCircleOutlined />
                        <Tag color={atividade.status === 'CONCLUIDA' ? 'green' : 'orange'}>{atividade.status}</Tag>
                      </div>
                      <div>
                        <Title level={5} style={{ margin: '0 0 4px' }}>
                          {atividade.titulo}
                        </Title>
                        <Text type="secondary" style={{ display: 'block' }}>
                          Ação: {atividade.acao_titulo}
                        </Text>
                        <div className="home-item-meta">
                          <Text type="secondary">
                            Responsável: {atividade.responsavel_nome || 'Sem responsável'}
                          </Text>
                        </div>
                        <Link
                          to={atividade.acao_projeto_id ? `/projetos-acoes/${atividade.acao_projeto_id}` : '/matriz-acoes'}
                        >
                          Abrir ação
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default Atividades;
