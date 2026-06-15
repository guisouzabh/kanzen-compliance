ALTER TABLE `documentos_arquivos`
  ADD COLUMN `titulo_versao` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `versao`,
  ADD COLUMN `resumo_alteracoes` text COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `titulo_versao`;
