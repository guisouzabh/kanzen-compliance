import { Card, Col, Descriptions, Row, Typography } from 'antd';
import dayjs from 'dayjs';
import { StatusIndicator } from '../../components/StatusIndicator';
import { colors, labelStyle, monoFont } from '../../theme/tokens';
import type { Processo } from '../../types';

const { Paragraph, Text, Title } = Typography;

interface SecaoInformacoesGeraisProps {
  processo: Processo;
  somenteLeitura: boolean;
}

export function SecaoInformacoesGerais({ processo, somenteLeitura }: SecaoInformacoesGeraisProps) {
  return (
    <div>
      <Title level={4} style={{ color: colors.textPrimary, fontWeight: 600, marginTop: 0 }}>
        Informações Gerais
      </Title>
      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card bordered style={{ borderColor: colors.border, borderRadius: 8 }}>
            <Descriptions column={2} size="middle">
              <Descriptions.Item label="ID">
                <Text style={{ fontFamily: monoFont }}>{processo.id}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Área">{processo.area}</Descriptions.Item>
              <Descriptions.Item label="Responsável">{processo.responsavel}</Descriptions.Item>
              <Descriptions.Item label="E-mail">{processo.email}</Descriptions.Item>
              <Descriptions.Item label="Volume">{processo.volume}</Descriptions.Item>
              <Descriptions.Item label="Atualização">
                {dayjs(processo.ultimaAtualizacao).format('DD/MM/YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Status" span={2}>
                <StatusIndicator processo={processo} />
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered style={{ borderColor: colors.border, borderRadius: 8, height: '100%' }}>
            <Text style={labelStyle}>{somenteLeitura ? 'Versão publicada' : 'Em revisão'}</Text>
            <Paragraph style={{ color: colors.textSecondary, margin: '10px 0 0' }}>
              {somenteLeitura
                ? 'Esta é a versão oficial vigente. Os dados ficam somente leitura até uma nova revisão ser criada.'
                : 'O drawer simula que o usuário está editando uma revisão do processo antes da publicação.'}
            </Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card bordered style={{ borderColor: colors.border, borderRadius: 8 }}>
            <Text style={labelStyle}>Finalidade</Text>
            <Paragraph style={{ color: colors.textPrimary, margin: '10px 0 0' }}>{processo.finalidade}</Paragraph>
          </Card>
        </Col>
        <Col span={12}>
          <Card bordered style={{ borderColor: colors.border, borderRadius: 8 }}>
            <Text style={labelStyle}>Titulares</Text>
            <Paragraph style={{ color: colors.textPrimary, margin: '10px 0 0' }}>{processo.titulares}</Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
