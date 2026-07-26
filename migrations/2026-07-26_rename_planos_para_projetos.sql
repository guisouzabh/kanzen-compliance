-- Renomeia o conceito compartilhado "Plano" (Ações/Treinamento/Auditoria) para "Projeto".
-- Renomear a tabela `planos` para `projetos` atualiza automaticamente o alvo das FKs abaixo.
RENAME TABLE `planos` TO `projetos`;

ALTER TABLE `matriz_acoes`
  DROP FOREIGN KEY `fk_matriz_acoes_plano`;
ALTER TABLE `matriz_acoes`
  CHANGE COLUMN `plano_id` `projeto_id` int(11) DEFAULT NULL;
ALTER TABLE `matriz_acoes`
  RENAME INDEX `fk_matriz_acoes_plano` TO `fk_matriz_acoes_projeto`;
ALTER TABLE `matriz_acoes`
  ADD CONSTRAINT `fk_matriz_acoes_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE SET NULL;

ALTER TABLE `turmas_treinamento`
  DROP FOREIGN KEY `fk_turmas_plano`;
ALTER TABLE `turmas_treinamento`
  CHANGE COLUMN `plano_id` `projeto_id` int(11) NOT NULL;
ALTER TABLE `turmas_treinamento`
  RENAME INDEX `fk_turmas_plano` TO `fk_turmas_projeto`;
ALTER TABLE `turmas_treinamento`
  ADD CONSTRAINT `fk_turmas_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE;

ALTER TABLE `treinamento_materiais`
  DROP FOREIGN KEY `fk_mat_plano`;
ALTER TABLE `treinamento_materiais`
  CHANGE COLUMN `plano_id` `projeto_id` int(11) NOT NULL;
ALTER TABLE `treinamento_materiais`
  RENAME INDEX `fk_mat_plano` TO `fk_mat_projeto`,
  RENAME INDEX `idx_mat_plano` TO `idx_mat_projeto`;
ALTER TABLE `treinamento_materiais`
  ADD CONSTRAINT `fk_mat_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE;

ALTER TABLE `treinamento_quiz_perguntas`
  DROP FOREIGN KEY `fk_quiz_plano`;
ALTER TABLE `treinamento_quiz_perguntas`
  CHANGE COLUMN `plano_id` `projeto_id` int(11) NOT NULL;
ALTER TABLE `treinamento_quiz_perguntas`
  RENAME INDEX `fk_quiz_plano` TO `fk_quiz_projeto`,
  RENAME INDEX `idx_quiz_plano` TO `idx_quiz_projeto`;
ALTER TABLE `treinamento_quiz_perguntas`
  ADD CONSTRAINT `fk_quiz_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE;

ALTER TABLE `auditoria_itens`
  DROP FOREIGN KEY `fk_audit_plano`;
ALTER TABLE `auditoria_itens`
  CHANGE COLUMN `plano_id` `projeto_id` int(11) NOT NULL;
ALTER TABLE `auditoria_itens`
  RENAME INDEX `fk_audit_plano` TO `fk_audit_projeto`;
ALTER TABLE `auditoria_itens`
  ADD CONSTRAINT `fk_audit_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE;

ALTER TABLE `configuracoes_treinamento`
  DROP FOREIGN KEY `fk_config_plano`;
ALTER TABLE `configuracoes_treinamento`
  CHANGE COLUMN `plano_id` `projeto_id` int(11) NOT NULL;
ALTER TABLE `configuracoes_treinamento`
  RENAME INDEX `fk_config_plano` TO `fk_config_projeto`,
  RENAME INDEX `uk_config_plano` TO `uk_config_projeto`;
ALTER TABLE `configuracoes_treinamento`
  ADD CONSTRAINT `fk_config_projeto` FOREIGN KEY (`projeto_id`) REFERENCES `projetos` (`id`) ON DELETE CASCADE;

ALTER TABLE `projetos`
  RENAME INDEX `fk_planos_empresa` TO `fk_projetos_empresa`,
  RENAME INDEX `fk_planos_responsavel` TO `fk_projetos_responsavel`;
