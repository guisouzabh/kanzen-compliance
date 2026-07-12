-- Generaliza requisito_tarefas em "atividades": vínculo polimórfico (origem_typ/origem_id,
-- mesmo padrão já usado em matriz_acoes) em vez de FK fixa para requisitos. Isso permite
-- anexar atividades tanto a Requisitos quanto a Ações (matriz_acoes). Ambiente ainda em
-- desenvolvimento: dados antigos de requisito_tarefas são descartados, sem migração.
START TRANSACTION;

TRUNCATE TABLE requisito_tarefas;

ALTER TABLE requisito_tarefas
  DROP FOREIGN KEY fk_tarefa_requisito,
  DROP COLUMN requisito_id,
  ADD COLUMN origem_typ VARCHAR(50) NOT NULL AFTER tenant_id,
  ADD COLUMN origem_id INT NOT NULL AFTER origem_typ,
  ADD COLUMN descricao TEXT NULL AFTER titulo,
  MODIFY COLUMN status ENUM('PLANEJADA','EM_ANDAMENTO','CONCLUIDA','IMPEDIDA') NOT NULL DEFAULT 'PLANEJADA',
  ADD COLUMN prazo DATE NULL AFTER status,
  ADD COLUMN data_conclusao DATETIME NULL AFTER prazo,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
  ADD INDEX idx_atividades_origem (origem_typ, origem_id),
  ADD INDEX idx_atividades_status (status),
  ADD INDEX idx_atividades_prazo (prazo);

RENAME TABLE requisito_tarefas TO atividades;

COMMIT;
