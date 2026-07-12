-- Adiciona data de conclusão em matriz_acoes (preenchida automaticamente pelo backend
-- quando a ação transiciona para status CONCLUIDA), usada para o indicador
-- "concluídas nos últimos 10 dias" na Home.
START TRANSACTION;

ALTER TABLE matriz_acoes
  ADD COLUMN data_conclusao DATETIME NULL AFTER prazo;

CREATE INDEX idx_matriz_acoes_data_conclusao ON matriz_acoes (data_conclusao);

COMMIT;
