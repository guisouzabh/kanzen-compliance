import { Router } from 'express';
import fs from 'fs';
import multer, { MulterError } from 'multer';
import path from 'path';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../errors/AppError';
import { authMiddleware, AuthRequest } from '../middleware/authMiddleware';
import {
  listarDocumentosEmpresa,
  criarDocumentoEmpresa,
  obterDocumentoEmpresa,
  atualizarDocumentoEmpresa,
  deletarDocumentoEmpresa,
  listarDocumentosArquivos,
  criarDocumentoArquivo,
  criarRevisaoDocumentoArquivo,
  atualizarStatusDocumentoArquivo,
  publicarDocumentoArquivo,
  deletarDocumentoArquivo,
  uploadDocumentoRegulatorioWord,
  criarDocumentoHtmlTiptap,
  uploadImagemDocumentoHtml,
  obterOnlyofficeEditConfig,
  obterEstruturaDocumentoArquivo,
  downloadArquivoOnlyoffice,
  callbackOnlyofficeDocumento,
  listarDocumentosPublicadosVencidos,
  listarDocumentosPublicadosVencendo30Dias,
  listarDocumentosNaoPublicadosAtivos,
  listarHistoricoArquivado
} from '../controllers/documentoEmpresaController';

const router = Router();
const arquivosRoot = path.resolve(__dirname, '..', '..', 'arquivos-s3');
const maxWordFileSize = 10 * 1024 * 1024; // 10MB
const maxImageFileSize = 5 * 1024 * 1024; // 5MB

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

const wordStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const tenantId = (req as AuthRequest).usuario?.tenantId || 'public';
    const documentoEmpresaId = Number(req.params.id) || 'documento';
    const targetDir = path.join(
      arquivosRoot,
      'documentos-regulatorios',
      String(tenantId),
      String(documentoEmpresaId)
    );
    ensureDir(targetDir);
    cb(null, targetDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '_');
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}-${baseName}${ext}`);
  }
});

const uploadWord = multer({
  storage: wordStorage,
  limits: { fileSize: maxWordFileSize },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!['.doc', '.docx'].includes(ext)) {
      return cb(new AppError('Apenas arquivos Word (.doc, .docx) são permitidos', 400));
    }
    cb(null, true);
  }
});

const imageStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const tenantId = (req as AuthRequest).usuario?.tenantId || 'public';
    const documentoEmpresaId = Number(req.params.id) || 'documento';
    const targetDir = path.join(
      arquivosRoot,
      'documentos-regulatorios',
      String(tenantId),
      String(documentoEmpresaId),
      'imagens'
    );
    ensureDir(targetDir);
    cb(null, targetDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const baseName = path.basename(file.originalname || 'imagem', ext).replace(/[^a-zA-Z0-9-_]/g, '_');
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}-${baseName}${ext}`);
  }
});

const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: maxImageFileSize },
  fileFilter: (_req, file, cb) => {
    if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.mimetype)) {
      return cb(new AppError('Apenas imagens PNG, JPG, GIF ou WEBP são permitidas', 400));
    }
    cb(null, true);
  }
});

router.get(
  '/onlyoffice/documentos-empresa/:id/arquivos/:arquivoId/download',
  asyncHandler(downloadArquivoOnlyoffice)
);
router.post(
  '/onlyoffice/documentos-empresa/:id/arquivos/:arquivoId/callback',
  asyncHandler(callbackOnlyofficeDocumento)
);

router.use(authMiddleware);

router.get('/documentos-empresa', asyncHandler(listarDocumentosEmpresa));
router.get(
  '/documentos-empresa/indicadores/vencidos-publicados',
  asyncHandler(listarDocumentosPublicadosVencidos)
);
router.get(
  '/documentos-empresa/indicadores/vencendo-30-dias-publicados',
  asyncHandler(listarDocumentosPublicadosVencendo30Dias)
);
router.get(
  '/documentos-empresa/indicadores/nao-publicados-ativos',
  asyncHandler(listarDocumentosNaoPublicadosAtivos)
);
router.get(
  '/documentos-empresa/indicadores/historico-arquivado',
  asyncHandler(listarHistoricoArquivado)
);
router.post('/documentos-empresa', asyncHandler(criarDocumentoEmpresa));
router.get('/documentos-empresa/:id', asyncHandler(obterDocumentoEmpresa));
router.put('/documentos-empresa/:id', asyncHandler(atualizarDocumentoEmpresa));
router.delete('/documentos-empresa/:id', asyncHandler(deletarDocumentoEmpresa));

router.get('/documentos-empresa/:id/arquivos', asyncHandler(listarDocumentosArquivos));
router.get(
  '/documentos-empresa/:id/arquivos/:arquivoId/onlyoffice-config',
  asyncHandler(obterOnlyofficeEditConfig)
);
router.get(
  '/documentos-empresa/:id/arquivos/:arquivoId/estrutura',
  asyncHandler(obterEstruturaDocumentoArquivo)
);
router.post('/documentos-empresa/:id/arquivos', asyncHandler(criarDocumentoArquivo));
router.post('/documentos-empresa/:id/arquivos/criar-revisao', asyncHandler(criarRevisaoDocumentoArquivo));
router.patch(
  '/documentos-empresa/:id/arquivos/:arquivoId/status',
  asyncHandler(atualizarStatusDocumentoArquivo)
);
router.post(
  '/documentos-empresa/:id/arquivos/:arquivoId/publicar',
  asyncHandler(publicarDocumentoArquivo)
);
router.post(
  '/documentos-empresa/:id/arquivos/upload-word',
  (req, res, next) => {
    uploadWord.single('file')(req, res, (err: any) => {
      if (!err) return next();

      if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError('Arquivo excede 10MB', 400));
        }
        return next(new AppError(err.message, 400));
      }

      return next(err);
    });
  },
  asyncHandler(uploadDocumentoRegulatorioWord)
);
router.post('/documentos-empresa/:id/arquivos/html', asyncHandler(criarDocumentoHtmlTiptap));
router.post(
  '/documentos-empresa/:id/arquivos/html/imagens',
  (req, res, next) => {
    uploadImage.single('file')(req, res, (err: any) => {
      if (!err) return next();

      if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError('Imagem excede 5MB', 400));
        }
        return next(new AppError(err.message, 400));
      }

      return next(err);
    });
  },
  asyncHandler(uploadImagemDocumentoHtml)
);
router.delete('/documentos-empresa/:id/arquivos/:arquivoId', asyncHandler(deletarDocumentoArquivo));

export default router;
