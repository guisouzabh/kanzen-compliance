import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  DatePicker,
  Drawer,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Skeleton,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  Upload,
  message
} from 'antd';
import {
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  UnorderedListOutlined,
  UploadOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { useEmpresaContext } from '../contexts/EmpresaContext';
import odinLogo from '../assets/odin-logo.png';

type DocumentoEmpresaStatus =
  | 'NAO_APLICAVEL'
  | 'PENDENTE'
  | 'EM_ELABORACAO'
  | 'VIGENTE'
  | 'VENCIDO';

interface DocumentoEmpresa {
  id: number;
  empresa_id: number;
  empresa_nome?: string;
  documento_regulatorio_id: number;
  documento_regulatorio_nome?: string;
  documento_regulatorio_sigla?: string | null;
  impacto?: number | null;
  arquivo_publicado_id?: number | null;
  versao_publicada?: string | null;
  arquivo_rascunho_id?: number | null;
  versao_rascunho?: string | null;
  total_versoes_publicadas?: number;
  total_versoes_rascunho?: number;
  status: DocumentoEmpresaStatus;
  data_emissao?: string | null;
  data_validade?: string | null;
  responsavel_area_id?: number | null;
  usuario_responsavel_id?: number | null;
  responsavel_tecnico?: string | null;
  observacoes?: string | null;
}

interface DocumentoRegulatorio {
  id: number;
  nome: string;
  sigla?: string | null;
  impacto?: number | null;
}

interface Area {
  id: number;
  nome: string;
  empresa_id: number;
}

interface Usuario {
  id: number;
  nome: string;
}

interface DocumentoArquivo {
  id: number;
  documento_empresa_id: number;
  tipo_arquivo: 'DOCUMENTO_PRINCIPAL' | 'LAUDO' | 'ANEXO' | 'COMPROVANTE' | 'OUTRO';
  status?: 'RASCUNHO' | 'APROVADO' | 'REJEITADO' | 'PUBLICADO' | 'ARQUIVADO';
  nome_arquivo: string;
  caminho_arquivo: string;
  hash_arquivo?: string | null;
  versao?: string | null;
  titulo_versao?: string | null;
  resumo_alteracoes?: string | null;
  data_upload?: string;
  url?: string;
}

interface OnlyofficeConfigResponse {
  documentServerUrl: string;
  config: Record<string, unknown>;
  token: string;
}

interface DocumentoEstruturaTitulo {
  nivel: number;
  ordem: number;
  texto: string;
  estilo: string;
}

interface DocumentoEstruturaResponse {
  arquivo_id: number;
  nome_arquivo: string;
  hash_arquivo?: string | null;
  totalTitulos: number;
  titulos: DocumentoEstruturaTitulo[];
}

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

type CriarRevisaoFormValues = {
  titulo_versao: string;
  resumo_alteracoes: string;
};

type OdinModoGeracao = 'TOTAL' | 'INFORMAR_ANTES';

type EmpresaContextComRamo = {
  id: number;
  nome: string;
  ramo_atuacao?: string | null;
};

declare global {
  interface Window {
    DocsAPI?: {
      DocEditor: new (placeholderId: string, config: Record<string, unknown>) => {
        destroyEditor?: () => void;
      };
    };
  }
}

const statusOptions = [
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'EM_ELABORACAO', label: 'Em elaboração' },
  { value: 'VIGENTE', label: 'Vigente' },
  { value: 'VENCIDO', label: 'Vencido' },
  { value: 'NAO_APLICAVEL', label: 'Não aplicável' }
];

const impactoOptions = [
  { value: 5, label: '5 - Crítico' },
  { value: 4, label: '4 - Alto' },
  { value: 3, label: '3 - Importante' },
  { value: 2, label: '2 - Operacional' },
  { value: 1, label: '1 - Governança' },
  { value: 0, label: '0 - Ausente' }
];

const statusColor: Record<DocumentoEmpresaStatus, string> = {
  PENDENTE: 'gold',
  EM_ELABORACAO: 'blue',
  VIGENTE: 'green',
  VENCIDO: 'red',
  NAO_APLICAVEL: 'default'
};

const ODIN_DOCUMENTOS_LGPD_BASE = [
  'Inventário de Dados Pessoais',
  'Mapa de Fluxo de Dados Pessoais',
  'Relatório de Impacto à Proteção de Dados (RIPD)',
  'Política de Privacidade',
  'Política de Segurança da Informação',
  'Política de Retenção e Descarte de Dados',
  'Registro das Operações de Tratamento (ROPA)',
  'Plano de Resposta a Incidentes com Dados Pessoais',
  'Termo de Uso e Consentimento',
  'Procedimento de Atendimento ao Titular de Dados'
] as const;

const ODIN_DOCUMENTOS_LGPD_POR_RAMO = [
  {
    palavrasChave: ['saude', 'hospital', 'clinica', 'laboratorio', 'medic'],
    documentos: [
      'Protocolo de Compartilhamento Seguro de Prontuários',
      'Termo de Consentimento para Dados Sensíveis de Saúde'
    ]
  },
  {
    palavrasChave: ['finance', 'banco', 'fintech', 'credito', 'seguro'],
    documentos: [
      'Política de Prevenção à Fraude e Uso Indevido de Dados',
      'Procedimento de Due Diligence de Operadores de Dados'
    ]
  },
  {
    palavrasChave: ['varejo', 'ecommerce', 'comercio', 'loja', 'marketplace'],
    documentos: [
      'Política de Cookies e Rastreamento',
      'Procedimento de Gestão de Preferências de Marketing'
    ]
  },
  {
    palavrasChave: ['tecnologia', 'software', 'saas', 'ti', 'sistema'],
    documentos: [
      'Política de Privacidade by Design e by Default',
      'Procedimento de Gestão de Acessos Privilegiados'
    ]
  }
] as const;

function formatDate(value?: string | null) {
  if (!value) return '-';
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('DD/MM/YYYY') : '-';
}

function formatSubmitDate(value?: Dayjs | null) {
  return value ? value.format('YYYY-MM-DD') : null;
}

function getArquivoUrl(caminho: string, url?: string) {
  if (url) return url;
  if (!caminho) return '#';
  if (caminho.startsWith('http://') || caminho.startsWith('https://')) return caminho;
  const baseUrl = api.defaults.baseURL || '';
  if (!baseUrl) return caminho;
  const origin = new URL(baseUrl, window.location.origin).origin;
  return `${origin}${caminho}`;
}

function isDocxFile(nomeArquivo: string) {
  return nomeArquivo.toLowerCase().endsWith('.docx');
}

function getApiErrorMessage(err: unknown, fallback: string) {
  const maybeAxios = err as {
    response?: {
      data?: {
        erro?: string;
      };
    };
  };
  return maybeAxios.response?.data?.erro || fallback;
}

function normalizarTextoDocumento(valor: string) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function DocumentosEmpresa() {
  const location = useLocation();
  const { empresas, empresaSelecionada, carregando: carregandoEmpresas } = useEmpresaContext();
  const [documentos, setDocumentos] = useState<DocumentoEmpresa[]>([]);
  const [documentosRegulatorios, setDocumentosRegulatorios] = useState<DocumentoRegulatorio[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalAberta, setModalAberta] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [modalArquivosAberta, setModalArquivosAberta] = useState(false);
  const [documentoArquivosAtual, setDocumentoArquivosAtual] = useState<DocumentoEmpresa | null>(null);
  const [versaoArquivoAtual, setVersaoArquivoAtual] = useState<DocumentoArquivo | null>(null);
  const [exibirVersoesAnteriores, setExibirVersoesAnteriores] = useState(false);
  const [arquivosDocumento, setArquivosDocumento] = useState<DocumentoArquivo[]>([]);
  const [carregandoArquivos, setCarregandoArquivos] = useState(false);
  const [uploadingArquivo, setUploadingArquivo] = useState(false);
  const [publicandoVersao, setPublicandoVersao] = useState(false);
  const [criandoRevisao, setCriandoRevisao] = useState(false);
  const [modalCriarRevisaoAberto, setModalCriarRevisaoAberto] = useState(false);
  const [fileListArquivo, setFileListArquivo] = useState<UploadFile[]>([]);
  const [estruturaArquivoExpandidaId, setEstruturaArquivoExpandidaId] = useState<number | null>(null);
  const [estruturasArquivos, setEstruturasArquivos] = useState<Record<number, DocumentoEstruturaResponse>>({});
  const [carregandoEstruturaArquivoId, setCarregandoEstruturaArquivoId] = useState<number | null>(null);

  const [modalEditorOnlyofficeAberto, setModalEditorOnlyofficeAberto] = useState(false);
  const [carregandoEditorOnlyoffice, setCarregandoEditorOnlyoffice] = useState(false);
  const [erroEditorOnlyoffice, setErroEditorOnlyoffice] = useState<string | null>(null);
  const [arquivoEmEdicao, setArquivoEmEdicao] = useState<DocumentoArquivo | null>(null);
  const [onlyofficePayload, setOnlyofficePayload] = useState<OnlyofficeConfigResponse | null>(null);
  const [editorOnlyofficeFullscreen, setEditorOnlyofficeFullscreen] = useState(false);
  const [bannerOdinFechado, setBannerOdinFechado] = useState(false);
  const [drawerOdinAberto, setDrawerOdinAberto] = useState(false);
  const [odinModoGeracao, setOdinModoGeracao] = useState<OdinModoGeracao>('TOTAL');
  const [odinExcluirExistentes, setOdinExcluirExistentes] = useState(true);
  const [odinDocumentosInformados, setOdinDocumentosInformados] = useState('');
  const [odinSugestoes, setOdinSugestoes] = useState<string[]>([]);
  const [odinSelecionados, setOdinSelecionados] = useState<string[]>([]);
  const editorRef = useRef<{ destroyEditor?: () => void } | null>(null);
  const editorHostId = 'onlyoffice-editor-host';
  const editorHeight =
    typeof window === 'undefined'
      ? '620px'
      : `calc(100vh - ${editorOnlyofficeFullscreen ? 92 : 190}px)`;
  const editorMinHeight = editorOnlyofficeFullscreen ? 'calc(100vh - 92px)' : 520;
  const editorHostKey = `${arquivoEmEdicao?.id ?? 'sem-arquivo'}-${editorOnlyofficeFullscreen ? 'full' : 'normal'}`;

  const [form] = Form.useForm<DocumentoEmpresaFormValues>();
  const [formCriarRevisao] = Form.useForm<CriarRevisaoFormValues>();
  const empresaSelecionadaNoFormulario = Form.useWatch('empresa_id', form);
  const documentoRegIdNoFormulario = Form.useWatch('documento_regulatorio_id', form);
  const estaEditando = useMemo(() => editandoId !== null, [editandoId]);

  const documentosVisiveis = useMemo(() => {
    if (!empresaSelecionada) return documentos;
    return documentos.filter((doc) => doc.empresa_id === empresaSelecionada);
  }, [documentos, empresaSelecionada]);

  const areasFiltradas = useMemo(() => {
    if (!empresaSelecionadaNoFormulario) return areas;
    return areas.filter((area) => area.empresa_id === empresaSelecionadaNoFormulario);
  }, [areas, empresaSelecionadaNoFormulario]);

  const versaoPublicadaAtual = useMemo(() => {
    return arquivosDocumento.find((arquivo) => arquivo.status === 'PUBLICADO') ?? null;
  }, [arquivosDocumento]);

  const versaoRascunhoAtual = useMemo(() => {
    return arquivosDocumento.find((arquivo) => arquivo.status === 'RASCUNHO') ?? null;
  }, [arquivosDocumento]);

  const versoesVisiveisDocumento = useMemo(() => {
    if (exibirVersoesAnteriores) return arquivosDocumento;

    return arquivosDocumento.filter(
      (arquivo) => arquivo.status === 'RASCUNHO' || arquivo.id === versaoPublicadaAtual?.id
    );
  }, [arquivosDocumento, exibirVersoesAnteriores, versaoPublicadaAtual]);

  const totalVersoesAnteriores = useMemo(() => {
    return arquivosDocumento.filter(
      (arquivo) => arquivo.status !== 'RASCUNHO' && arquivo.id !== versaoPublicadaAtual?.id
    ).length;
  }, [arquivosDocumento, versaoPublicadaAtual]);

  const empresaAtual = useMemo(() => {
    const empresasComRamo = empresas as EmpresaContextComRamo[];
    return empresasComRamo.find((item) => item.id === empresaSelecionada) ?? null;
  }, [empresas, empresaSelecionada]);

  const ramoAtuacaoEmpresa = useMemo(() => {
    const valor = empresaAtual?.ramo_atuacao;
    if (typeof valor !== 'string') return null;
    const ramo = valor.trim();
    return ramo.length ? ramo : null;
  }, [empresaAtual]);

  useEffect(() => {
    if (!documentoRegIdNoFormulario || estaEditando) return;
    const doc = documentosRegulatorios.find((item) => item.id === documentoRegIdNoFormulario);
    if (doc && doc.impacto !== undefined && doc.impacto !== null) {
      form.setFieldValue('impacto', doc.impacto);
    }
  }, [documentoRegIdNoFormulario, documentosRegulatorios, estaEditando, form]);

  async function carregarDados(showMessage = false) {
    try {
      setCarregando(true);
      const [documentosResp, docsRegResp, areasResp, usuariosResp] = await Promise.all([
        api.get('/documentos-empresa'),
        api.get('/documentos-regulatorios'),
        api.get('/areas'),
        api.get('/usuarios')
      ]);
      setDocumentos(documentosResp.data || []);
      setDocumentosRegulatorios(docsRegResp.data || []);
      setAreas(areasResp.data || []);
      setUsuarios(usuariosResp.data || []);
      if (showMessage) message.success('Documentos atualizados');
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao carregar documentos'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function iniciarEdicao(doc: DocumentoEmpresa) {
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
    setEditandoId(doc.id);
    setModalAberta(true);
  }

  function resetarFormulario() {
    setEditandoId(null);
    form.resetFields();
    setModalAberta(false);
  }

  async function abrirModalArquivos(doc: DocumentoEmpresa, arquivoPreferidoId?: number | null) {
    try {
      setModalArquivosAberta(true);
      setDocumentoArquivosAtual(doc);
      setVersaoArquivoAtual(null);
      setExibirVersoesAnteriores(false);
      setArquivosDocumento([]);
      setEstruturaArquivoExpandidaId(null);
      setEstruturasArquivos({});
      setCarregandoArquivos(true);
      const response = await api.get<DocumentoArquivo[]>(`/documentos-empresa/${doc.id}/arquivos`);
      const versoes = response.data || [];
      setArquivosDocumento(versoes);

      const versaoInicial =
        versoes.find((item) => item.id === arquivoPreferidoId) ||
        versoes.find((item) => item.id === doc.arquivo_rascunho_id) ||
        versoes.find((item) => item.id === doc.arquivo_publicado_id) ||
        versoes[0] ||
        null;

      setVersaoArquivoAtual(versaoInicial);
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao carregar versões do documento'));
    } finally {
      setCarregandoArquivos(false);
    }
  }

  async function recarregarArquivosDocumento(documentoId: number, silencioso = false) {
    try {
      if (!silencioso) setCarregandoArquivos(true);
      const response = await api.get<DocumentoArquivo[]>(`/documentos-empresa/${documentoId}/arquivos`);
      const versoes = response.data || [];
      setArquivosDocumento(versoes);
      setVersaoArquivoAtual((atual) => {
        if (!atual) return versoes.find((item) => item.status === 'RASCUNHO') || versoes[0] || null;
        return versoes.find((item) => item.id === atual.id) || versoes[0] || null;
      });
    } catch (err: unknown) {
      if (!silencioso) {
        message.error(getApiErrorMessage(err, 'Erro ao atualizar versões do documento'));
      }
    } finally {
      if (!silencioso) setCarregandoArquivos(false);
    }
  }

  function selecionarVersaoArquivo(arquivo: DocumentoArquivo) {
    setVersaoArquivoAtual(arquivo);
    setEstruturaArquivoExpandidaId(null);
    setEstruturasArquivos({});
  }

  async function publicarVersaoAtual(versao = versaoArquivoAtual) {
    if (!documentoArquivosAtual || !versao) return;

    try {
      setPublicandoVersao(true);
      const response = await api.post<DocumentoArquivo>(
        `/documentos-empresa/${documentoArquivosAtual.id}/arquivos/${versao.id}/publicar`
      );
      const publicada = response.data;
      await recarregarArquivosDocumento(documentoArquivosAtual.id, true);
      setVersaoArquivoAtual(publicada);
      await carregarDados();
      message.success(`Versão v${publicada.versao} publicada`);
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao publicar versão'));
    } finally {
      setPublicandoVersao(false);
    }
  }

  function abrirModalCriarRevisao() {
    formCriarRevisao.resetFields();
    setModalCriarRevisaoAberto(true);
  }

  async function criarRevisaoDocumento(values: CriarRevisaoFormValues) {
    if (!documentoArquivosAtual) return;

    try {
      setCriandoRevisao(true);
      const response = await api.post<DocumentoArquivo>(
        `/documentos-empresa/${documentoArquivosAtual.id}/arquivos/criar-revisao`,
        values
      );
      const novaRevisao = response.data;
      setArquivosDocumento((prev) => [novaRevisao, ...prev]);
      setVersaoArquivoAtual(novaRevisao);
      setModalCriarRevisaoAberto(false);
      formCriarRevisao.resetFields();
      await carregarDados();
      message.success(`Revisão v${novaRevisao.versao} criada como rascunho`);
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao criar revisão'));
    } finally {
      setCriandoRevisao(false);
    }
  }

  function fecharModalArquivos() {
    setModalArquivosAberta(false);
    setDocumentoArquivosAtual(null);
    setVersaoArquivoAtual(null);
    setExibirVersoesAnteriores(false);
    setModalCriarRevisaoAberto(false);
    setArquivosDocumento([]);
    setFileListArquivo([]);
    setEstruturaArquivoExpandidaId(null);
    setEstruturasArquivos({});
    setCarregandoEstruturaArquivoId(null);
  }

  const validarWord = (file: RcFile) => {
    const nome = file.name.toLowerCase();
    const tipoValido = nome.endsWith('.doc') || nome.endsWith('.docx');
    if (!tipoValido) {
      message.error('Envie apenas arquivo Word (.doc ou .docx).');
      return Upload.LIST_IGNORE;
    }
    const tamanhoOk = file.size / 1024 / 1024 <= 10;
    if (!tamanhoOk) {
      message.error('O arquivo deve ter no máximo 10MB.');
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const enviarWord: UploadProps['customRequest'] = async (options) => {
    if (!documentoArquivosAtual) return;
    const { file, onError, onSuccess } = options;
    const arquivo = file as RcFile;

    if (versaoRascunhoAtual) {
      message.error('Já existe uma versão em rascunho. Publique ou exclua o rascunho antes de enviar outra versão.');
      return;
    }

    if (validarWord(arquivo) === Upload.LIST_IGNORE) {
      return;
    }

    const formData = new FormData();
    formData.append('file', arquivo);

    try {
      setUploadingArquivo(true);
      const response = await api.post(
        `/documentos-empresa/${documentoArquivosAtual.id}/arquivos/upload-word`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      const novoArquivo: DocumentoArquivo = response.data;
      setArquivosDocumento((prev) => [novoArquivo, ...prev]);
      setVersaoArquivoAtual(novoArquivo);
      setFileListArquivo([
        {
          uid: arquivo.uid,
          name: arquivo.name,
          status: 'done',
          url: getArquivoUrl(novoArquivo.caminho_arquivo, novoArquivo.url)
        }
      ]);
      await carregarDados();
      message.success('Arquivo Word enviado');
      onSuccess?.(response.data, arquivo);
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao enviar arquivo Word'));
      onError?.(new Error(getApiErrorMessage(err, 'Erro ao enviar arquivo Word')));
    } finally {
      setUploadingArquivo(false);
    }
  };

  async function handleDeleteArquivo(arquivoId: number) {
    if (!documentoArquivosAtual) return;
    try {
      await api.delete(`/documentos-empresa/${documentoArquivosAtual.id}/arquivos/${arquivoId}`);
      setArquivosDocumento((prev) => prev.filter((item) => item.id !== arquivoId));
      setEstruturaArquivoExpandidaId((prev) => (prev === arquivoId ? null : prev));
      setEstruturasArquivos((prev) => {
        const next = { ...prev };
        delete next[arquivoId];
        return next;
      });
      message.success('Arquivo removido');
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao remover arquivo'));
    }
  }

  function destruirEditorOnlyoffice() {
    if (editorRef.current?.destroyEditor) {
      editorRef.current.destroyEditor();
    }
    editorRef.current = null;
    const host = document.getElementById(editorHostId);
    if (host) host.innerHTML = '';
  }

  async function carregarScriptOnlyoffice(documentServerUrl: string) {
    const scriptSrc = `${documentServerUrl.replace(/\/$/, '')}/web-apps/apps/api/documents/api.js`;
    const scriptId = `onlyoffice-docsapi-${btoa(scriptSrc).replace(/=/g, '')}`;

    if (window.DocsAPI) return;

    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existingScript) {
      await new Promise<void>((resolve, reject) => {
        if (window.DocsAPI) {
          resolve();
          return;
        }
        existingScript.addEventListener('load', () => resolve(), { once: true });
        existingScript.addEventListener('error', () => reject(new Error('Falha ao carregar script do OnlyOffice')), {
          once: true
        });
      });
      return;
    }

    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = scriptSrc;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Falha ao carregar script do OnlyOffice'));
      document.body.appendChild(script);
    });
  }

  async function abrirEditorOnlyoffice(arquivo: DocumentoArquivo) {
    if (!documentoArquivosAtual) return;
    if (!isDocxFile(arquivo.nome_arquivo)) {
      message.warning('Edição online habilitada apenas para .docx');
      return;
    }
    try {
      setModalEditorOnlyofficeAberto(true);
      setCarregandoEditorOnlyoffice(true);
      setErroEditorOnlyoffice(null);
      setArquivoEmEdicao(arquivo);
      const response = await api.get(
        `/documentos-empresa/${documentoArquivosAtual.id}/arquivos/${arquivo.id}/onlyoffice-config`
      );
      setOnlyofficePayload(response.data);
    } catch (err: unknown) {
      setErroEditorOnlyoffice(getApiErrorMessage(err, 'Erro ao preparar editor OnlyOffice'));
      setCarregandoEditorOnlyoffice(false);
    }
  }

  async function carregarEstruturaDocumento(documentoId: number, arquivoId: number, delayMs = 0) {
    try {
      setCarregandoEstruturaArquivoId(arquivoId);
      if (delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
      const response = await api.get<DocumentoEstruturaResponse>(
        `/documentos-empresa/${documentoId}/arquivos/${arquivoId}/estrutura`
      );
      const estrutura = response.data;
      setEstruturasArquivos((prev) => ({
        ...prev,
        [arquivoId]: estrutura
      }));
      return estrutura;
    } catch (err: unknown) {
      message.warning(getApiErrorMessage(err, 'Não foi possível ler a estrutura salva do documento'));
      return null;
    } finally {
      setCarregandoEstruturaArquivoId(null);
    }
  }

  async function alternarEstruturaArquivo(arquivo: DocumentoArquivo) {
    if (!documentoArquivosAtual) return;

    if (estruturaArquivoExpandidaId === arquivo.id) {
      setEstruturaArquivoExpandidaId(null);
      return;
    }

    setEstruturaArquivoExpandidaId(arquivo.id);
    await carregarEstruturaDocumento(documentoArquivosAtual.id, arquivo.id);
  }

  function renderizarEstruturaArquivo(record: DocumentoArquivo) {
    const estrutura = estruturasArquivos[record.id];
    const carregandoEstrutura = carregandoEstruturaArquivoId === record.id;

    if (carregandoEstrutura && !estrutura) {
      return (
        <div style={{ padding: '12px 16px' }}>
          <Skeleton active paragraph={{ rows: 2 }} title={false} />
        </div>
      );
    }

    if (!estrutura) {
      return (
        <div style={{ padding: '12px 16px' }}>
          <Typography.Text type="secondary">Estrutura ainda não carregada.</Typography.Text>
        </div>
      );
    }

    return (
      <div style={{ padding: '12px 16px', background: '#fafafa', border: '1px solid #f0f0f0' }}>
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          <Flex align="center" justify="space-between" gap={8} wrap>
            <Typography.Text strong>Estrutura salva em {estrutura.nome_arquivo}</Typography.Text>
            <Tag color={estrutura.totalTitulos ? 'blue' : 'default'}>{estrutura.totalTitulos} título(s)</Tag>
          </Flex>

          {estrutura.titulos.length ? (
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              {estrutura.titulos.map((titulo) => (
                <Flex key={`${titulo.ordem}-${titulo.texto}`} align="baseline" gap={8} wrap={false}>
                  <Tag color="geekblue" style={{ marginInlineEnd: 0 }}>
                    H{titulo.nivel}
                  </Tag>
                  <Typography.Text>
                    {titulo.ordem}. {titulo.texto}
                  </Typography.Text>
                </Flex>
              ))}
            </Space>
          ) : (
            <Typography.Text type="secondary">
              Nenhum título com estilo Heading/Título foi encontrado. Textos em negrito ou fonte maior não contam como
              estrutura do Word.
            </Typography.Text>
          )}
        </Space>
      </div>
    );
  }

  async function fecharEditorOnlyoffice() {
    const documentoId = documentoArquivosAtual?.id;
    const arquivoId = arquivoEmEdicao?.id;
    destruirEditorOnlyoffice();
    setModalEditorOnlyofficeAberto(false);
    setOnlyofficePayload(null);
    setErroEditorOnlyoffice(null);
    setArquivoEmEdicao(null);
    setCarregandoEditorOnlyoffice(false);
    setEditorOnlyofficeFullscreen(false);
    if (documentoId) {
      await recarregarArquivosDocumento(documentoId, true);
    }
    if (documentoId && arquivoId) {
      setEstruturaArquivoExpandidaId(arquivoId);
      await carregarEstruturaDocumento(documentoId, arquivoId, 1200);
    }
  }

  useEffect(() => {
    let ativo = true;
    async function iniciarEditorOnlyoffice() {
      if (!modalEditorOnlyofficeAberto || !onlyofficePayload) return;
        await new Promise((resolve) => window.requestAnimationFrame(resolve));
        const host = document.getElementById(editorHostId);
        if (!host) return;
        try {
          setCarregandoEditorOnlyoffice(true);
          setErroEditorOnlyoffice(null);
          destruirEditorOnlyoffice();
          host.innerHTML = '';
          await carregarScriptOnlyoffice(onlyofficePayload.documentServerUrl);
        if (!ativo || !window.DocsAPI) return;
        editorRef.current = new window.DocsAPI.DocEditor(editorHostId, {
          ...onlyofficePayload.config,
          width: '100%',
          height: host.clientHeight ? `${host.clientHeight}px` : editorHeight,
          token: onlyofficePayload.token
        });
      } catch (err: unknown) {
        if (!ativo) return;
        const maybeError = err as { message?: string };
        setErroEditorOnlyoffice(maybeError.message || 'Não foi possível abrir o editor');
      } finally {
        if (ativo) setCarregandoEditorOnlyoffice(false);
      }
    }
    iniciarEditorOnlyoffice();
    return () => {
      ativo = false;
    };
  }, [editorHostKey, editorHeight, modalEditorOnlyofficeAberto, onlyofficePayload]);

  useEffect(() => () => destruirEditorOnlyoffice(), []);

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

      if (estaEditando && editandoId !== null) {
        const response = await api.put(`/documentos-empresa/${editandoId}`, payload);
        const atualizado: DocumentoEmpresa = response.data;
        setDocumentos((prev) => prev.map((doc) => (doc.id === atualizado.id ? atualizado : doc)));
        message.success('Documento atualizado');
      } else {
        const response = await api.post('/documentos-empresa', payload);
        const criado: DocumentoEmpresa = response.data;
        setDocumentos((prev) => [...prev, criado]);
        message.success('Documento criado');
      }
      resetarFormulario();
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao salvar documento'));
    } finally {
      setSalvando(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await api.delete(`/documentos-empresa/${id}`);
      setDocumentos((prev) => prev.filter((doc) => doc.id !== id));
      if (editandoId === id) resetarFormulario();
      message.success('Documento removido');
    } catch (err: unknown) {
      message.error(getApiErrorMessage(err, 'Erro ao excluir documento'));
    }
  }

  function extrairDocumentosInformadosPeloUsuario() {
    return odinDocumentosInformados
      .split(/\n|,|;/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  function obterDocumentosSetoriaisPorRamo() {
    if (!ramoAtuacaoEmpresa) return [];
    const ramoNormalizado = normalizarTextoDocumento(ramoAtuacaoEmpresa);
    const correspondencia = ODIN_DOCUMENTOS_LGPD_POR_RAMO.find((grupo) =>
      grupo.palavrasChave.some((palavra) => ramoNormalizado.includes(palavra))
    );
    return correspondencia?.documentos ?? [];
  }

  function gerarListaOdin() {
    const documentosBase = [...ODIN_DOCUMENTOS_LGPD_BASE, ...obterDocumentosSetoriaisPorRamo()];
    const documentosUnicos: string[] = [];
    const chavesAdicionadas = new Set<string>();

    for (const documento of documentosBase) {
      const chave = normalizarTextoDocumento(documento);
      if (chavesAdicionadas.has(chave)) continue;
      chavesAdicionadas.add(chave);
      documentosUnicos.push(documento);
    }

    const documentosJaNoSistema = documentosVisiveis
      .map((doc) => doc.documento_regulatorio_nome || '')
      .filter((nome) => nome.trim().length > 0);

    const documentosInformados =
      odinModoGeracao === 'INFORMAR_ANTES' ? extrairDocumentosInformadosPeloUsuario() : [];

    const documentosParaExcluir = new Set(
      [...documentosJaNoSistema, ...documentosInformados].map((nome) => normalizarTextoDocumento(nome))
    );

    const listaFinal = odinExcluirExistentes
      ? documentosUnicos.filter((item) => !documentosParaExcluir.has(normalizarTextoDocumento(item)))
      : documentosUnicos;

    setOdinSugestoes(listaFinal);
    setOdinSelecionados(listaFinal);

    if (!listaFinal.length) {
      message.info('Não encontrei novos documentos com os filtros escolhidos.');
      return;
    }

    message.success(`ODIN gerou ${listaFinal.length} sugestões para sua empresa.`);
  }

  function confirmarSugestoesOdin() {
    if (!odinSelecionados.length) {
      message.warning('Selecione pelo menos um documento para continuar.');
      return;
    }
    message.success(`Fluxo iniciado com ${odinSelecionados.length} documento(s) selecionado(s).`);
  }

  function handleOdinHelp() {
    const contextoOdin = {
      rota: location.pathname,
      empresaSelecionadaId: empresaSelecionada ?? null,
      totalDocumentosVisiveis: documentosVisiveis.length,
      documentoComArquivosAbertoId: documentoArquivosAtual?.id ?? null,
      timestamp: new Date().toISOString()
    };

    window.dispatchEvent(new CustomEvent('odin:help-requested', { detail: contextoOdin }));
    setDrawerOdinAberto(true);
  }

  const disableNovo = !empresas.length || !documentosRegulatorios.length;
  const acoesListaDocumentos = (
    <Space>
      {bannerOdinFechado ? (
        <Button
          className="odin-help-button"
          onClick={handleOdinHelp}
          icon={
            <span className="odin-help-logo-shell">
              <img src={odinLogo} alt="Odin" className="odin-help-logo" />
            </span>
          }
        >
          Odin, Help me!
        </Button>
      ) : null}
      <Button icon={<ReloadOutlined />} onClick={() => carregarDados(true)} />
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => {
          resetarFormulario();
          if (empresaSelecionada) form.setFieldValue('empresa_id', empresaSelecionada);
          setModalAberta(true);
        }}
        disabled={disableNovo}
      >
        Novo documento
      </Button>
    </Space>
  );

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      {!bannerOdinFechado ? (
        <Flex className="odin-help-wrap" align="center" justify="space-between" gap={12} wrap>
          <Space direction="vertical" size={0}>
            <Typography.Text className="odin-help-kicker">Odin! Seu assistente IA</Typography.Text>
            <Typography.Text className="odin-help-caption">
              Vamos começar? Iremos ajudar com seus documentos.
            </Typography.Text>
          </Space>
          <Space>
            <Button
              className="odin-help-button"
              onClick={handleOdinHelp}
              icon={
                <span className="odin-help-logo-shell">
                  <img src={odinLogo} alt="Odin" className="odin-help-logo" />
                </span>
              }
            >
              Odin, Help me!
            </Button>
            <Button
              type="text"
              aria-label="Fechar assistente Odin"
              icon={<CloseOutlined />}
              onClick={() => setBannerOdinFechado(true)}
              className="odin-help-dismiss"
            />
          </Space>
        </Flex>
      ) : null}

      {disableNovo && !carregando && !carregandoEmpresas ? (
        <Card title="Lista de documentos" extra={acoesListaDocumentos}>
          <Empty description="Cadastre empresas e documentos regulatórios antes de criar documentos" />
        </Card>
      ) : (
        <Card title="Lista de documentos" extra={acoesListaDocumentos}>
          {carregando ? (
            <Skeleton active />
          ) : documentosVisiveis.length === 0 ? (
            <Empty description="Nenhum documento cadastrado" />
          ) : (
            <Table
              rowKey="id"
              dataSource={documentosVisiveis}
              pagination={{ pageSize: 10, showTotal: (total, range) => `${range[0]}-${range[1]} de ${total}` }}
              size="middle"
              columns={[
                {
                  title: 'Documento',
                  dataIndex: 'documento_regulatorio_nome',
                  render: (_: string, record: DocumentoEmpresa) => (
                    <Space>
                      <FileTextOutlined style={{ color: '#0b5be1' }} />
                      <div>
                        <Typography.Text strong>{record.documento_regulatorio_nome || 'Documento'}</Typography.Text>
                        {record.documento_regulatorio_sigla ? (
                          <Typography.Text type="secondary"> ({record.documento_regulatorio_sigla})</Typography.Text>
                        ) : null}
                      </div>
                    </Space>
                  )
                },
                {
                  title: 'Empresa',
                  dataIndex: 'empresa_nome',
                  render: (_: string, record: DocumentoEmpresa) => (
                    <Tag color="geekblue">
                      {record.empresa_nome || empresas.find((item) => item.id === record.empresa_id)?.nome || 'Empresa'}
                    </Tag>
                  )
                },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  render: (value: DocumentoEmpresaStatus, record: DocumentoEmpresa) => (
                    <Space direction="vertical" size={4}>
                      {record.versao_publicada ? (
                        <Tag color="blue">Publicado v{record.versao_publicada}</Tag>
                      ) : (
                        <Tag color={statusColor[value]}>{value}</Tag>
                      )}
                      {record.versao_rascunho ? (
                        <Tag color="gold">em revisão v{record.versao_rascunho}</Tag>
                      ) : null}
                    </Space>
                  )
                },
                {
                  title: 'Validade',
                  dataIndex: 'data_validade',
                  render: (value?: string | null) => <Typography.Text>{formatDate(value)}</Typography.Text>
                },
                {
                  title: 'Responsável',
                  dataIndex: 'responsavel_area_id',
                  render: (_: unknown, record: DocumentoEmpresa) => {
                    const area = areas.find((item) => item.id === record.responsavel_area_id);
                    const usuario = usuarios.find((item) => item.id === record.usuario_responsavel_id);
                    return (
                      <Space direction="vertical" size={0}>
                        <Typography.Text>{area?.nome || '-'}</Typography.Text>
                        <Typography.Text type="secondary">{usuario?.nome || ''}</Typography.Text>
                      </Space>
                    );
                  }
                },
                {
                  title: 'Ações',
                  dataIndex: 'acoes',
                  width: 300,
                  render: (_: unknown, record: DocumentoEmpresa) => (
                    <Space>
                      <Button
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() =>
                          abrirModalArquivos(
                            record,
                            record.arquivo_publicado_id ?? record.arquivo_rascunho_id ?? null
                          )
                        }
                      >
                        Versões
                      </Button>
                      <Button size="small" icon={<EditOutlined />} onClick={() => iniciarEdicao(record)}>
                        Editar
                      </Button>
                      <Popconfirm
                        title="Excluir documento"
                        description="Confirmar exclusão?"
                        okText="Sim"
                        cancelText="Não"
                        onConfirm={() => handleDelete(record.id)}
                        okButtonProps={{ danger: true }}
                      >
                        <Button size="small" danger icon={<DeleteOutlined />}>
                          Excluir
                        </Button>
                      </Popconfirm>
                    </Space>
                  )
                }
              ]}
            />
          )}
        </Card>
      )}

      <Drawer
        title={
          <Space>
            <img src={odinLogo} alt="Odin" style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }} />
            <Typography.Text strong>ODIN</Typography.Text>
          </Space>
        }
        placement="right"
        width={520}
        open={drawerOdinAberto}
        onClose={() => setDrawerOdinAberto(false)}
        className="odin-assistant-drawer"
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Card size="small" className="odin-assistant-intro-card">
            <Space direction="vertical" size={4}>
              <Typography.Text strong>Será um prazer te ajudar nesta atividade!</Typography.Text>
              <Typography.Text>
                Vou gerar uma lista com personalizada com base no seu ramo de atuação.
              </Typography.Text>
              <Typography.Text>
                Fique a vontade para escolher apenas os documentos que fizer sentido para você.
              </Typography.Text>
              <Typography.Text>Se quiser posso eliminar os documentos que você ja tem.</Typography.Text>
            </Space>
          </Card>

          <Card size="small" title="1. Como deseja gerar a lista?">
            <Radio.Group value={odinModoGeracao} onChange={(event) => setOdinModoGeracao(event.target.value)}>
              <Space direction="vertical">
                <Radio value="TOTAL">Gerar a lista total</Radio>
                <Radio value="INFORMAR_ANTES">Informar meus documentos antes, depois gerar a lista</Radio>
              </Space>
            </Radio.Group>
          </Card>

          {odinModoGeracao === 'INFORMAR_ANTES' ? (
            <Card size="small" title="2. Quais documentos você já possui?">
              <Input.TextArea
                rows={4}
                placeholder="Exemplo: Política de Privacidade, ROPA, Plano de Resposta a Incidentes"
                value={odinDocumentosInformados}
                onChange={(event) => setOdinDocumentosInformados(event.target.value)}
              />
            </Card>
          ) : null}

          <Card
            size="small"
            title={odinModoGeracao === 'INFORMAR_ANTES' ? '3. Gerar sugestões' : '2. Gerar sugestões'}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Flex justify="space-between" align="center" wrap gap={8}>
                <Typography.Text>Eliminar documentos que você já tem</Typography.Text>
                <Switch checked={odinExcluirExistentes} onChange={setOdinExcluirExistentes} />
              </Flex>
              <Typography.Text type="secondary">
                Empresa: {empresaAtual?.nome || 'Não selecionada'} · Ramo considerado:{' '}
                {ramoAtuacaoEmpresa || 'não informado'}
              </Typography.Text>
              <Button type="primary" onClick={gerarListaOdin}>
                Gerar lista personalizada
              </Button>
            </Space>
          </Card>

          {odinSugestoes.length > 0 ? (
            <Card size="small" title="Lista sugerida pela IA">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Typography.Text type="secondary">
                  Selecione apenas os documentos que fizerem sentido para o seu cenário.
                </Typography.Text>
                <Checkbox.Group
                  value={odinSelecionados}
                  style={{ width: '100%' }}
                  onChange={(values) => setOdinSelecionados(values.map((value) => String(value)))}
                >
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {odinSugestoes.map((documento) => (
                      <Checkbox key={documento} value={documento}>
                        {documento}
                      </Checkbox>
                    ))}
                  </Space>
                </Checkbox.Group>
                <Button onClick={confirmarSugestoesOdin}>Continuar com documentos selecionados</Button>
              </Space>
            </Card>
          ) : null}
        </Space>
      </Drawer>

      <Modal
        title="Criar revisão"
        open={modalCriarRevisaoAberto}
        onCancel={() => setModalCriarRevisaoAberto(false)}
        onOk={() => formCriarRevisao.submit()}
        okText="Criar revisão"
        cancelText="Cancelar"
        confirmLoading={criandoRevisao}
        destroyOnClose
      >
        <Form
          form={formCriarRevisao}
          layout="vertical"
          onFinish={criarRevisaoDocumento}
        >
          <Typography.Paragraph type="secondary">
            A revisão será criada copiando a versão publicada atual e abrindo a próxima versão como rascunho.
          </Typography.Paragraph>

          <Form.Item
            label="Título da versão"
            name="titulo_versao"
            rules={[{ required: true, message: 'Informe o título da versão' }]}
          >
            <Input maxLength={255} placeholder="Ex.: Ajustes nos direitos dos titulares" />
          </Form.Item>

          <Form.Item
            label="Resumo das alterações"
            name="resumo_alteracoes"
            rules={[{ required: true, message: 'Informe o resumo das alterações' }]}
          >
            <Input.TextArea
              rows={4}
              maxLength={2000}
              showCount
              placeholder="Descreva o que será revisado nesta versão."
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <Space>
            <Tag color={estaEditando ? 'blue' : 'green'}>{estaEditando ? 'Edição' : 'Novo registro'}</Tag>
            <span>{estaEditando ? `Documento #${editandoId}` : 'Cadastrar documento'}</span>
          </Space>
        }
        open={modalAberta}
        onCancel={resetarFormulario}
        okText={estaEditando ? 'Salvar alterações' : 'Salvar documento'}
        cancelText="Cancelar"
        okButtonProps={{ icon: estaEditando ? <SaveOutlined /> : <PlusOutlined />, loading: salvando }}
        onOk={() => form.submit()}
        destroyOnClose
      >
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
        </Form>
      </Modal>

      <Drawer
        title={`Versões do documento${documentoArquivosAtual ? ` #${documentoArquivosAtual.id}` : ''}`}
        open={modalArquivosAberta}
        onClose={fecharModalArquivos}
        placement="right"
        width="min(1080px, 92vw)"
        destroyOnClose
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Flex align="center" justify="space-between" gap={8} wrap>
            <Space direction="vertical" size={0}>
              <Typography.Text strong>Versões do documento</Typography.Text>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Cada card abaixo representa uma versão do documento.
              </Typography.Text>
            </Space>
            <Button
              size="small"
              disabled={!totalVersoesAnteriores}
              onClick={() => setExibirVersoesAnteriores((prev) => !prev)}
            >
              {exibirVersoesAnteriores
                ? 'Ocultar versões anteriores'
                : `Exibir versões anteriores${totalVersoesAnteriores ? ` (${totalVersoesAnteriores})` : ''}`}
            </Button>
          </Flex>

          <Flex gap={8} wrap>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={abrirModalCriarRevisao}
              disabled={!versaoPublicadaAtual || !!versaoRascunhoAtual}
            >
              Criar revisão
            </Button>
            <Upload
              accept=".doc,.docx"
              customRequest={enviarWord}
              fileList={fileListArquivo}
              maxCount={1}
              multiple={false}
              onRemove={() => {
                setFileListArquivo([]);
                return true;
              }}
              beforeUpload={validarWord}
              showUploadList={{ showRemoveIcon: true }}
            >
              <Button
                icon={<UploadOutlined />}
                loading={uploadingArquivo}
                disabled={!!versaoRascunhoAtual || !!versaoPublicadaAtual}
              >
                Enviar primeira versão Word
              </Button>
            </Upload>

          </Flex>

          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {versaoRascunhoAtual
              ? 'Existe uma versão em rascunho. Publique ou exclua esse rascunho antes de criar outra revisão.'
              : versaoPublicadaAtual
                ? 'Crie uma revisão para copiar a publicação atual e abrir a próxima versão em rascunho.'
                : 'Envie um Word para criar a primeira versão em rascunho.'}
          </Typography.Text>

          {carregandoArquivos ? (
            <Skeleton active />
          ) : versoesVisiveisDocumento.length === 0 ? (
            <Empty description="Nenhuma versão criada para este documento" />
          ) : (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {versoesVisiveisDocumento.map((record) => {
                const selecionada = versaoArquivoAtual?.id === record.id;
                const publicadaAtual = record.id === versaoPublicadaAtual?.id;
                const bloqueada = record.status === 'PUBLICADO' || record.status === 'ARQUIVADO';

                return (
                  <Card
                    key={record.id}
                    size="small"
                    style={{ borderColor: selecionada ? '#1677ff' : '#f0f0f0' }}
                    styles={{ body: { padding: 14 } }}
                    onClick={() => selecionarVersaoArquivo(record)}
                  >
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Flex align="center" justify="space-between" gap={8} wrap>
                        <Space wrap>
                          <Typography.Text strong>v{record.versao || record.id}</Typography.Text>
                          <Tag color={record.status === 'PUBLICADO' ? 'blue' : record.status === 'ARQUIVADO' ? 'default' : 'gold'}>
                            {record.status || 'RASCUNHO'}
                          </Tag>
                          {publicadaAtual ? <Tag color="geekblue">publicação atual</Tag> : null}
                          {selecionada ? <Tag color="processing">selecionada</Tag> : null}
                        </Space>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                          {record.data_upload ? dayjs(record.data_upload).format('DD/MM/YYYY HH:mm') : '-'}
                        </Typography.Text>
                      </Flex>

	                      <Flex align="center" justify="space-between" gap={8} wrap>
	                        <Space direction="vertical" size={0}>
	                          <a href={getArquivoUrl(record.caminho_arquivo, record.url)} target="_blank" rel="noreferrer">
	                            {record.nome_arquivo}
	                          </a>
	                          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
	                            {record.tipo_arquivo}
	                          </Typography.Text>
                              {record.titulo_versao ? (
                                <Typography.Text strong style={{ fontSize: 13 }}>
                                  {record.titulo_versao}
                                </Typography.Text>
                              ) : null}
                              {record.resumo_alteracoes ? (
                                <Typography.Text type="secondary" style={{ fontSize: 12, maxWidth: 520 }}>
                                  {record.resumo_alteracoes}
                                </Typography.Text>
                              ) : null}
	                        </Space>

                        <Space wrap onClick={(event) => event.stopPropagation()}>
                          <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => abrirEditorOnlyoffice(record)}
                            disabled={!isDocxFile(record.nome_arquivo) || bloqueada}
                          >
                            Editar online
                          </Button>
                      <Button
                        size="small"
                            icon={<UnorderedListOutlined />}
                            onClick={() => alternarEstruturaArquivo(record)}
                            loading={carregandoEstruturaArquivoId === record.id}
                        disabled={!isDocxFile(record.nome_arquivo)}
                          >
                            {estruturaArquivoExpandidaId === record.id ? 'Ocultar estrutura' : 'Ver estrutura'}
                          </Button>
                          <Popconfirm
                            title="Publicar versão"
                            description="A versão ficará congelada para edição. Confirmar publicação?"
                            okText="Publicar"
                            cancelText="Cancelar"
                            onConfirm={() => publicarVersaoAtual(record)}
                            disabled={record.status !== 'RASCUNHO' && record.status !== 'APROVADO'}
                          >
                            <Button
                              size="small"
                              type="primary"
                              loading={publicandoVersao && versaoArquivoAtual?.id === record.id}
                              disabled={record.status !== 'RASCUNHO' && record.status !== 'APROVADO'}
                            >
                              Publicar
                            </Button>
                          </Popconfirm>
                          <Popconfirm
                            title="Remover versão"
                            description="Confirmar exclusão da versão?"
                            okText="Sim"
                            cancelText="Não"
                            onConfirm={() => handleDeleteArquivo(record.id)}
                            okButtonProps={{ danger: true }}
                            disabled={bloqueada}
                          >
                            <Button
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              disabled={bloqueada}
                            >
                              Excluir
                            </Button>
                          </Popconfirm>
                        </Space>
                      </Flex>

                      {estruturaArquivoExpandidaId === record.id ? renderizarEstruturaArquivo(record) : null}
                    </Space>
                  </Card>
                );
              })}
            </Space>
          )}
        </Space>
      </Drawer>

      <Modal
        title={
          <Flex align="center" justify="space-between" gap={12}>
            <Typography.Text strong>
              Editar no OnlyOffice{arquivoEmEdicao ? ` - ${arquivoEmEdicao.nome_arquivo}` : ''}
            </Typography.Text>
            <Button
              size="small"
              type="text"
              icon={editorOnlyofficeFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
              onClick={() => setEditorOnlyofficeFullscreen((prev) => !prev)}
            >
              {editorOnlyofficeFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            </Button>
          </Flex>
        }
        open={modalEditorOnlyofficeAberto}
        onCancel={fecharEditorOnlyoffice}
        footer={null}
        width={editorOnlyofficeFullscreen ? '100vw' : '95vw'}
        style={{
          top: editorOnlyofficeFullscreen ? 0 : 24,
          maxWidth: editorOnlyofficeFullscreen ? '100vw' : undefined,
          paddingBottom: 0
        }}
        styles={{
          body: {
            height: editorOnlyofficeFullscreen ? 'calc(100vh - 56px)' : undefined,
            padding: editorOnlyofficeFullscreen ? 8 : 24
          }
        }}
        destroyOnClose
      >
        {erroEditorOnlyoffice ? (
          <Empty description={erroEditorOnlyoffice} />
        ) : (
          <div style={{ height: editorHeight, minHeight: editorMinHeight, position: 'relative' }}>
            {carregandoEditorOnlyoffice ? (
              <Flex
                align="center"
                justify="center"
                style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.7)', zIndex: 10 }}
              >
                <Typography.Text>Carregando editor...</Typography.Text>
              </Flex>
            ) : null}
            <div
              key={editorHostKey}
              id={editorHostId}
              style={{ height: editorHeight, minHeight: editorMinHeight, width: '100%' }}
            />
          </div>
        )}
      </Modal>
    </Space>
  );
}

export default DocumentosEmpresa;
