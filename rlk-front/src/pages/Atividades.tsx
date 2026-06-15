import { useMemo, useState } from 'react';
import { Calendar, Card, Empty, Space, Tag, Typography } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { Link } from 'react-router-dom';
import { activities, homeReferenceDate } from '../mocks/homeActivities';
import './Home.css';

const { Paragraph, Text, Title } = Typography;

function formatSelectedDate(value: Dayjs) {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).format(
    new Date(value.year(), value.month(), value.date())
  );
}

function Atividades() {
  const [selectedActivityDate, setSelectedActivityDate] = useState(() => dayjs(homeReferenceDate));

  const activitiesByDate = useMemo(() => {
    return activities.reduce<Map<string, typeof activities>>((map, activity) => {
      const current = map.get(activity.date) ?? [];
      map.set(activity.date, [...current, activity]);
      return map;
    }, new Map());
  }, []);

  const selectedDateActivities = activitiesByDate.get(selectedActivityDate.format('YYYY-MM-DD')) ?? [];

  return (
    <div className="home-page">
      <div className="home-header">
        <div className="home-header-copy">
          <Text className="bo-page-subtitle">Agenda operacional</Text>
          <Title level={3} className="bo-page-title">
            Atividades
          </Title>
          <Paragraph type="secondary" style={{ margin: '4px 0 0' }}>
            Calendário completo de reuniões e compromissos vinculados a ações ou planos.
          </Paragraph>
        </div>
      </div>

      <Card
        className="home-card"
        title="Calendário de atividades"
        extra={<Tag icon={<ClockCircleOutlined />}>{activities.length} agendadas</Tag>}
      >
        <div className="home-activity-grid">
          <Calendar
            fullscreen={false}
            value={selectedActivityDate}
            onSelect={setSelectedActivityDate}
            cellRender={(current, info) => {
              if (info.type !== 'date') return info.originNode;
              const dayActivities = activitiesByDate.get(current.format('YYYY-MM-DD')) ?? [];

              return dayActivities.length > 0 ? <span className="home-calendar-dot">{dayActivities.length}</span> : null;
            }}
          />

          <div className="home-activity-agenda">
            <div>
              <Text type="secondary">Agenda selecionada</Text>
              <Title level={4} style={{ margin: '4px 0 0' }}>
                {formatSelectedDate(selectedActivityDate)}
              </Title>
            </div>

            {selectedDateActivities.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nenhuma atividade nesta data." />
            ) : (
              <div className="home-activity-list">
                {selectedDateActivities.map((activity) => (
                  <div className="home-activity-item" key={activity.id}>
                    <div className="home-activity-time">
                      <ClockCircleOutlined />
                      <strong>{activity.time}</strong>
                      <span>{activity.durationMinutes} min</span>
                    </div>
                    <div>
                      <Space size={6} wrap>
                        <Tag color={activity.parentKind === 'ACAO' ? 'purple' : 'geekblue'}>
                          {activity.parentKind === 'ACAO' ? 'Ação' : 'Plano'}
                        </Tag>
                        <Text type="secondary">{activity.parentId}</Text>
                      </Space>
                      <Title level={5} style={{ margin: '5px 0 4px' }}>
                        {activity.title}
                      </Title>
                      <Text type="secondary" style={{ display: 'block' }}>
                        {activity.parentTitle}
                      </Text>
                      <div className="home-item-meta">
                        <Text type="secondary">Responsável: {activity.owner}</Text>
                        <Text type="secondary">Participantes: {activity.participants.join(', ')}</Text>
                      </div>
                      <Link to={activity.href}>Abrir {activity.parentKind === 'ACAO' ? 'ação' : 'plano'}</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default Atividades;
