INSERT INTO requisito_base (id, titulo, descricao)
VALUES (1, 'Geral', 'Base padrão para requisitos sem categorização específica')
ON DUPLICATE KEY UPDATE titulo = VALUES(titulo);
