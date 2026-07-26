-- rlk.categorias_dados_pessoais definição

CREATE TABLE `categorias_dados_pessoais` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cat_dado_tenant_nome` (`tenant_id`,`nome`),
  KEY `idx_cat_dado_tenant` (`tenant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.classificacoes definição

CREATE TABLE `classificacoes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_classificacoes_tenant` (`tenant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.diagnostico_leads definição

CREATE TABLE `diagnostico_leads` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL DEFAULT 1,
  `nome` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `celular` varchar(50) DEFAULT NULL,
  `empresa` varchar(255) NOT NULL,
  `ramo` varchar(255) DEFAULT NULL,
  `num_funcionarios` varchar(50) DEFAULT NULL,
  `cidade` varchar(255) DEFAULT NULL,
  `estado` varchar(100) DEFAULT NULL,
  `nota_geral` decimal(5,1) DEFAULT NULL,
  `resultado_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- rlk.email_queue definição

CREATE TABLE `email_queue` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `destinatario_email` varchar(255) NOT NULL,
  `destinatario_nome` varchar(255) DEFAULT NULL,
  `assunto` varchar(500) NOT NULL,
  `corpo_html` longtext NOT NULL,
  `tipo` varchar(50) NOT NULL,
  `referencia_tipo` varchar(50) DEFAULT NULL,
  `referencia_id` int(11) DEFAULT NULL,
  `status` enum('PENDENTE','ENVIADO','ERRO') NOT NULL DEFAULT 'PENDENTE',
  `tentativas` tinyint(4) NOT NULL DEFAULT 0,
  `erro_mensagem` text DEFAULT NULL,
  `agendado_para` datetime DEFAULT NULL,
  `enviado_em` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_email_status` (`status`),
  KEY `idx_email_tenant` (`tenant_id`),
  KEY `idx_email_agendado` (`agendado_para`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.inventario_dados_novo definição

CREATE TABLE `inventario_dados_novo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `categoria_id` int(11) DEFAULT NULL,
  `categoria` varchar(255) NOT NULL,
  `dado_tratado` text NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_inv_tenant` (`tenant_id`),
  KEY `idx_inv_categoria` (`categoria`),
  KEY `fk_inv_cat_dado` (`categoria_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.parametros_maturidade definição

CREATE TABLE `parametros_maturidade` (
  `id` tinyint(4) NOT NULL,
  `nome` varchar(50) NOT NULL,
  `descricao` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.requisito_base definição

CREATE TABLE `requisito_base` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.status_lgpd definição

CREATE TABLE `status_lgpd` (
  `id` tinyint(4) NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.tenant_tags definição

CREATE TABLE `tenant_tags` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `entity_type` varchar(50) NOT NULL DEFAULT 'REQUISITO',
  `entity_id` int(11) NOT NULL,
  `tag` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_tags_tenant` (`tenant_id`),
  KEY `idx_tags_entity` (`entity_type`,`entity_id`)
) ENGINE=InnoDB AUTO_INCREMENT=231 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.tenants definição

CREATE TABLE `tenants` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) NOT NULL,
  `criado_em` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.termometro_sancoes_administrativas definição

CREATE TABLE `termometro_sancoes_administrativas` (
  `id` tinyint(4) NOT NULL,
  `nome` varchar(50) NOT NULL,
  `sancao` varchar(100) NOT NULL,
  `descricao` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.dm_escopo definição

CREATE TABLE `dm_escopo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `nome` varchar(100) NOT NULL,
  `descricao` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dm_escopo_tenant_nome` (`tenant_id`,`nome`),
  KEY `idx_dm_escopo_tenant` (`tenant_id`),
  CONSTRAINT `fk_dm_escopo_tenant` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documentos_regulatorios definição

CREATE TABLE `documentos_regulatorios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `classificacao_id` int(11) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `sigla` varchar(50) DEFAULT NULL,
  `descricao` text NOT NULL,
  `base_legal` varchar(255) DEFAULT NULL,
  `orgao_emissor` varchar(255) DEFAULT NULL,
  `obrigatoriedade` enum('OBRIGATORIO','CONDICIONAL') NOT NULL,
  `periodicidade` enum('UNICO','ANUAL','BIENAL','TRIENAL','QUINQUENAL','EVENTUAL') NOT NULL,
  `exige_responsavel_tecnico` tinyint(1) DEFAULT 0,
  `exige_assinatura` tinyint(1) DEFAULT 0,
  `exige_validade` tinyint(1) DEFAULT 1,
  `ativo` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_doc_reg_tenant` (`tenant_id`),
  KEY `idx_doc_reg_classificacao` (`classificacao_id`),
  CONSTRAINT `fk_doc_reg_classificacao` FOREIGN KEY (`classificacao_id`) REFERENCES `classificacoes` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.empresas definição

CREATE TABLE `empresas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL DEFAULT 1,
  `nome` varchar(150) NOT NULL,
  `cnpj` varchar(18) NOT NULL,
  `matriz_ou_filial` enum('MATRIZ','FILIAL') NOT NULL,
  `razao_social` varchar(200) NOT NULL,
  `cep` varchar(10) DEFAULT NULL,
  `endereco` varchar(255) DEFAULT NULL,
  `cidade` varchar(100) DEFAULT NULL,
  `estado` varchar(2) DEFAULT NULL,
  `logo_url` varchar(500) DEFAULT NULL,
  `parametro_maturidade` tinyint(4) NOT NULL DEFAULT 0,
  `termometro_sancoes_id` tinyint(4) NOT NULL DEFAULT 0,
  `onboarding_status` enum('PENDENTE','EM_ANDAMENTO','CONCLUIDO') NOT NULL DEFAULT 'PENDENTE',
  PRIMARY KEY (`id`),
  KEY `fk_empresas_tenants` (`tenant_id`),
  KEY `fk_empresas_parametro_maturidade` (`parametro_maturidade`),
  KEY `fk_empresas_termometro_sancoes` (`termometro_sancoes_id`),
  CONSTRAINT `fk_empresas_parametro_maturidade` FOREIGN KEY (`parametro_maturidade`) REFERENCES `parametros_maturidade` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_empresas_tenants` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`),
  CONSTRAINT `fk_empresas_termometro_sancoes` FOREIGN KEY (`termometro_sancoes_id`) REFERENCES `termometro_sancoes_administrativas` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.empresa_onboarding definição

CREATE TABLE `empresa_onboarding` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `etapa_atual` varchar(50) NOT NULL DEFAULT 'welcome',
  `respostas` json DEFAULT NULL,
  `concluido_em` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_onboarding_empresa` (`tenant_id`,`empresa_id`),
  KEY `fk_onboarding_empresa` (`empresa_id`),
  CONSTRAINT `fk_onboarding_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.processos definição

CREATE TABLE `processos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_processo_tenant` (`tenant_id`),
  KEY `fk_processo_parent` (`parent_id`),
  CONSTRAINT `fk_processo_parent` FOREIGN KEY (`parent_id`) REFERENCES `processos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=48 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.requisitos definição

CREATE TABLE `requisitos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `requisito_base_id` int(11) NOT NULL DEFAULT 1,
  `tenant_id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `descricao` text NOT NULL,
  `tipo` enum('LEGAL','INTERNO','EXTERNO') NOT NULL,
  `status` enum('CONFORME','NAO_CONFORME','EM_ANALISE','SEM_ANALISE','EM_REANALISE') NOT NULL,
  `origem` enum('MUNICIPAL','ESTADUAL','FEDERAL') NOT NULL,
  `modo` enum('ATIVO','RASCUNHO') NOT NULL DEFAULT 'RASCUNHO',
  `criticidade` tinyint(4) NOT NULL DEFAULT 3,
  `prioridade` tinyint(4) NOT NULL DEFAULT 3,
  `classificacao_id` int(11) DEFAULT NULL,
  `area_responsavel_id` int(11) DEFAULT NULL,
  `usuario_responsavel_id` int(11) DEFAULT NULL,
  `data_limite_conformidade` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_requisitos_tenant` (`tenant_id`),
  KEY `fk_requisito_classificacao` (`classificacao_id`),
  KEY `fk_requisitos_base` (`requisito_base_id`),
  CONSTRAINT `fk_requisito_classificacao` FOREIGN KEY (`classificacao_id`) REFERENCES `classificacoes` (`id`),
  CONSTRAINT `fk_requisitos_base` FOREIGN KEY (`requisito_base_id`) REFERENCES `requisito_base` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=207 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.unidades definição

CREATE TABLE `unidades` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `descricao` text DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_unidades_tenant` (`tenant_id`),
  KEY `fk_unidades_empresa` (`empresa_id`),
  KEY `idx_unidades_ativo` (`tenant_id`,`ativo`),
  CONSTRAINT `fk_unidades_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.areas definição

CREATE TABLE `areas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) DEFAULT NULL,
  `unidade_id` int(11) NOT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `nome` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_areas_tenant` (`tenant_id`),
  KEY `idx_areas_parent` (`parent_id`),
  KEY `fk_area_empresa` (`empresa_id`),
  KEY `idx_areas_unidade` (`unidade_id`),
  KEY `idx_areas_ativo` (`tenant_id`,`ativo`),
  CONSTRAINT `fk_area_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_area_parent` FOREIGN KEY (`parent_id`) REFERENCES `areas` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_areas_unidade` FOREIGN KEY (`unidade_id`) REFERENCES `unidades` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.comites definição

CREATE TABLE `comites` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `descricao` text DEFAULT NULL,
  `status` enum('ATIVO','INATIVO') NOT NULL DEFAULT 'ATIVO',
  `tipo` enum('COMITE','DPO') NOT NULL DEFAULT 'COMITE',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_comites_tenant_empresa_nome` (`tenant_id`,`empresa_id`,`nome`),
  KEY `idx_comites_tenant` (`tenant_id`),
  KEY `idx_comites_tenant_tipo` (`tenant_id`,`tipo`),
  KEY `idx_comites_empresa` (`empresa_id`),
  CONSTRAINT `fk_comites_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.diagnostico_modelos definição

CREATE TABLE `diagnostico_modelos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `descricao` text DEFAULT NULL,
  `dm_escopo_id` int(11) NOT NULL,
  `versao` int(11) NOT NULL DEFAULT 1,
  `ativo` tinyint(4) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_lgpd_diag_modelo_tenant` (`tenant_id`),
  KEY `idx_lgpd_diag_modelo_ativo` (`tenant_id`,`ativo`),
  KEY `fk_diagnostico_modelos_escopo` (`dm_escopo_id`),
  CONSTRAINT `fk_diagnostico_modelos_escopo` FOREIGN KEY (`dm_escopo_id`) REFERENCES `dm_escopo` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.diagnostico_perguntas definição

CREATE TABLE `diagnostico_perguntas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `modelo_id` int(11) NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `dominio` varchar(100) NOT NULL,
  `macro_dominio` varchar(100) NOT NULL DEFAULT '',
  `pergunta` text NOT NULL,
  `opcao_0` varchar(255) NOT NULL,
  `opcao_1` varchar(255) NOT NULL,
  `opcao_2` varchar(255) NOT NULL,
  `opcao_3` varchar(255) NOT NULL,
  `peso` tinyint(4) NOT NULL DEFAULT 1,
  `ordem` int(11) NOT NULL DEFAULT 0,
  `ativo` tinyint(4) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_lgpd_diag_perguntas_tenant` (`tenant_id`),
  KEY `idx_lgpd_diag_perguntas_modelo` (`modelo_id`),
  KEY `idx_lgpd_diag_perguntas_dominio` (`dominio`),
  CONSTRAINT `fk_lgpd_diag_perguntas_modelo` FOREIGN KEY (`modelo_id`) REFERENCES `diagnostico_modelos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=101 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documento_modelo_secao definição

CREATE TABLE `documento_modelo_secao` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_regulatorio_id` int(11) NOT NULL,
  `chave` varchar(80) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `ordem` int(11) NOT NULL DEFAULT 1,
  `obrigatoria` tinyint(1) NOT NULL DEFAULT 1,
  `tipo_input` enum('RICH_TEXT','TEXT','JSON') NOT NULL DEFAULT 'RICH_TEXT',
  `schema_json` longtext DEFAULT NULL,
  `template_html` longtext DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_modelo_secao` (`tenant_id`,`documento_regulatorio_id`,`chave`),
  KEY `idx_modelo_doc` (`tenant_id`,`documento_regulatorio_id`,`ordem`),
  KEY `fk_modelo_secao_docreg` (`documento_regulatorio_id`),
  CONSTRAINT `fk_modelo_secao_docreg` FOREIGN KEY (`documento_regulatorio_id`) REFERENCES `documentos_regulatorios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=168 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documento_modelo_secao_links definição

CREATE TABLE `documento_modelo_secao_links` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `modelo_secao_id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `url` varchar(500) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_mslink_tenant` (`tenant_id`),
  KEY `idx_mslink_modelo` (`modelo_secao_id`),
  CONSTRAINT `fk_mslink_modelo` FOREIGN KEY (`modelo_secao_id`) REFERENCES `documento_modelo_secao` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documento_requisito definição

CREATE TABLE `documento_requisito` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_id` int(11) NOT NULL,
  `requisito_id` int(11) NOT NULL,
  `obrigatorio` tinyint(1) NOT NULL DEFAULT 1,
  `cobre_parcial` tinyint(1) NOT NULL DEFAULT 0,
  `prioridade` int(11) NOT NULL DEFAULT 1,
  `observacao` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_doc_req` (`tenant_id`,`documento_id`,`requisito_id`),
  KEY `idx_docreq_doc` (`tenant_id`,`documento_id`),
  KEY `idx_docreq_req` (`tenant_id`,`requisito_id`),
  KEY `fk_docreq_doc` (`documento_id`),
  KEY `fk_docreq_req` (`requisito_id`),
  CONSTRAINT `fk_docreq_doc` FOREIGN KEY (`documento_id`) REFERENCES `documentos_regulatorios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_docreq_req` FOREIGN KEY (`requisito_id`) REFERENCES `requisitos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documentos_empresa definição

CREATE TABLE `documentos_empresa` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `documento_regulatorio_id` int(11) NOT NULL,
  `status` enum('NAO_APLICAVEL','PENDENTE','EM_ELABORACAO','VIGENTE','VENCIDO') NOT NULL DEFAULT 'PENDENTE',
  `data_emissao` date DEFAULT NULL,
  `data_validade` date DEFAULT NULL,
  `responsavel_area_id` int(11) DEFAULT NULL,
  `usuario_responsavel_id` int(11) DEFAULT NULL,
  `responsavel_tecnico` varchar(255) DEFAULT NULL,
  `observacoes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_doc_empresa` (`tenant_id`,`empresa_id`,`documento_regulatorio_id`),
  KEY `idx_docemp_tenant` (`tenant_id`),
  KEY `idx_docemp_doc` (`documento_regulatorio_id`),
  KEY `idx_docemp_status` (`status`),
  KEY `idx_docemp_validade` (`data_validade`),
  CONSTRAINT `fk_docemp_docreg` FOREIGN KEY (`documento_regulatorio_id`) REFERENCES `documentos_regulatorios` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documentos_empresa_revisoes definição

CREATE TABLE `documentos_empresa_revisoes` (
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


-- rlk.inventario_dados definição

CREATE TABLE `inventario_dados` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `categoria_id` int(11) DEFAULT NULL,
  `categoria` varchar(255) NOT NULL,
  `dado_tratado` text NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `dados_sensiveis` tinyint(1) NOT NULL DEFAULT 0,
  `dados_menor` tinyint(1) NOT NULL DEFAULT 0,
  `tempo_armazenamento` varchar(255) DEFAULT NULL,
  `local_armazenamento` varchar(255) DEFAULT NULL,
  `processo_id` int(11) DEFAULT NULL,
  `quantidade_existente` int(11) DEFAULT NULL,
  `quantidade_inserida_mes` int(11) DEFAULT NULL,
  `quantidade_tratada_mes` int(11) DEFAULT NULL,
  `principal_agente` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_inv_tenant` (`tenant_id`),
  KEY `idx_inv_categoria` (`categoria`),
  KEY `fk_inv_cat_dado` (`categoria_id`),
  KEY `fk_inv_processo` (`processo_id`),
  CONSTRAINT `fk_inv_cat_dado` FOREIGN KEY (`categoria_id`) REFERENCES `categorias_dados_pessoais` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_inv_processo` FOREIGN KEY (`processo_id`) REFERENCES `processos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.requisito_checkins definição

CREATE TABLE `requisito_checkins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `requisito_id` int(11) NOT NULL,
  `descricao` text NOT NULL,
  `data` datetime NOT NULL,
  `responsavel` varchar(255) NOT NULL,
  `anexo` varchar(255) DEFAULT NULL,
  `status` enum('CONFORME','NAO_CONFORME','EM_ANALISE','SEM_ANALISE','EM_REANALISE') NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_checkin_tenant` (`tenant_id`),
  KEY `fk_checkin_requisito` (`requisito_id`),
  CONSTRAINT `fk_checkin_requisito` FOREIGN KEY (`requisito_id`) REFERENCES `requisitos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.requisito_outras_areas definição

CREATE TABLE `requisito_outras_areas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `requisito_id` int(11) NOT NULL,
  `area_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_outras_areas_tenant` (`tenant_id`),
  KEY `fk_outras_area_requisito` (`requisito_id`),
  KEY `fk_outras_area_area` (`area_id`),
  CONSTRAINT `fk_outras_area_area` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_outras_area_requisito` FOREIGN KEY (`requisito_id`) REFERENCES `requisitos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.subareas definição

CREATE TABLE `subareas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `area_id` int(11) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `descricao` text DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_subareas_tenant` (`tenant_id`),
  KEY `fk_subareas_area` (`area_id`),
  KEY `idx_subareas_ativo` (`tenant_id`,`ativo`),
  CONSTRAINT `fk_subareas_area` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.usuarios definição

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL DEFAULT 1,
  `nome` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `foto_url` varchar(500) DEFAULT NULL,
  `criado_em` timestamp NULL DEFAULT current_timestamp(),
  `empresa_id` int(11) DEFAULT NULL,
  `area_id` int(11) DEFAULT NULL,
  `role` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `fk_usuarios_tenants` (`tenant_id`),
  KEY `idx_usuario_empresa` (`empresa_id`),
  KEY `idx_usuario_area` (`area_id`),
  CONSTRAINT `fk_usuario_area` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_usuario_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_usuarios_tenants` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.usuario_empresas definição
-- Vínculo N:N usuário<->empresa. `usuarios.empresa_id` representa a empresa ativa/selecionada do usuário.

CREATE TABLE `usuario_empresas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_usuario_empresa` (`usuario_id`,`empresa_id`),
  KEY `idx_usuario_empresas_tenant` (`tenant_id`),
  KEY `fk_usuario_empresas_empresa` (`empresa_id`),
  CONSTRAINT `fk_usuario_empresas_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_usuario_empresas_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.area_empresas definição

CREATE TABLE `area_empresas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `area_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_area_empresa` (`tenant_id`,`area_id`,`empresa_id`),
  KEY `idx_area_empresas_tenant` (`tenant_id`),
  KEY `fk_area_empresas_area` (`area_id`),
  KEY `fk_area_empresas_empresa` (`empresa_id`),
  CONSTRAINT `fk_area_empresas_area` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_area_empresas_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.avaliacao_risco definição

CREATE TABLE `avaliacao_risco` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `inventario_id` int(11) NOT NULL,
  `probabilidade` tinyint(4) NOT NULL COMMENT '0=Raro,1=Improvavel,2=Possivel,3=Provavel,4=Quase_certo',
  `impacto` tinyint(4) NOT NULL COMMENT '0=Insignificante,1=Menor,2=Moderado,3=Maior,4=Catastrofico',
  `nivel_risco` enum('BAIXO','MEDIO','ALTO','CRITICO') NOT NULL,
  `justificativa` text NOT NULL,
  `medidas_mitigatorias` text NOT NULL,
  `responsavel_risco` varchar(255) NOT NULL,
  `avaliado_por_usuario_id` int(11) DEFAULT NULL,
  `versao` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_avaliacao_risco_inventario` (`tenant_id`,`inventario_id`),
  KEY `idx_avaliacao_risco_tenant` (`tenant_id`),
  KEY `idx_avaliacao_risco_nivel` (`tenant_id`,`nivel_risco`),
  KEY `fk_avaliacao_risco_inventario` (`inventario_id`),
  KEY `fk_avaliacao_risco_usuario` (`avaliado_por_usuario_id`),
  CONSTRAINT `fk_avaliacao_risco_inventario` FOREIGN KEY (`inventario_id`) REFERENCES `inventario_dados` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_avaliacao_risco_usuario` FOREIGN KEY (`avaliado_por_usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.colaboradores definição

CREATE TABLE `colaboradores` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `usuario_id` int(11) DEFAULT NULL,
  `nome` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `cpf` varchar(20) DEFAULT NULL,
  `data_nascimento` date DEFAULT NULL,
  `identificador` varchar(100) DEFAULT NULL,
  `cargo` varchar(150) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_colab_email` (`tenant_id`,`empresa_id`,`email`),
  KEY `fk_colabs_empresa` (`empresa_id`),
  KEY `fk_colabs_usuario` (`usuario_id`),
  KEY `idx_colabs_tenant` (`tenant_id`),
  KEY `idx_colabs_empresa` (`tenant_id`,`empresa_id`),
  CONSTRAINT `fk_colabs_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `fk_colabs_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.comite_membros definição

CREATE TABLE `comite_membros` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `comite_id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `papel` enum('PRESIDENTE','SECRETARIO','MEMBRO') NOT NULL DEFAULT 'MEMBRO',
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_comite_membros_unico` (`tenant_id`,`comite_id`,`usuario_id`),
  KEY `idx_comite_membros_tenant` (`tenant_id`),
  KEY `idx_comite_membros_comite` (`comite_id`),
  KEY `idx_comite_membros_usuario` (`usuario_id`),
  CONSTRAINT `fk_comite_membros_comite` FOREIGN KEY (`comite_id`) REFERENCES `comites` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comite_membros_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.diagnostico_execucoes definição

CREATE TABLE `diagnostico_execucoes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `modelo_id` int(11) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'RASCUNHO',
  `nota_geral` decimal(5,2) NOT NULL DEFAULT 0.00,
  `total_peso` int(11) NOT NULL DEFAULT 0,
  `max_pontos` int(11) NOT NULL DEFAULT 0,
  `pontos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `criado_por_usuario_id` int(11) DEFAULT NULL,
  `atualizado_por_usuario_id` int(11) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_lgpd_diag_exec_tenant` (`tenant_id`),
  KEY `idx_lgpd_diag_exec_empresa` (`empresa_id`),
  KEY `idx_lgpd_diag_exec_modelo` (`modelo_id`),
  KEY `fk_lgpd_diag_exec_criado_por` (`criado_por_usuario_id`),
  KEY `fk_lgpd_diag_exec_atualizado_por` (`atualizado_por_usuario_id`),
  CONSTRAINT `fk_lgpd_diag_exec_atualizado_por` FOREIGN KEY (`atualizado_por_usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_lgpd_diag_exec_criado_por` FOREIGN KEY (`criado_por_usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_lgpd_diag_exec_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lgpd_diag_exec_modelo` FOREIGN KEY (`modelo_id`) REFERENCES `diagnostico_modelos` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.diagnostico_respostas definição

CREATE TABLE `diagnostico_respostas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `execucao_id` int(11) NOT NULL,
  `pergunta_id` int(11) NOT NULL,
  `dominio` varchar(100) NOT NULL,
  `macro_dominio` varchar(100) DEFAULT NULL,
  `opcao` tinyint(4) NOT NULL,
  `valor` tinyint(4) NOT NULL,
  `peso` tinyint(4) NOT NULL,
  `observacoes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lgpd_diag_resposta` (`execucao_id`,`pergunta_id`),
  KEY `idx_lgpd_diag_resposta_tenant` (`tenant_id`),
  KEY `idx_lgpd_diag_resposta_exec` (`execucao_id`),
  KEY `fk_lgpd_diag_resposta_pergunta` (`pergunta_id`),
  CONSTRAINT `fk_lgpd_diag_resposta_exec` FOREIGN KEY (`execucao_id`) REFERENCES `diagnostico_execucoes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lgpd_diag_resposta_pergunta` FOREIGN KEY (`pergunta_id`) REFERENCES `diagnostico_perguntas` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=202 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.diagnostico_resultados_dominio definição

CREATE TABLE `diagnostico_resultados_dominio` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `execucao_id` int(11) NOT NULL,
  `dominio` varchar(100) NOT NULL,
  `nota` decimal(5,2) NOT NULL DEFAULT 0.00,
  `total_peso` int(11) NOT NULL DEFAULT 0,
  `max_pontos` int(11) NOT NULL DEFAULT 0,
  `pontos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lgpd_diag_resultado` (`execucao_id`,`dominio`),
  KEY `idx_lgpd_diag_resultado_tenant` (`tenant_id`),
  KEY `idx_lgpd_diag_resultado_exec` (`execucao_id`),
  CONSTRAINT `fk_lgpd_diag_resultado_exec` FOREIGN KEY (`execucao_id`) REFERENCES `diagnostico_execucoes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=172 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.diagnostico_resultados_macro definição

CREATE TABLE `diagnostico_resultados_macro` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `execucao_id` int(11) NOT NULL,
  `macro_dominio` varchar(100) NOT NULL,
  `nota` decimal(5,2) NOT NULL DEFAULT 0.00,
  `total_peso` int(11) NOT NULL DEFAULT 0,
  `max_pontos` int(11) NOT NULL DEFAULT 0,
  `pontos` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lgpd_diag_resultado_macro` (`execucao_id`,`macro_dominio`),
  KEY `idx_lgpd_diag_resultado_macro_tenant` (`tenant_id`),
  KEY `idx_lgpd_diag_resultado_macro_exec` (`execucao_id`),
  CONSTRAINT `fk_lgpd_diag_resultado_macro_exec` FOREIGN KEY (`execucao_id`) REFERENCES `diagnostico_execucoes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documento_conteudo definição

CREATE TABLE `documento_conteudo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_empresa_id` int(11) NOT NULL,
  `versao` int(11) NOT NULL DEFAULT 1,
  `status` enum('RASCUNHO','EM_REVISAO','APROVADO','PUBLICADO') NOT NULL DEFAULT 'RASCUNHO',
  `titulo_versao` varchar(255) DEFAULT NULL,
  `html` longtext NOT NULL,
  `json_data` longtext DEFAULT NULL,
  `criado_por_usuario_id` int(11) DEFAULT NULL,
  `revisado_por_usuario_id` int(11) DEFAULT NULL,
  `aprovado_por_usuario_id` int(11) DEFAULT NULL,
  `criado_em` timestamp NULL DEFAULT current_timestamp(),
  `atualizado_em` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_docconteudo_versao` (`tenant_id`,`documento_empresa_id`,`versao`),
  KEY `idx_docconteudo_docemp` (`tenant_id`,`documento_empresa_id`),
  KEY `idx_docconteudo_status` (`tenant_id`,`status`),
  KEY `fk_docconteudo_docemp` (`documento_empresa_id`),
  CONSTRAINT `fk_docconteudo_docemp` FOREIGN KEY (`documento_empresa_id`) REFERENCES `documentos_empresa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documento_conteudo_secao definição

CREATE TABLE `documento_conteudo_secao` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_conteudo_id` int(11) NOT NULL,
  `modelo_secao_id` int(11) NOT NULL,
  `status` enum('NAO_INICIADO','EM_ANDAMENTO','CONCLUIDO') NOT NULL DEFAULT 'NAO_INICIADO',
  `conteudo_html` longtext DEFAULT NULL,
  `dados_json` longtext DEFAULT NULL,
  `checksum` varchar(64) DEFAULT NULL,
  `atualizado_por_usuario_id` int(11) DEFAULT NULL,
  `atualizado_em` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_conteudo_secao` (`tenant_id`,`documento_conteudo_id`,`modelo_secao_id`),
  KEY `idx_conteudo_secao_doc` (`tenant_id`,`documento_conteudo_id`),
  KEY `idx_conteudo_secao_status` (`tenant_id`,`status`),
  KEY `fk_conteudo_secao_conteudo` (`documento_conteudo_id`),
  KEY `fk_conteudo_secao_modelo` (`modelo_secao_id`),
  CONSTRAINT `fk_conteudo_secao_conteudo` FOREIGN KEY (`documento_conteudo_id`) REFERENCES `documento_conteudo` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_conteudo_secao_modelo` FOREIGN KEY (`modelo_secao_id`) REFERENCES `documento_modelo_secao` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documento_publicacao definição

CREATE TABLE `documento_publicacao` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_conteudo_id` int(11) NOT NULL,
  `formato` enum('PDF') NOT NULL DEFAULT 'PDF',
  `caminho_arquivo` varchar(500) NOT NULL,
  `hash_arquivo` varchar(128) DEFAULT NULL,
  `publicado_por_usuario_id` int(11) DEFAULT NULL,
  `publicado_em` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_docpub_conteudo` (`tenant_id`,`documento_conteudo_id`),
  KEY `fk_docpub_conteudo` (`documento_conteudo_id`),
  CONSTRAINT `fk_docpub_conteudo` FOREIGN KEY (`documento_conteudo_id`) REFERENCES `documento_conteudo` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documento_workflow_log definição

CREATE TABLE `documento_workflow_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_conteudo_id` int(11) NOT NULL,
  `de_status` enum('RASCUNHO','EM_REVISAO','APROVADO','PUBLICADO') DEFAULT NULL,
  `para_status` enum('RASCUNHO','EM_REVISAO','APROVADO','PUBLICADO') NOT NULL,
  `usuario_id` int(11) DEFAULT NULL,
  `comentario` varchar(500) DEFAULT NULL,
  `criado_em` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_docwf_conteudo` (`tenant_id`,`documento_conteudo_id`),
  KEY `idx_docwf_status` (`tenant_id`,`para_status`),
  KEY `fk_docwf_conteudo` (`documento_conteudo_id`),
  CONSTRAINT `fk_docwf_conteudo` FOREIGN KEY (`documento_conteudo_id`) REFERENCES `documento_conteudo` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.documentos_arquivos definição

CREATE TABLE `documentos_arquivos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `documento_empresa_id` int(11) NOT NULL,
  `documento_empresa_revisao_id` int(11) DEFAULT NULL,
  `tipo_arquivo` enum('DOCUMENTO_PRINCIPAL','LAUDO','ANEXO','COMPROVANTE','OUTRO') NOT NULL,
  `status` enum('RASCUNHO','APROVADO','REJEITADO','PUBLICADO','ARQUIVADO') NOT NULL DEFAULT 'RASCUNHO',
  `nome_arquivo` varchar(255) NOT NULL,
  `caminho_arquivo` varchar(500) NOT NULL,
  `hash_arquivo` varchar(128) DEFAULT NULL,
  `versao` varchar(50) DEFAULT NULL,
  `titulo_versao` varchar(255) DEFAULT NULL,
  `resumo_alteracoes` text DEFAULT NULL,
  `motivo_rejeicao` text DEFAULT NULL,
  `data_emissao` date DEFAULT NULL,
  `data_validade` date DEFAULT NULL,
  `aprovado_em` datetime DEFAULT NULL,
  `rejeitado_em` datetime DEFAULT NULL,
  `publicado_em` datetime DEFAULT NULL,
  `arquivado_em` datetime DEFAULT NULL,
  `data_upload` timestamp NULL DEFAULT current_timestamp(),
  `publicado_unico` tinyint(4) GENERATED ALWAYS AS (case when `status` = 'PUBLICADO' then 1 else NULL end) STORED,
  `rascunho_unico` tinyint(4) GENERATED ALWAYS AS (case when `status` = 'RASCUNHO' then 1 else NULL end) STORED,
  PRIMARY KEY (`id`),
  KEY `idx_docarq_tenant` (`tenant_id`),
  KEY `idx_docarq_docemp` (`documento_empresa_id`),
  KEY `idx_docarq_status_validade` (`tenant_id`,`status`,`data_validade`),
  KEY `idx_docarq_status_docemp` (`tenant_id`,`documento_empresa_id`,`status`),
  KEY `idx_docarq_revisao` (`tenant_id`,`documento_empresa_revisao_id`),
  KEY `fk_docarq_revisao` (`documento_empresa_revisao_id`),
  CONSTRAINT `fk_docarq_docemp` FOREIGN KEY (`documento_empresa_id`) REFERENCES `documentos_empresa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_docarq_revisao` FOREIGN KEY (`documento_empresa_revisao_id`) REFERENCES `documentos_empresa_revisoes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.empresa_dados_status definição

CREATE TABLE `empresa_dados_status` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `status_lgpd_id` tinyint(4) NOT NULL,
  `percentual` decimal(5,2) NOT NULL DEFAULT 0.00,
  `descricao_sistema` text DEFAULT NULL,
  `comentarios` text DEFAULT NULL,
  `versao` int(11) NOT NULL DEFAULT 1,
  `criado_por_usuario_id` int(11) DEFAULT NULL,
  `atualizado_por_usuario_id` int(11) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_empresa_dados_status_tenant` (`tenant_id`),
  KEY `idx_empresa_dados_status_empresa` (`empresa_id`),
  KEY `idx_empresa_dados_status_status` (`status_lgpd_id`),
  KEY `fk_empresa_dados_status_criado_por` (`criado_por_usuario_id`),
  KEY `fk_empresa_dados_status_atualizado_por` (`atualizado_por_usuario_id`),
  CONSTRAINT `fk_empresa_dados_status_atualizado_por` FOREIGN KEY (`atualizado_por_usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_empresa_dados_status_criado_por` FOREIGN KEY (`criado_por_usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_empresa_dados_status_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_empresa_dados_status_status` FOREIGN KEY (`status_lgpd_id`) REFERENCES `status_lgpd` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.historico_avaliacao_risco definição

CREATE TABLE `historico_avaliacao_risco` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `avaliacao_risco_id` int(11) NOT NULL,
  `probabilidade_anterior` tinyint(4) NOT NULL,
  `impacto_anterior` tinyint(4) NOT NULL,
  `nivel_risco_anterior` enum('BAIXO','MEDIO','ALTO','CRITICO') NOT NULL,
  `justificativa_anterior` text NOT NULL,
  `medidas_mitigatorias_anterior` text NOT NULL,
  `responsavel_anterior` varchar(255) NOT NULL,
  `alterado_por_usuario_id` int(11) DEFAULT NULL,
  `motivo_alteracao` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_hist_avaliacao_tenant` (`tenant_id`),
  KEY `idx_hist_avaliacao_avaliacao` (`avaliacao_risco_id`),
  KEY `fk_hist_avaliacao_usuario` (`alterado_por_usuario_id`),
  CONSTRAINT `fk_hist_avaliacao_avaliacao` FOREIGN KEY (`avaliacao_risco_id`) REFERENCES `avaliacao_risco` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_hist_avaliacao_usuario` FOREIGN KEY (`alterado_por_usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.inbox_notificacoes definição

CREATE TABLE `inbox_notificacoes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) unsigned NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `corpo` text NOT NULL,
  `tipo` enum('ALERTA','AVISO','INFO') NOT NULL DEFAULT 'INFO',
  `prioridade` enum('ALTA','MEDIA','BAIXA') NOT NULL DEFAULT 'MEDIA',
  `status` enum('NAO_LIDA','LIDA','ARQUIVADA') NOT NULL DEFAULT 'NAO_LIDA',
  `remetente` varchar(255) NOT NULL,
  `referencia_tipo` varchar(50) DEFAULT NULL,
  `referencia_id` bigint(20) unsigned DEFAULT NULL,
  `data_entrega_email` datetime DEFAULT NULL,
  `data_entrega_sms` datetime DEFAULT NULL,
  `data_entrega_whatsapp` datetime DEFAULT NULL,
  `lido_em` datetime DEFAULT NULL,
  `arquivado_em` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_inbox_tenant_usuario_status` (`tenant_id`,`usuario_id`,`status`),
  KEY `idx_inbox_tenant_usuario_created` (`tenant_id`,`usuario_id`,`created_at`),
  KEY `fk_inbox_usuario` (`usuario_id`),
  CONSTRAINT `fk_inbox_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.password_reset_codes definição

CREATE TABLE `password_reset_codes` (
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


-- rlk.projetos definição

CREATE TABLE `projetos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `tipo` enum('ACOES','TREINAMENTO','AUDITORIA') NOT NULL,
  `nome` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `status` enum('RASCUNHO','EM_ANDAMENTO','CONCLUIDO','CANCELADO') NOT NULL DEFAULT 'RASCUNHO',
  `responsavel_id` int(11) DEFAULT NULL,
  `data_inicio` date DEFAULT NULL,
  `data_fim` date DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_projetos_empresa` (`empresa_id`),
  KEY `fk_projetos_responsavel` (`responsavel_id`),
  CONSTRAINT `fk_projetos_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `fk_projetos_responsavel` FOREIGN KEY (`responsavel_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.atividades definição
-- Entidade genérica de "atividade", vinculada por polimorfismo (origem_typ/origem_id,
-- mesmo padrão de matriz_acoes) a um Requisito ou a uma Ação. Substitui a antiga
-- requisito_tarefas (FK fixa em requisito_id).

CREATE TABLE `atividades` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `origem_typ` varchar(50) NOT NULL,
  `origem_id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `status` enum('PLANEJADA','EM_ANDAMENTO','CONCLUIDA','IMPEDIDA') NOT NULL DEFAULT 'PLANEJADA',
  `problema` tinyint(1) NOT NULL DEFAULT 0,
  `prazo` date DEFAULT NULL,
  `data_conclusao` datetime DEFAULT NULL,
  `responsavel_id` int(11) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_tarefas_tenant` (`tenant_id`),
  KEY `idx_atividades_origem` (`origem_typ`,`origem_id`),
  KEY `idx_atividades_status` (`status`),
  KEY `idx_atividades_prazo` (`prazo`),
  KEY `fk_tarefa_usuario` (`responsavel_id`),
  CONSTRAINT `fk_tarefa_usuario` FOREIGN KEY (`responsavel_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.solicitacoes_titular definição

CREATE TABLE `solicitacoes_titular` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `protocolo` varchar(40) NOT NULL,
  `canal_entrada` varchar(50) DEFAULT NULL,
  `nome` varchar(255) NOT NULL,
  `cpf` varchar(20) DEFAULT NULL,
  `data_nascimento` date DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `telefone` varchar(50) DEFAULT NULL,
  `endereco` text DEFAULT NULL,
  `tipo_relacao` enum('CLIENTE','EX_CLIENTE','COLABORADOR','CANDIDATO','PARCEIRO','OUTRO') NOT NULL DEFAULT 'OUTRO',
  `identificador_interno` varchar(100) DEFAULT NULL,
  `periodo_relacao` varchar(100) DEFAULT NULL,
  `tipo_solicitacao` enum('ACESSO','CONFIRMACAO','CORRECAO','ANONIMIZACAO_ELIMINACAO','PORTABILIDADE','REVOGACAO_CONSENTIMENTO','INFORMACOES_COMPARTILHAMENTO','OPOSICAO','OUTRO') NOT NULL,
  `descricao_pedido` text NOT NULL,
  `categorias_dados` text DEFAULT NULL,
  `sistemas` text DEFAULT NULL,
  `canal_resposta` enum('EMAIL','TELEFONE','PORTAL','OUTRO') NOT NULL DEFAULT 'EMAIL',
  `idioma` varchar(20) DEFAULT NULL,
  `declaracao_veracidade` tinyint(1) NOT NULL DEFAULT 0,
  `ciente_prazo` tinyint(1) NOT NULL DEFAULT 0,
  `autorizacao_uso` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('ABERTO','EM_ANALISE','EM_TRATATIVA','CONCLUIDO','NEGADO') NOT NULL DEFAULT 'ABERTO',
  `responsavel_id` int(11) DEFAULT NULL,
  `prazo_resposta` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_solicitacao_titular_protocolo` (`tenant_id`,`protocolo`),
  KEY `idx_solicitacao_titular_tenant` (`tenant_id`),
  KEY `idx_solicitacao_titular_empresa` (`empresa_id`),
  KEY `idx_solicitacao_titular_status` (`status`),
  KEY `fk_solicitacao_titular_responsavel` (`responsavel_id`),
  CONSTRAINT `fk_solicitacao_titular_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_solicitacao_titular_responsavel` FOREIGN KEY (`responsavel_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.subarea2 definição

CREATE TABLE `subarea2` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `subarea_id` int(11) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `descricao` text DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_subarea2_tenant` (`tenant_id`),
  KEY `fk_subarea2_subarea` (`subarea_id`),
  KEY `idx_subarea2_ativo` (`tenant_id`,`ativo`),
  CONSTRAINT `fk_subarea2_subarea` FOREIGN KEY (`subarea_id`) REFERENCES `subareas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.treinamento_materiais definição

CREATE TABLE `treinamento_materiais` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `projeto_id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `tipo` enum('LINK','PDF','VIDEO') NOT NULL,
  `url` varchar(500) NOT NULL,
  `ordem` int(11) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_mat_projeto` (`projeto_id`),
  KEY `idx_mat_projeto` (`tenant_id`,`projeto_id`,`ordem`),
  CONSTRAINT `fk_mat_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.treinamento_quiz_perguntas definição

CREATE TABLE `treinamento_quiz_perguntas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `projeto_id` int(11) NOT NULL,
  `pergunta` text NOT NULL,
  `alternativas_json` longtext NOT NULL,
  `ordem` int(11) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_quiz_projeto` (`projeto_id`),
  KEY `idx_quiz_projeto` (`tenant_id`,`projeto_id`,`ordem`),
  CONSTRAINT `fk_quiz_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.turmas_treinamento definição

CREATE TABLE `turmas_treinamento` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `projeto_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `tema` varchar(255) NOT NULL,
  `instrutor` varchar(255) DEFAULT NULL,
  `modalidade` enum('PRESENCIAL','ONLINE','HIBRIDO') NOT NULL DEFAULT 'PRESENCIAL',
  `data_inicio` date DEFAULT NULL,
  `data_fim` date DEFAULT NULL,
  `carga_horaria` decimal(6,1) DEFAULT NULL,
  `local_realizacao` varchar(255) DEFAULT NULL,
  `status` enum('AGENDADA','EM_ANDAMENTO','CONCLUIDA','CANCELADA') NOT NULL DEFAULT 'AGENDADA',
  `slug` varchar(40) DEFAULT NULL,
  `prazo_conclusao` date DEFAULT NULL,
  `created_by_usuario_id` int(11) DEFAULT NULL,
  `responsavel_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_turma_slug` (`tenant_id`,`slug`),
  KEY `fk_turmas_projeto` (`projeto_id`),
  KEY `fk_turmas_empresa` (`empresa_id`),
  KEY `fk_turmas_responsavel` (`responsavel_id`),
  KEY `fk_turma_created_by` (`created_by_usuario_id`),
  CONSTRAINT `fk_turma_created_by` FOREIGN KEY (`created_by_usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_turmas_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `fk_turmas_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_turmas_responsavel` FOREIGN KEY (`responsavel_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.auditoria_itens definição

CREATE TABLE `auditoria_itens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `projeto_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `descricao` varchar(500) NOT NULL,
  `tipo` enum('INTERNA','EXTERNA','TERCEIRA_PARTE') NOT NULL DEFAULT 'INTERNA',
  `status` enum('PENDENTE','EM_ANDAMENTO','CONCLUIDA') NOT NULL DEFAULT 'PENDENTE',
  `resultado` enum('CONFORME','NAO_CONFORME','EM_ANALISE') DEFAULT NULL,
  `responsavel_id` int(11) DEFAULT NULL,
  `prazo` date DEFAULT NULL,
  `requisito_id` int(11) DEFAULT NULL,
  `processo_id` int(11) DEFAULT NULL,
  `observacao` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_audit_projeto` (`projeto_id`),
  KEY `fk_audit_empresa` (`empresa_id`),
  KEY `fk_audit_responsavel` (`responsavel_id`),
  KEY `fk_audit_requisito` (`requisito_id`),
  KEY `fk_audit_processo` (`processo_id`),
  CONSTRAINT `fk_audit_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `fk_audit_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_audit_processo` FOREIGN KEY (`processo_id`) REFERENCES `processos` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_audit_requisito` FOREIGN KEY (`requisito_id`) REFERENCES `requisitos` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_audit_responsavel` FOREIGN KEY (`responsavel_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.configuracoes_treinamento definição

CREATE TABLE `configuracoes_treinamento` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `projeto_id` int(11) NOT NULL,
  `quiz_habilitado` tinyint(1) NOT NULL DEFAULT 0,
  `nota_minima` decimal(5,2) DEFAULT NULL,
  `max_tentativas` tinyint(4) DEFAULT NULL,
  `tipo_identificador` varchar(50) NOT NULL DEFAULT 'CPF',
  `label_identificador` varchar(100) NOT NULL DEFAULT 'CPF',
  `link_publico_habilitado` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_projeto` (`tenant_id`,`projeto_id`),
  KEY `fk_config_projeto` (`projeto_id`),
  CONSTRAINT `fk_config_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.matriz_acoes definição

CREATE TABLE `matriz_acoes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `projeto_id` int(11) DEFAULT NULL,
  `acao` varchar(255) NOT NULL,
  `objetivo` text DEFAULT NULL,
  `status` enum('PLANEJADA','EM_ANDAMENTO','CONCLUIDA','IMPEDIDA') NOT NULL DEFAULT 'PLANEJADA',
  `prioridade` tinyint(4) NOT NULL DEFAULT 3,
  `esforco` tinyint(4) NOT NULL DEFAULT 3,
  `prazo` date DEFAULT NULL,
  `data_conclusao` datetime DEFAULT NULL,
  `status_prazo` enum('NAO_APLICAVEL','NO_PRAZO','ATRASADA') NOT NULL DEFAULT 'NO_PRAZO',
  `origem` text DEFAULT NULL,
  `origem_typ` varchar(50) DEFAULT NULL,
  `origem_id` int(11) DEFAULT NULL,
  `responsavel_id` int(11) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_matriz_acoes_tenant` (`tenant_id`),
  KEY `idx_matriz_acoes_empresa` (`empresa_id`),
  KEY `idx_matriz_acoes_status` (`status`),
  KEY `idx_matriz_acoes_prazo` (`prazo`),
  KEY `idx_matriz_acoes_data_conclusao` (`data_conclusao`),
  KEY `idx_matriz_acoes_origem` (`origem_typ`,`origem_id`),
  KEY `fk_matriz_acoes_responsavel` (`responsavel_id`),
  KEY `fk_matriz_acoes_projeto` (`projeto_id`),
  CONSTRAINT `fk_matriz_acoes_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_matriz_acoes_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_matriz_acoes_responsavel` FOREIGN KEY (`responsavel_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.treinamento_participantes definição

CREATE TABLE `treinamento_participantes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `turma_id` int(11) NOT NULL,
  `colaborador_id` int(11) NOT NULL,
  `status` enum('PENDENTE','EM_ANDAMENTO','APROVADO','REPROVADO') NOT NULL DEFAULT 'PENDENTE',
  `nota_final` decimal(5,2) DEFAULT NULL,
  `tentativas_realizadas` tinyint(4) NOT NULL DEFAULT 0,
  `concluido_em` datetime DEFAULT NULL,
  `magic_token` varchar(100) DEFAULT NULL,
  `magic_token_expira_em` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_participante` (`tenant_id`,`turma_id`,`colaborador_id`),
  UNIQUE KEY `uk_magic_token` (`magic_token`),
  KEY `fk_part_turma` (`turma_id`),
  KEY `fk_part_colab` (`colaborador_id`),
  KEY `idx_part_turma` (`tenant_id`,`turma_id`),
  CONSTRAINT `fk_part_colab` FOREIGN KEY (`colaborador_id`) REFERENCES `colaboradores` (`id`),
  CONSTRAINT `fk_part_turma` FOREIGN KEY (`turma_id`) REFERENCES `turmas_treinamento` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.treinamento_turma_materiais definição

CREATE TABLE `treinamento_turma_materiais` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `turma_id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `tipo` enum('LINK','PDF','VIDEO') NOT NULL,
  `url` varchar(500) NOT NULL,
  `ordem` int(11) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_turma_mat_turma` (`turma_id`),
  KEY `idx_turma_mat` (`tenant_id`,`turma_id`),
  CONSTRAINT `fk_turma_mat_turma` FOREIGN KEY (`turma_id`) REFERENCES `turmas_treinamento` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.treinamento_execucoes definição

CREATE TABLE `treinamento_execucoes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `participante_id` int(11) NOT NULL,
  `tentativa_numero` tinyint(4) NOT NULL,
  `nota` decimal(5,2) DEFAULT NULL,
  `total_perguntas` int(11) NOT NULL,
  `total_acertos` int(11) NOT NULL DEFAULT 0,
  `status` enum('EM_ANDAMENTO','FINALIZADA') NOT NULL DEFAULT 'EM_ANDAMENTO',
  `iniciado_em` datetime NOT NULL,
  `finalizado_em` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_execucao` (`participante_id`,`tentativa_numero`),
  KEY `idx_exec_part` (`tenant_id`,`participante_id`),
  CONSTRAINT `fk_exec_part` FOREIGN KEY (`participante_id`) REFERENCES `treinamento_participantes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- rlk.treinamento_respostas definição

CREATE TABLE `treinamento_respostas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `execucao_id` int(11) NOT NULL,
  `pergunta_id` int(11) NOT NULL,
  `alternativa_index` tinyint(4) NOT NULL,
  `correta` tinyint(1) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_resposta` (`execucao_id`,`pergunta_id`),
  KEY `fk_resp_perg` (`pergunta_id`),
  KEY `idx_resp_exec` (`tenant_id`,`execucao_id`),
  CONSTRAINT `fk_resp_exec` FOREIGN KEY (`execucao_id`) REFERENCES `treinamento_execucoes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_resp_perg` FOREIGN KEY (`pergunta_id`) REFERENCES `treinamento_quiz_perguntas` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;