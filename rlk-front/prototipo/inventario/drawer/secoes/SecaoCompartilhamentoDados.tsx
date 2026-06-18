import { useMemo } from 'react';
import { Alert, Card, Checkbox, Col, Empty, Row, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DatabaseOutlined, ShareAltOutlined, TeamOutlined } from '@ant-design/icons';
import { MetricCard } from '../../components/MetricCard';
import { colors } from '../../theme/tokens';
import type {
  CategoriaDado,
  CompartilhamentoPorDado,
  DadoTratado,
  TerceiroSistema,
} from '../../types';

const { Paragraph, Text, Title } = Typography;

interface SecaoCompartilhamentoDadosProps {
  catalogo: CategoriaDado[];
  compartilhamento: CompartilhamentoPorDado;
  dados: DadoTratado[];
  onCompartilhamentoChange: (compartilhamento: CompartilhamentoPorDado) => void;
  somenteLeitura: boolean;
  terceiros: TerceiroSistema[];
}

export function SecaoCompartilhamentoDados({
  catalogo,
  compartilhamento,
  dados,
  onCompartilhamentoChange,
  somenteLeitura,
  terceiros,
}: SecaoCompartilhamentoDadosProps) {
  const categoriasById = useMemo(
    () => Object.fromEntries(catalogo.map((categoria) => [categoria.id, categoria.nome])),
    [catalogo],
  );

  const metrics = useMemo(() => {
    const dadosCompartilhados = dados.filter((dado) => (compartilhamento[dado.id] ?? []).length > 0).length;
    const terceirosAtivos = new Set(
      Object.values(compartilhamento).flatMap((terceirosSelecionados) => terceirosSelecionados),
    ).size;
    const relacoes = Object.values(compartilhamento).reduce(
      (acc, terceirosSelecionados) => acc + terceirosSelecionados.length,
      0,
    );

    return {
      dadosCompartilhados,
      relacoes,
      terceirosAtivos,
    };
  }, [compartilhamento, dados]);

  const updateSelection = (dadoId: string, terceiroId: string, checked: boolean) => {
    const atuais = compartilhamento[dadoId] ?? [];
    const proximos = checked ? [...atuais, terceiroId] : atuais.filter((id) => id !== terceiroId);

    onCompartilhamentoChange(
      proximos.length > 0
        ? { ...compartilhamento, [dadoId]: proximos }
        : Object.fromEntries(Object.entries(compartilhamento).filter(([id]) => id !== dadoId)),
    );
  };

  const columns: ColumnsType<DadoTratado> = [
    {
      title: 'Dado do inventario',
      dataIndex: 'dadoEspecifico',
      fixed: 'left',
      width: 320,
      render: (_, record) => {
        const categoria = record.categoriaId ? categoriasById[record.categoriaId] : null;

        return (
          <Space direction="vertical" size={6}>
            <Text strong style={{ color: colors.textPrimary }}>
              {record.dadoEspecifico || 'Dado sem descricao'}
            </Text>
            <Space size={[6, 6]} wrap>
              <Tag>{categoria ?? 'Categoria pendente'}</Tag>
              {record.sensivel ? <Tag color="red">Sensivel</Tag> : null}
              {record.menor ? <Tag color="gold">Menor</Tag> : null}
            </Space>
          </Space>
        );
      },
    },
    ...terceiros.map(
      (terceiro) =>
        ({
          align: 'center',
          key: terceiro.id,
          title: terceiro.nome,
          width: 170,
          render: (_: unknown, record: DadoTratado) => (
            <Checkbox
              checked={(compartilhamento[record.id] ?? []).includes(terceiro.id)}
              disabled={somenteLeitura}
              onChange={(event) => updateSelection(record.id, terceiro.id, event.target.checked)}
            />
          ),
        }) satisfies ColumnsType<DadoTratado>[number],
    ),
  ];

  return (
    <div>
      <Title level={4} style={{ color: colors.textPrimary, fontWeight: 600, marginTop: 0 }}>
        Compartilhamento de Dados
      </Title>
      <Paragraph style={{ color: colors.textSecondary, marginTop: 0 }}>
        Marque quais dados do inventario sao compartilhados com terceiros cadastrados no sistema.
      </Paragraph>

      {somenteLeitura ? (
        <Alert
          banner
          message="Versao publicada em modo somente leitura. Crie uma revisao para alterar compartilhamentos."
          showIcon
          style={{ marginBottom: 16 }}
          type="info"
        />
      ) : null}

      <Row gutter={12} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <MetricCard icon={<DatabaseOutlined />} label="Dados compartilhados" value={metrics.dadosCompartilhados} />
        </Col>
        <Col span={8}>
          <MetricCard icon={<TeamOutlined />} label="Terceiros acionados" value={metrics.terceirosAtivos} />
        </Col>
        <Col span={8}>
          <MetricCard icon={<ShareAltOutlined />} label="Relacoes marcadas" value={metrics.relacoes} />
        </Col>
      </Row>

      {dados.length === 0 ? (
        <Card
          style={{
            background: colors.surface,
            border: `1px dashed ${colors.border}`,
            borderRadius: 8,
            marginBottom: 16,
            textAlign: 'center',
          }}
        >
          <Empty
            image={<DatabaseOutlined style={{ color: colors.textMuted, fontSize: 40 }} />}
            description={
              <Text style={{ color: colors.textPrimary, fontWeight: 600 }}>
                Cadastre dados tratados antes de mapear o compartilhamento.
              </Text>
            }
          />
        </Card>
      ) : terceiros.length === 0 ? (
        <Card
          style={{
            background: colors.surface,
            border: `1px dashed ${colors.border}`,
            borderRadius: 8,
            marginBottom: 16,
            textAlign: 'center',
          }}
        >
          <Empty
            image={<TeamOutlined style={{ color: colors.textMuted, fontSize: 40 }} />}
            description={
              <Text style={{ color: colors.textPrimary, fontWeight: 600 }}>
                Nenhum terceiro disponivel no cadastro auxiliar.
              </Text>
            }
          />
        </Card>
      ) : (
        <Card bodyStyle={{ padding: 0 }} style={{ borderColor: colors.border, borderRadius: 8, marginBottom: 16 }}>
          <Table
            columns={columns}
            dataSource={dados}
            pagination={false}
            rowKey="id"
            scroll={{ x: 320 + terceiros.length * 170 }}
            size="middle"
          />
        </Card>
      )}

      <Card
        style={{
          background: colors.surfaceMuted,
          border: `1px solid ${colors.borderSoft}`,
          borderRadius: 8,
        }}
      >
        <Paragraph style={{ color: colors.textSecondary, margin: 0 }}>
          Os terceiros desta matriz seguem o cadastro de Gestao de Terceiros do sistema. A ausencia de marcacao indica
          que o dado permanece sem compartilhamento externo mapeado no prototipo.
        </Paragraph>
      </Card>
    </div>
  );
}
