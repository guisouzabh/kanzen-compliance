import { Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppError } from '../errors/AppError';
import {
  listarDocumentosEmpresaService,
  criarDocumentoEmpresaService,
  obterDocumentoEmpresaPorIdService,
  atualizarDocumentoEmpresaService,
  deletarDocumentoEmpresaService,
  listarDocumentosArquivosService,
  criarDocumentoArquivoService,
  criarRevisaoDocumentoArquivoService,
  deletarDocumentoArquivoService,
  obterDocumentoArquivoPorIdService,
  atualizarHashDocumentoArquivoService,
  atualizarStatusDocumentoArquivoService,
  publicarDocumentoArquivoService,
  listarDocumentosPublicadosVencidosService,
  listarDocumentosPublicadosVencendo30DiasService,
  listarDocumentosNaoPublicadosAtivosService,
  listarHistoricoArquivadoService
} from '../services/documentoEmpresaService';
import {
  documentoEmpresaSchema,
  DocumentoEmpresaInput
} from '../validation/documentoEmpresaSchema';
import {
  documentoArquivoSchema,
  DocumentoArquivoInput,
  criarRevisaoDocumentoArquivoSchema,
  CriarRevisaoDocumentoArquivoInput,
  documentoArquivoStatusSchema,
  DocumentoArquivoStatusInput
} from '../validation/documentoArquivoSchema';
import { extrairEstruturaDocx } from '../utils/docxStructure';

const ONLYOFFICE_JWT_SECRET = process.env.ONLYOFFICE_JWT_SECRET || 'dev_onlyoffice_secret_123';
const ONLYOFFICE_DOCUMENT_SERVER_URL =
  process.env.ONLYOFFICE_DOCUMENT_SERVER_URL || 'http://localhost:8082';

function getOnlyofficePublicApiBase(req: Request) {
  return (
    process.env.ONLYOFFICE_PUBLIC_API_BASE_URL ||
    process.env.PUBLIC_API_BASE_URL ||
    `${req.protocol}://${req.get('host')}/api/v1`
  );
}

function sanitizeHtmlDocumento(html: string) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizarNomeArquivoHtml(value: string) {
  const base = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);

  return base || 'documento_tiptap';
}

function montarDocumentoHtml(titulo: string, conteudoHtml: string) {
  const tituloSeguro = escapeHtml(titulo);

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${tituloSeguro}</title>
  <style>
    body { color: #1f2933; counter-reset: doc-h2; font-family: Arial, sans-serif; line-height: 1.5; margin: 40px auto; max-width: 920px; padding: 0 24px; }
    h1, h2, h3 { color: #111827; line-height: 1.2; }
    .document-title { border-bottom: 1px solid #cbd5e1; margin-bottom: 24px; padding-bottom: 12px; }
    .document-title::before { content: "1. "; }
    h2 { counter-reset: doc-h3; }
    h2::before { counter-increment: doc-h2; content: "1." counter(doc-h2) " "; }
    h3::before { counter-increment: doc-h3; content: "1." counter(doc-h2) "." counter(doc-h3) " "; }
    table { border-collapse: collapse; margin: 16px 0; width: 100%; }
    td, th { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 700; }
    img { height: auto; max-width: 100%; }
  </style>
</head>
<body>
<h1 class="document-title">${tituloSeguro}</h1>
${conteudoHtml}
</body>
</html>`;
}

async function validarUploadPrimeiraVersao(documentoEmpresaId: number, tenantId: number) {
  const arquivos = await listarDocumentosArquivosService(documentoEmpresaId, tenantId);
  if (arquivos.some((arquivo) => arquivo.status === 'PUBLICADO' || arquivo.status === 'ARQUIVADO')) {
    throw new AppError(
      'Este documento já possui versão publicada. Use a ação de criar revisão para abrir um novo rascunho.',
      409
    );
  }
}

export async function listarDocumentosEmpresa(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentos = await listarDocumentosEmpresaService(tenantId);
  return res.json(documentos);
}

export async function criarDocumentoEmpresa(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const parseResult = documentoEmpresaSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({
      erro: 'Dados inválidos',
      detalhes: parseResult.error.issues
    });
  }

  const dados: DocumentoEmpresaInput = parseResult.data;
  const novo = await criarDocumentoEmpresaService(dados, tenantId);
  return res.status(201).json(novo);
}

export async function obterDocumentoEmpresa(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    throw new AppError('ID inválido', 400);
  }

  const documento = await obterDocumentoEmpresaPorIdService(id, tenantId);
  if (!documento) {
    throw new AppError('Documento da empresa não encontrado', 404);
  }

  return res.json(documento);
}

export async function atualizarDocumentoEmpresa(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    throw new AppError('ID inválido', 400);
  }

  const parseResult = documentoEmpresaSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      erro: 'Dados inválidos',
      detalhes: parseResult.error.issues
    });
  }

  const dados: DocumentoEmpresaInput = parseResult.data;
  const atualizado = await atualizarDocumentoEmpresaService(id, dados, tenantId);
  if (!atualizado) {
    throw new AppError('ID inválido', 404);
  }

  return res.json(atualizado);
}

export async function deletarDocumentoEmpresa(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    throw new AppError('ID inválido', 400);
  }

  const ok = await deletarDocumentoEmpresaService(id, tenantId);
  if (!ok) {
    throw new AppError('ID inválido', 404);
  }

  return res.status(204).send();
}

export async function listarDocumentosArquivos(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  if (Number.isNaN(documentoEmpresaId)) {
    throw new AppError('ID inválido', 400);
  }

  const arquivos = await listarDocumentosArquivosService(documentoEmpresaId, tenantId);
  return res.json(arquivos);
}

export async function criarDocumentoArquivo(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  if (Number.isNaN(documentoEmpresaId)) {
    throw new AppError('ID inválido', 400);
  }

  const parseResult = documentoArquivoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      erro: 'Dados inválidos',
      detalhes: parseResult.error.issues
    });
  }

  const dados: DocumentoArquivoInput = parseResult.data;
  const novo = await criarDocumentoArquivoService(
    documentoEmpresaId,
    {
      ...dados,
      documento_empresa_id: documentoEmpresaId
    },
    tenantId
  );
  return res.status(201).json(novo);
}

export async function criarRevisaoDocumentoArquivo(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  if (Number.isNaN(documentoEmpresaId)) {
    throw new AppError('ID inválido', 400);
  }

  const parseResult = criarRevisaoDocumentoArquivoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      erro: 'Dados inválidos',
      detalhes: parseResult.error.issues
    });
  }

  const payload: CriarRevisaoDocumentoArquivoInput = parseResult.data;
  const revisao = await criarRevisaoDocumentoArquivoService(documentoEmpresaId, payload, tenantId);
  return res.status(201).json(revisao);
}

export async function atualizarStatusDocumentoArquivo(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  const arquivoId = Number(req.params.arquivoId);
  if (Number.isNaN(documentoEmpresaId) || Number.isNaN(arquivoId)) {
    throw new AppError('ID inválido', 400);
  }

  const parseResult = documentoArquivoStatusSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      erro: 'Dados inválidos',
      detalhes: parseResult.error.issues
    });
  }

  const payload: DocumentoArquivoStatusInput = parseResult.data;
  const atualizado = await atualizarStatusDocumentoArquivoService(
    documentoEmpresaId,
    arquivoId,
    payload,
    tenantId
  );
  return res.json(atualizado);
}

export async function publicarDocumentoArquivo(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  const arquivoId = Number(req.params.arquivoId);
  if (Number.isNaN(documentoEmpresaId) || Number.isNaN(arquivoId)) {
    throw new AppError('ID inválido', 400);
  }

  const publicado = await publicarDocumentoArquivoService(documentoEmpresaId, arquivoId, tenantId);
  return res.json(publicado);
}

export async function deletarDocumentoArquivo(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  const arquivoId = Number(req.params.arquivoId);
  if (Number.isNaN(documentoEmpresaId) || Number.isNaN(arquivoId)) {
    throw new AppError('ID inválido', 400);
  }

  const ok = await deletarDocumentoArquivoService(documentoEmpresaId, arquivoId, tenantId);
  if (!ok) {
    throw new AppError('ID inválido', 404);
  }

  return res.status(204).send();
}

export async function uploadDocumentoRegulatorioWord(
  req: AuthRequest & { file?: Express.Multer.File },
  res: Response
) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  if (Number.isNaN(documentoEmpresaId)) {
    throw new AppError('ID inválido', 400);
  }
  if (!req.file) {
    throw new AppError('Arquivo não enviado', 400);
  }

  const ext = path.extname(req.file.originalname).toLowerCase();
  if (!['.doc', '.docx'].includes(ext)) {
    throw new AppError('Apenas arquivos Word (.doc, .docx) são permitidos', 400);
  }

  await validarUploadPrimeiraVersao(documentoEmpresaId, tenantId);

  const hashArquivo = crypto
    .createHash('sha256')
    .update(fs.readFileSync(req.file.path))
    .digest('hex');
  const publicPath = `/arquivos-s3/documentos-regulatorios/${tenantId}/${documentoEmpresaId}/${req.file.filename}`;

  const novo = await criarDocumentoArquivoService(
    documentoEmpresaId,
    {
      documento_empresa_id: documentoEmpresaId,
      tipo_arquivo: 'DOCUMENTO_PRINCIPAL',
      status: 'RASCUNHO',
      nome_arquivo: req.file.originalname,
      caminho_arquivo: publicPath,
      hash_arquivo: hashArquivo,
      versao: typeof req.body?.versao === 'string' ? req.body.versao : null,
      titulo_versao: typeof req.body?.titulo_versao === 'string' ? req.body.titulo_versao : null,
      resumo_alteracoes:
        typeof req.body?.resumo_alteracoes === 'string' ? req.body.resumo_alteracoes : null
    },
    tenantId
  );

  const fileUrl = `${req.protocol}://${req.get('host')}${publicPath}`;

  return res.status(201).json({
    ...novo,
    url: fileUrl,
    path: publicPath
  });
}

export async function criarDocumentoHtmlTiptap(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  if (Number.isNaN(documentoEmpresaId)) {
    throw new AppError('ID inválido', 400);
  }

  const titulo = typeof req.body?.titulo === 'string' ? req.body.titulo.trim() : '';
  const html = typeof req.body?.html === 'string' ? req.body.html.trim() : '';

  if (!titulo) {
    throw new AppError('Título do documento é obrigatório', 400);
  }

  if (!html || html === '<p></p>') {
    throw new AppError('Conteúdo do documento é obrigatório', 400);
  }

  if (html.length > 500_000) {
    throw new AppError('HTML excede o limite de 500KB para esta POC', 400);
  }

  await validarUploadPrimeiraVersao(documentoEmpresaId, tenantId);

  const conteudoHtml = sanitizeHtmlDocumento(html);
  const documentoHtml = montarDocumentoHtml(titulo, conteudoHtml);
  const targetDir = path.resolve(
    __dirname,
    '..',
    '..',
    'arquivos-s3',
    'documentos-regulatorios',
    String(tenantId),
    String(documentoEmpresaId)
  );
  fs.mkdirSync(targetDir, { recursive: true });

  const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}-${normalizarNomeArquivoHtml(titulo)}.html`;
  const localPath = path.join(targetDir, filename);
  const fileBuffer = Buffer.from(documentoHtml, 'utf8');
  fs.writeFileSync(localPath, fileBuffer);

  const hashArquivo = crypto.createHash('sha256').update(fileBuffer).digest('hex');
  const publicPath = `/arquivos-s3/documentos-regulatorios/${tenantId}/${documentoEmpresaId}/${filename}`;

  const novo = await criarDocumentoArquivoService(
    documentoEmpresaId,
    {
      documento_empresa_id: documentoEmpresaId,
      tipo_arquivo: 'OUTRO',
      status: 'RASCUNHO',
      nome_arquivo: `${titulo}.html`,
      caminho_arquivo: publicPath,
      hash_arquivo: hashArquivo,
      versao: typeof req.body?.versao === 'string' ? req.body.versao : null,
      titulo_versao: typeof req.body?.titulo_versao === 'string' ? req.body.titulo_versao : null,
      resumo_alteracoes:
        typeof req.body?.resumo_alteracoes === 'string' ? req.body.resumo_alteracoes : null
    },
    tenantId
  );

  const fileUrl = `${req.protocol}://${req.get('host')}${publicPath}`;

  return res.status(201).json({
    ...novo,
    url: fileUrl,
    path: publicPath
  });
}

export async function uploadImagemDocumentoHtml(
  req: AuthRequest & { file?: Express.Multer.File },
  res: Response
) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  if (Number.isNaN(documentoEmpresaId)) {
    throw new AppError('ID inválido', 400);
  }
  if (!req.file) {
    throw new AppError('Imagem não enviada', 400);
  }

  await obterDocumentoEmpresaPorIdService(documentoEmpresaId, tenantId).then((documento) => {
    if (!documento) {
      throw new AppError('Documento da empresa não encontrado', 404);
    }
  });

  const hashArquivo = crypto
    .createHash('sha256')
    .update(fs.readFileSync(req.file.path))
    .digest('hex');
  const publicPath = `/arquivos-s3/documentos-regulatorios/${tenantId}/${documentoEmpresaId}/imagens/${req.file.filename}`;
  const fileUrl = `${req.protocol}://${req.get('host')}${publicPath}`;

  return res.status(201).json({
    nome_arquivo: req.file.originalname,
    caminho_arquivo: publicPath,
    hash_arquivo: hashArquivo,
    url: fileUrl,
    path: publicPath
  });
}

export async function obterOnlyofficeEditConfig(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  const arquivoId = Number(req.params.arquivoId);

  if (Number.isNaN(documentoEmpresaId) || Number.isNaN(arquivoId)) {
    throw new AppError('ID inválido', 400);
  }

  const arquivo = await obterDocumentoArquivoPorIdService(documentoEmpresaId, arquivoId, tenantId);
  if (!arquivo) {
    throw new AppError('Arquivo não encontrado', 404);
  }
  if (arquivo.status === 'PUBLICADO') {
    throw new AppError('Revisões publicadas não permitem edição online', 400);
  }

  const ext = path.extname(arquivo.nome_arquivo).toLowerCase();
  if (ext !== '.docx') {
    throw new AppError('Somente arquivos .docx podem ser editados no OnlyOffice', 400);
  }

  const publicApiBase = getOnlyofficePublicApiBase(req);

  const downloadToken = jwt.sign(
    {
      type: 'onlyoffice-download',
      tenantId,
      documentoEmpresaId,
      arquivoId
    },
    ONLYOFFICE_JWT_SECRET,
    { expiresIn: '20m' }
  );

  const callbackToken = jwt.sign(
    {
      type: 'onlyoffice-callback',
      tenantId,
      documentoEmpresaId,
      arquivoId
    },
    ONLYOFFICE_JWT_SECRET,
    { expiresIn: '24h' }
  );

  const documentUrl = `${publicApiBase}/onlyoffice/documentos-empresa/${documentoEmpresaId}/arquivos/${arquivoId}/download?token=${encodeURIComponent(
    downloadToken
  )}`;
  const callbackUrl = `${publicApiBase}/onlyoffice/documentos-empresa/${documentoEmpresaId}/arquivos/${arquivoId}/callback?token=${encodeURIComponent(
    callbackToken
  )}`;

  const config = {
    documentType: 'word',
    document: {
      title: arquivo.nome_arquivo,
      url: documentUrl,
      fileType: 'docx',
      key: `${tenantId}-${arquivo.id}-${arquivo.hash_arquivo ?? Date.now()}`,
      permissions: {
        edit: true,
        download: true,
        print: true
      }
    },
    editorConfig: {
      mode: 'edit',
      lang: 'pt-BR',
      callbackUrl,
      user: {
        id: String(req.usuario!.id),
        name: req.usuario!.nome
      },
      customization: {
        autosave: true,
        forcesave: true
      }
    }
  };

  const token = jwt.sign(config, ONLYOFFICE_JWT_SECRET, { expiresIn: '20m' });

  return res.json({
    documentServerUrl: ONLYOFFICE_DOCUMENT_SERVER_URL,
    config,
    token
  });
}

export async function obterEstruturaDocumentoArquivo(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const documentoEmpresaId = Number(req.params.id);
  const arquivoId = Number(req.params.arquivoId);

  if (Number.isNaN(documentoEmpresaId) || Number.isNaN(arquivoId)) {
    throw new AppError('ID inválido', 400);
  }

  const arquivo = await obterDocumentoArquivoPorIdService(documentoEmpresaId, arquivoId, tenantId);
  if (!arquivo) {
    throw new AppError('Arquivo não encontrado', 404);
  }

  const ext = path.extname(arquivo.nome_arquivo).toLowerCase();
  if (ext !== '.docx') {
    throw new AppError('Estrutura disponível apenas para arquivos .docx', 400);
  }

  const localPath = path.resolve(__dirname, '..', '..', arquivo.caminho_arquivo.replace(/^\//, ''));
  if (!fs.existsSync(localPath)) {
    throw new AppError('Arquivo físico não encontrado', 404);
  }

  const estrutura = extrairEstruturaDocx(localPath);

  return res.json({
    arquivo_id: arquivo.id,
    nome_arquivo: arquivo.nome_arquivo,
    hash_arquivo: arquivo.hash_arquivo ?? null,
    ...estrutura
  });
}

export async function downloadArquivoOnlyoffice(req: Request, res: Response) {
  const documentoEmpresaId = Number(req.params.id);
  const arquivoId = Number(req.params.arquivoId);
  const token = String(req.query.token || '');

  if (!token || Number.isNaN(documentoEmpresaId) || Number.isNaN(arquivoId)) {
    throw new AppError('Parâmetros inválidos', 400);
  }

  let payload: any;
  try {
    payload = jwt.verify(token, ONLYOFFICE_JWT_SECRET);
  } catch (_err) {
    throw new AppError('Token inválido', 401);
  }

  if (
    payload?.type !== 'onlyoffice-download' ||
    payload?.documentoEmpresaId !== documentoEmpresaId ||
    payload?.arquivoId !== arquivoId
  ) {
    throw new AppError('Token inválido', 401);
  }

  const tenantId = Number(payload.tenantId);
  const arquivo = await obterDocumentoArquivoPorIdService(documentoEmpresaId, arquivoId, tenantId);
  if (!arquivo) {
    throw new AppError('Arquivo não encontrado', 404);
  }

  const localPath = path.resolve(__dirname, '..', '..', arquivo.caminho_arquivo.replace(/^\//, ''));
  if (!fs.existsSync(localPath)) {
    throw new AppError('Arquivo físico não encontrado', 404);
  }

  return res.sendFile(localPath);
}

export async function callbackOnlyofficeDocumento(req: Request, res: Response) {
  const documentoEmpresaId = Number(req.params.id);
  const arquivoId = Number(req.params.arquivoId);
  const token = String(req.query.token || '');

  if (!token || Number.isNaN(documentoEmpresaId) || Number.isNaN(arquivoId)) {
    return res.status(200).json({ error: 1 });
  }

  let payload: any;
  try {
    payload = jwt.verify(token, ONLYOFFICE_JWT_SECRET);
  } catch (_err) {
    return res.status(200).json({ error: 1 });
  }

  if (
    payload?.type !== 'onlyoffice-callback' ||
    payload?.documentoEmpresaId !== documentoEmpresaId ||
    payload?.arquivoId !== arquivoId
  ) {
    return res.status(200).json({ error: 1 });
  }

  const tenantId = Number(payload.tenantId);
  const status = Number(req.body?.status);
  const fileUrl = req.body?.url;

  if (![2, 6].includes(status) || !fileUrl) {
    return res.status(200).json({ error: 0 });
  }

  const arquivo = await obterDocumentoArquivoPorIdService(documentoEmpresaId, arquivoId, tenantId);
  if (!arquivo) {
    return res.status(200).json({ error: 1 });
  }

  const localPath = path.resolve(__dirname, '..', '..', arquivo.caminho_arquivo.replace(/^\//, ''));

  const response = await fetch(fileUrl);
  if (!response.ok) {
    return res.status(200).json({ error: 1 });
  }

  const arrayBuffer = await response.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);

  fs.writeFileSync(localPath, fileBuffer);
  const hashArquivo = crypto.createHash('sha256').update(fileBuffer).digest('hex');
  await atualizarHashDocumentoArquivoService(
    documentoEmpresaId,
    arquivoId,
    hashArquivo,
    tenantId
  );

  return res.status(200).json({ error: 0 });
}

export async function listarDocumentosPublicadosVencidos(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const dados = await listarDocumentosPublicadosVencidosService(tenantId);
  return res.json(dados);
}

export async function listarDocumentosPublicadosVencendo30Dias(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const dados = await listarDocumentosPublicadosVencendo30DiasService(tenantId);
  return res.json(dados);
}

export async function listarDocumentosNaoPublicadosAtivos(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const dados = await listarDocumentosNaoPublicadosAtivosService(tenantId);
  return res.json(dados);
}

export async function listarHistoricoArquivado(req: AuthRequest, res: Response) {
  const tenantId = req.usuario!.tenantId;
  const dados = await listarHistoricoArquivadoService(tenantId);
  return res.json(dados);
}
