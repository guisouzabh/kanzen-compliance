-- Migration: tabelas faltantes em producao
-- 2026-06-18 - seguro para rodar em prod existente

USE `vanttagem`;

-- rlk.documentos_empresa_revisoes definição

CREATE TABLE IF NOT EXISTS `documentos_empresa_revisoes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_empresa_id` int(11) NOT NULL,
  `versao` int(11) NOT NULL,
  `status` enum('RASCUNHO','PUBLICADO') NOT NULL DEFAULT 'RASCUNHO',
  `titulo_versao` varchar(255) DEFAULT NULL,
  `criado_por_usuario_id` int(11) DEFAULT NULL,
  `publicado_por_usuario_id` int(11) DEFAULT NULL,
  `criado_em` timestamp NULL DEFAULT current_timestamp(),
  `atualizado_em` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `publicado_em` datetime DEFAULT NULL,
  `rascunho_unico` tinyint(4) GENERATED ALWAYS AS (case when `status` = 'RASCUNHO' then 1 else NULL end) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_docrev_versao` (`tenant_id`,`documento_empresa_id`,`versao`),
  UNIQUE KEY `uk_docrev_rascunho_unico` (`tenant_id`,`documento_empresa_id`,`rascunho_unico`),
  KEY `idx_docrev_docemp_status` (`tenant_id`,`documento_empresa_id`,`status`),
  KEY `idx_docrev_docemp_versao` (`tenant_id`,`documento_empresa_id`,`versao`),
  KEY `fk_docrev_docemp` (`documento_empresa_id`),
  CONSTRAINT `fk_docrev_docemp` FOREIGN KEY (`documento_empresa_id`) REFERENCES `documentos_empresa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- rlk.password_reset_codes definição

CREATE TABLE IF NOT EXISTS `password_reset_codes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) NOT NULL,
  `codigo_hash` char(64) NOT NULL,
  `expira_em` datetime NOT NULL,
  `tentativas` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `criado_em` timestamp NOT NULL DEFAULT current_timestamp(),
  `usado_em` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_password_reset_usuario_ativo` (`usuario_id`,`usado_em`),
  KEY `idx_password_reset_expiracao` (`expira_em`),
  CONSTRAINT `fk_password_reset_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed
INSERT INTO requisito_base (id, titulo, descricao)
VALUES (1, 'Geral', 'Base padrão para requisitos sem categorização específica')
ON DUPLICATE KEY UPDATE titulo = VALUES(titulo);