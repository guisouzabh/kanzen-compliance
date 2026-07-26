-- Adiciona flag "problema" na Atividade, para sinalizar atividades problemáticas.
ALTER TABLE atividades ADD COLUMN problema TINYINT(1) NOT NULL DEFAULT 0 AFTER status;
