-- Flag de status do Onboarding na empresa + tabela de progresso/respostas (permite salvamento parcial).
ALTER TABLE `empresas`
  ADD COLUMN `onboarding_status` enum('PENDENTE','EM_ANDAMENTO','CONCLUIDO') NOT NULL DEFAULT 'PENDENTE' AFTER `termometro_sancoes_id`;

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
