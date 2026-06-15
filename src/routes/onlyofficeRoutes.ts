import { Router } from 'express';
import {
  callbackOnlyofficeDocumento,
  downloadArquivoOnlyoffice
} from '../controllers/documentoEmpresaController';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get(
  '/onlyoffice/documentos-empresa/:id/arquivos/:arquivoId/download',
  asyncHandler(downloadArquivoOnlyoffice)
);

router.post(
  '/onlyoffice/documentos-empresa/:id/arquivos/:arquivoId/callback',
  asyncHandler(callbackOnlyofficeDocumento)
);

export default router;
