import { Col, Descriptions, Row, Slider, Space, Tag, Typography } from 'antd';
import ClassificacaoTag from '../../components/ClassificacaoTag';
import StatusTag from '../../components/StatusTag';
import type { Risco, StatusRisco } from '../../types';

const { Text, Title } = Typography;

const CATEGORIAS = ['Privacidade', 'Base Legal', 'Retenção', 'Conformidade', 'Segurança', 'Transparência', 'Transferência Internacional'];

const STATUS_OPTIONS: { value: StatusRisco; label: string }[] = [
  { value: 'ABERTO', label: 'Aberto' },
  { value: 'EM_TRATAMENTO', label: 'Em tratamento' },
  { value: 'ACEITO', label: 'Aceito' },
  { value: 'ENCERRADO', label: 'Encerrado' },
];

interface Props {
  risco: Risco;
  onStatusChange: (status: StatusRisco) => void;
}

function ScoreBar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div style={{ background: '#f0f0f0', borderRadius: 4, height: 8, width: '100%' }}>
      <div
        style={{
          background: color,
          borderRadius: 4,
          height: 8,
          width: `${(value / max) * 100}%`,
          transition: 'width 0.3s',
        }}
      />
    </div>
  );
}

const scoreColor: Record<string, string> = {
  BAIXO: '#52c41a',
  MEDIO: '#faad14',
  ALTO: '#fa8c16',
  CRITICO: '#f5222d',
};

export default function SecaoGeral({ risco, onStatusChange }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Row gutter={24}>
        <Col span={16}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #e8eaed',
              borderRadius: 8,
              padding: 20,
            }}
          >
            <Title level={5} style={{ marginBottom: 16 }}>Informações gerais</Title>
            <Descriptions column={2} size="small" labelStyle={{ color: '#5a6470', fontWeight: 600 }}>
              <Descriptions.Item label="Código">{risco.codigo}</Descriptions.Item>
              <Descriptions.Item label="Categoria">{risco.categoria}</Descriptions.Item>
              <Descriptions.Item label="Responsável">{risco.responsavel}</Descriptions.Item>
              <Descriptions.Item label="Identificado em">{risco.dataIdentificacao}</Descriptions.Item>
              {risco.dataEncerramento && (
                <Descriptions.Item label="Encerrado em">{risco.dataEncerramento}</Descriptions.Item>
              )}
              <Descriptions.Item label="Status" span={2}>
                <Space wrap>
                  {STATUS_OPTIONS.map((opt) => (
                    <Tag
                      key={opt.value}
                      color={opt.value === risco.status ? 'blue' : 'default'}
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      onClick={() => onStatusChange(opt.value)}
                    >
                      {opt.value === risco.status ? '✓ ' : ''}{opt.label}
                    </Tag>
                  ))}
                </Space>
              </Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: 16 }}>
              <Text style={{ color: '#5a6470', fontSize: 12, fontWeight: 600 }}>DESCRIÇÃO</Text>
              <p style={{ color: '#1a2332', marginTop: 4 }}>{risco.descricao}</p>
            </div>
          </div>
        </Col>

        <Col span={8}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #e8eaed',
              borderRadius: 8,
              padding: 20,
            }}
          >
            <Title level={5} style={{ marginBottom: 16 }}>Avaliação vigente</Title>

            <div style={{ marginBottom: 16, textAlign: 'center' }}>
              <div
                style={{
                  alignItems: 'center',
                  background: scoreColor[risco.classificacao] + '18',
                  border: `2px solid ${scoreColor[risco.classificacao]}`,
                  borderRadius: 12,
                  display: 'inline-flex',
                  flexDirection: 'column',
                  padding: '12px 24px',
                }}
              >
                <Text style={{ color: scoreColor[risco.classificacao], fontSize: 32, fontWeight: 700, lineHeight: 1 }}>
                  {risco.score}
                </Text>
                <Text style={{ color: scoreColor[risco.classificacao], fontSize: 11, fontWeight: 600, letterSpacing: 1 }}>
                  SCORE
                </Text>
              </div>
              <div style={{ marginTop: 8 }}>
                <ClassificacaoTag classificacao={risco.classificacao} />
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ color: '#5a6470', fontSize: 12 }}>Probabilidade</Text>
                <Text strong>{risco.probabilidade}/5</Text>
              </div>
              <ScoreBar value={risco.probabilidade} max={5} color={scoreColor[risco.classificacao]} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ color: '#5a6470', fontSize: 12 }}>Impacto</Text>
                <Text strong>{risco.impacto}/5</Text>
              </div>
              <ScoreBar value={risco.impacto} max={5} color={scoreColor[risco.classificacao]} />
            </div>

            <div style={{ borderTop: '1px solid #f0f1f3', paddingTop: 12 }}>
              <Text style={{ color: '#9aa3ad', fontSize: 11 }}>
                Avaliado por <strong>{risco.avaliadoPorVigente}</strong> em {risco.dataAvaliacaoVigente}
              </Text>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
}
