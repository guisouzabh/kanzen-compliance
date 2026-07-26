-- Vínculo N:N usuário<->empresa (usuário pode ter acesso a mais de uma empresa do tenant).
-- usuarios.empresa_id passa a representar a "empresa ativa" (selecionada) do usuário.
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

-- Backfill: todo usuário já vinculado a uma empresa ganha o vínculo correspondente na tabela nova.
INSERT INTO `usuario_empresas` (`tenant_id`, `usuario_id`, `empresa_id`)
SELECT `tenant_id`, `id`, `empresa_id` FROM `usuarios` WHERE `empresa_id` IS NOT NULL;
