import { useEffect, useMemo, useState } from 'react';
import { Button, Card, DatePicker, Form, Input, Select, Skeleton, Space, Flex, message } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';
import {
  statusOptions,
  impactoOptions,
  getApiErrorMessage,
  type DocumentoEmpresa,
  type DocumentoEmpresaStatus,
  type DocumentoRegulatorio,
  type Area,
  type Usuario
} from './DocumentosEmpresa';

type DocumentoEmpresaFormValues = {
  empresa_id: number;
  documento_regulatorio_id: number;
  impacto?: number | null;
  status?: DocumentoEmpresaStatus;
  data_emissao?: Dayjs | null;
  data_validade?: Dayjs | null;
  responsavel_area_id?: number | null;
  usuario_responsavel_id?: number | null;
  responsavel_tecnico?: string | null;
  observacoes?: string | null;
};

function formatSubmitDate(value?: Dayjs | null) {
  return value ? value.format('YYYY-MM-DD') : null;
}

function DocumentoEmpresaDetalhe() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const estaEditando = id !== undefined && id !== 'novo';
  const documentoId = estaEditando ? Number(id) : null;

  const { empresas, empresaSelecionada } = useEmpresaContext();
  const [documentosRegulatorios, setDocumentosRegulatorios] = useState<DocumentoRegulatorio[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [form] = Form.useForm<DocumentoEmpresaFormValues>();
  const empresaSelecionadaNoFormulario = Form.useWatch('empresa_id', form);
  const documentoRegIdNoFormulario = Form.useWatch('documento_regulatorio_id', form);

  const areasFiltradas = useMemo(() => {
    if (!empresaSelecionadaNoFormulario) return areas;
    return areas.filter((area) => area.empresa_id === empresaSelecionadaNoFormulario);
  }, [areas, empresaSelecionadaNoFormulario]);

  useEffect(() => {
    async function carregar() {
      try {
        setCarregando(true);
        const requisicoes = [
          api.get('/documentos-regulatorios'),
          api.get('/areas'),
          api.get('/usuarios')
        ];
        if (estaEditando && documentoId) {
          requisicoes.push(api.get(`/documentos-empresa/${documentoId}`));
        }
        const [docsRegResp, areasResp, usuariosResp, documentoResp] = await Promise.all(requisicoes);
        setDocumentosRegulatorios(docsRegResp.data || []);
        setAreas(areasResp.data || []);
        setUsuarios(usuariosResp.data || []);

        if (documentoResp) {
          const doc: DocumentoEmpresa = documentoResp.data;
          form.setFieldsValue({
            empresa_id: doc.empresa_id,
            documento_regulatorio_id: doc.documento_regulatorio_id,
            impacto: doc.impacto ?? null,
            status: doc.status,
            data_emissao: doc.data_emissao ? dayjs(doc.data_emissao) : null,
            data_validade: doc.data_validade ? dayjs(doc.data_validade) : null,
            responsavel_area_id: doc.responsavel_area_id ?? null,
            usuario_responsavel_id: doc.usuario_responsavel_id ?? null,
            responsavel_tecnico: doc.responsavel_tecnico ?? null,
            observacoes: doc.observacoes ?? null
          });
        } else if (empresaSelecionada) {
          form.setFieldValue('empresa_id', empresaSelecionada);
        }
      } catch (err: unknown) {
        message.error(getApiErrorMessage(err, 'Erro ao carregar documento'));
      } finally {
        setCarregando(false);
      }
    }
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentoId]);

  useEffect(() => {
    if (!documentoRegIdNoFormulario || estaEditando) return;
    const doc = documentosRegulatorios.find((item) => item.id === documentoRegIdNoFormulario);
    if (doc && doc.impacto !== undefined && doc.impacto !== null) {
      form.setFieldValue('impacto', doc.impacto);
    }
  }, [documentoRegIdNoFormulario, documentosRegulatorios, estaEditando, form]);

  async function handleSubmit(values: DocumentoEmpresaFormValues) {
    setSalvando(true);
    try {
      const payload = {
        ...values,
        impacto: values.impacto ?? null,
        status: values.status ?? 'PENDENTE',
        data_emissao: formatSubmitDate(values.data_emissao),
        data_validade: formatSubmitDate(values.data_validade),
        responsavel_area_id: values.responsavel_area_id ?? null,
        usuario_responsavel_id: values.usuario_responsavel_id ?? null,
        responsavel_tecnico: values.responsavel_tecnico || null,
        observacoes: values.observacoes || null
      };

      if (estaEditando && documentoId) {
        await api.put(`/documentos-empresa/${documentoId}`, payload);
        message.success('Documento atualizado');
      } else {
        await api.post('/documentos-empresa', payload);
        message.success('Documento criado');
      }
      navigate('/documentos-empresa');
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao salvar documento'));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Flex align="center" justify="flex-end">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/documentos-empresa')}>
          Voltar
        </Button>
      </Flex>

      <Card title={estaEditando ? `Documento #${documentoId}` : 'Cadastrar documento'}>
        {carregando ? (
          <Skeleton active />
        ) : (
          <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ status: 'PENDENTE' }}>
            <Form.Item label="Empresa" name="empresa_id" rules={[{ required: true, message: 'Selecione a empresa' }]}>
              <Select
                placeholder="Selecione a empresa"
                options={empresas.map((empresa) => ({ value: empresa.id, label: empresa.nome }))}
              />
            </Form.Item>

            <Form.Item
              label="Documento regulatório"
              name="documento_regulatorio_id"
              rules={[{ required: true, message: 'Selecione o documento' }]}
            >
              <Select
                placeholder="Selecione o documento"
                showSearch
                optionFilterProp="label"
                options={documentosRegulatorios.map((doc) => ({
                  value: doc.id,
                  label: doc.sigla ? `${doc.nome} (${doc.sigla})` : doc.nome
                }))}
              />
            </Form.Item>

            <Space size="large" style={{ width: '100%' }} wrap>
              <Form.Item label="Impacto" name="impacto" style={{ minWidth: 200, flex: 1 }}>
                <Select placeholder="Selecione o impacto" options={impactoOptions} allowClear />
              </Form.Item>
            </Space>

            <Space size="large" style={{ width: '100%' }} wrap>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: 'Selecione o status' }]}
                style={{ minWidth: 200, flex: 1 }}
              >
                <Select options={statusOptions} />
              </Form.Item>

              <Form.Item label="Responsável (área)" name="responsavel_area_id" style={{ minWidth: 240, flex: 1 }}>
                <Select
                  placeholder="Selecione a área"
                  allowClear
                  options={areasFiltradas.map((area) => ({ value: area.id, label: area.nome }))}
                />
              </Form.Item>
            </Space>

            <Space size="large" style={{ width: '100%' }} wrap>
              <Form.Item label="Data de emissão" name="data_emissao" style={{ minWidth: 220, flex: 1 }}>
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item label="Data de validade" name="data_validade" style={{ minWidth: 220, flex: 1 }}>
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
              </Form.Item>
            </Space>

            <Form.Item label="Responsável (usuário)" name="usuario_responsavel_id">
              <Select
                placeholder="Selecione o usuário"
                allowClear
                options={usuarios.map((usuario) => ({ value: usuario.id, label: usuario.nome }))}
              />
            </Form.Item>

            <Form.Item label="Responsável técnico" name="responsavel_tecnico">
              <Input placeholder="Nome do responsável técnico" maxLength={255} />
            </Form.Item>

            <Form.Item label="Observações" name="observacoes">
              <Input.TextArea rows={3} placeholder="Detalhes adicionais" />
            </Form.Item>

            <Space>
              <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/documentos-empresa')}>
                Cancelar
              </Button>
              <Button type="primary" icon={<SaveOutlined />} htmlType="submit" loading={salvando}>
                {estaEditando ? 'Salvar alterações' : 'Salvar documento'}
              </Button>
            </Space>
          </Form>
        )}
      </Card>
    </Space>
  );
}

export default DocumentoEmpresaDetalhe;
