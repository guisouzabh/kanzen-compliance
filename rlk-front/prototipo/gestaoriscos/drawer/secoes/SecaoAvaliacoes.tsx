import { Button, Form, InputNumber, Modal, Select, Slider, Timeline, Typography } from 'antd';
import { useState } from 'react';
import ClassificacaoTag from '../../components/ClassificacaoTag';
import type { ClassificacaoRisco, Risco, RiscoAvaliacao } from '../../types';

const { Text, Title } = Typography;

function calcClassificacao(prob: number, impacto: number): ClassificacaoRisco {
  const score = prob * impacto;
  if (score <= 4) return 'BAIXO';
  if (score <= 9) return 'MEDIO';
  if (score <= 14) return 'ALTO';
  return 'CRITICO';
}

interface Props {
  risco: Risco;
  avaliacoes: RiscoAvaliacao[];
  onNovaAvaliacao: (av: Omit<RiscoAvaliacao, 'id' | 'riscoId' | 'createdAt'>) => void;
}

export default function SecaoAvaliacoes({ risco, avaliacoes, onNovaAvaliacao }: Props) {
  const [modalAberto, setModalAberto] = useState(false);
  const [form] = Form.useForm();
  const [probPreview, setProbPreview] = useState(risco.probabilidade);
  const [impactoPreview, setImpactoPreview] = useState(risco.impacto);

  const scorePreview = probPreview * impactoPreview;
  const classificacaoPreview = calcClassificacao(probPreview, impactoPreview);

  function handleSubmit() {
    form.validateFields().then((values) => {
      onNovaAvaliacao({
        probabilidade: values.probabilidade,
        impacto: values.impacto,
        classificacao: calcClassificacao(values.probabilidade, values.impacto),
        score: values.probabilidade * values.impacto,
        justificativa: values.justificativa,
        motivoReavaliacao: values.motivoReavaliacao,
        avaliadoPor: 'Usuário atual',
      });
      form.resetFields();
      setProbPreview(risco.probabilidade);
      setImpactoPreview(risco.impacto);
      setModalAberto(false);
    });
  }

  const sortedAvaliacoes = [...avaliacoes].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>Histórico de avaliações</Title>
        <Button type="primary" onClick={() => setModalAberto(true)}>
          Registrar nova avaliação
        </Button>
      </div>

      <Timeline
        items={sortedAvaliacoes.map((av, idx) => ({
          color: idx === 0 ? 'blue' : 'gray',
          children: (
            <div
              style={{
                background: idx === 0 ? '#f0f5ff' : '#fafafa',
                border: `1px solid ${idx === 0 ? '#adc6ff' : '#e8eaed'}`,
                borderRadius: 8,
                padding: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <ClassificacaoTag classificacao={av.classificacao} />
                  <Text style={{ fontSize: 12, color: '#5a6470' }}>
                    Score: <strong>{av.score}</strong> ({av.probabilidade}×{av.impacto})
                  </Text>
                  {idx === 0 && (
                    <Text style={{ background: '#0958d9', color: '#fff', borderRadius: 4, padding: '1px 6px', fontSize: 11 }}>
                      vigente
                    </Text>
                  )}
                </div>
                <Text style={{ color: '#9aa3ad', fontSize: 11 }}>{av.createdAt.slice(0, 10)}</Text>
              </div>
              {av.motivoReavaliacao && (
                <div style={{ background: '#fff7e0', borderRadius: 4, padding: '4px 8px', marginBottom: 8 }}>
                  <Text style={{ color: '#9a6500', fontSize: 12 }}>Motivo: {av.motivoReavaliacao}</Text>
                </div>
              )}
              <Text style={{ fontSize: 13 }}>{av.justificativa}</Text>
              <div style={{ marginTop: 6 }}>
                <Text style={{ color: '#9aa3ad', fontSize: 11 }}>Avaliado por {av.avaliadoPor}</Text>
              </div>
            </div>
          ),
        }))}
      />

      <Modal
        destroyOnClose
        onCancel={() => setModalAberto(false)}
        onOk={handleSubmit}
        okText="Registrar"
        cancelText="Cancelar"
        open={modalAberto}
        title="Nova avaliação"
        width={520}
      >
        <div style={{ background: '#f0f5ff', border: '1px solid #adc6ff', borderRadius: 8, marginBottom: 16, padding: 12, textAlign: 'center' }}>
          <Text style={{ fontSize: 11, color: '#5a6470', display: 'block', marginBottom: 4 }}>Classificação calculada</Text>
          <Text style={{ fontSize: 24, fontWeight: 700 }}>{scorePreview} — </Text>
          <ClassificacaoTag classificacao={classificacaoPreview} />
        </div>

        <Form form={form} layout="vertical" initialValues={{ probabilidade: risco.probabilidade, impacto: risco.impacto }}>
          <Form.Item label="Probabilidade (1–5)" name="probabilidade" rules={[{ required: true }]}>
            <Slider
              min={1} max={5} marks={{ 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' }}
              onChange={(v) => setProbPreview(v)}
            />
          </Form.Item>
          <Form.Item label="Impacto (1–5)" name="impacto" rules={[{ required: true }]}>
            <Slider
              min={1} max={5} marks={{ 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' }}
              onChange={(v) => setImpactoPreview(v)}
            />
          </Form.Item>
          <Form.Item label="Justificativa" name="justificativa" rules={[{ required: true, message: 'Informe a justificativa' }]}>
            <Select.Option value="">-</Select.Option>
            <textarea
              style={{ border: '1px solid #d9d9d9', borderRadius: 6, padding: 8, width: '100%', minHeight: 80, fontFamily: 'inherit', fontSize: 12, resize: 'vertical' }}
              onChange={(e) => form.setFieldValue('justificativa', e.target.value)}
            />
          </Form.Item>
          <Form.Item label="Motivo da reavaliação (opcional)" name="motivoReavaliacao">
            <textarea
              style={{ border: '1px solid #d9d9d9', borderRadius: 6, padding: 8, width: '100%', minHeight: 60, fontFamily: 'inherit', fontSize: 12, resize: 'vertical' }}
              onChange={(e) => form.setFieldValue('motivoReavaliacao', e.target.value)}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
