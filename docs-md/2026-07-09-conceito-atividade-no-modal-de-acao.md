**Data de criação:** 2026-07-09

# Conceito de Atividade no modal de edição de Ação

## Contexto

Continuação de [2026-07-03-reorganizacao-home-planos-acao.md](2026-07-03-reorganizacao-home-planos-acao.md). Naquela entrega, o bloco "Atividades" já apareceu no card da Home como placeholder ("em breve"), mas o conceito de Atividade nunca foi implementado — só desenhado como Fase 2 (tabela nova `atividades`, filha de `matriz_acoes` via `acao_id`).

Pedido desta etapa: incluir o conceito de Atividade no modal de edição de uma Ação. Durante a conversa, a decisão de design mudou em relação ao desenho original da Fase 2:

- Em vez de criar uma tabela nova (`atividades` com `acao_id` como FK fixa), **reaproveitar a tabela de tarefa já existente** (`requisito_tarefas`), generalizando-a com vínculo polimórfico `origem_typ`/`origem_id` — o mesmo padrão que `matriz_acoes` já usa para se ligar a uma origem genérica.
- **Não migrar dados antigos** — sistema ainda em desenvolvimento, então os poucos registros de `requisito_tarefas` existentes foram descartados (`TRUNCATE`) antes da restruturação da tabela.

Isso resolve de uma vez o problema original do `USUARIO_TAREFA` (a regra de acesso que dependia de `requisito_tarefas.requisito_id`): como a mesma tabela genérica agora serve tanto para Requisito quanto para Ação (via `origem_typ`), não é preciso manter compatibilidade com uma tabela antiga em paralelo — só adaptar as duas queries de acesso para filtrar por `origem_typ='REQUISITO'`.

## O que foi implementado

### 1. Migração: `requisito_tarefas` → `atividades`

`migrations/2026-07-09_atividades.sql`:
- `TRUNCATE TABLE requisito_tarefas` (descarta dados antigos, sem migração).
- `DROP FOREIGN KEY fk_tarefa_requisito` + `DROP COLUMN requisito_id` (remove o vínculo fixo).
- Adiciona `origem_typ VARCHAR(50) NOT NULL`, `origem_id INT NOT NULL` (vínculo polimórfico, valores usados: `'REQUISITO'` e `'ACAO'`).
- Adiciona `descricao TEXT NULL`, `prazo DATE NULL`, `data_conclusao DATETIME NULL`, `updated_at`.
- `MODIFY status` do enum antigo (`ABERTO`/`FECHADO`) para o mesmo enum de Ação: `PLANEJADA/EM_ANDAMENTO/CONCLUIDA/IMPEDIDA` — permite reaproveitar a mesma lógica de indicadores (`computeAcaoIndicators`) que já existe na Home para Ação.
- `RENAME TABLE requisito_tarefas TO atividades`.
- `migrations/ddl_projeto.sql` sincronizado (bloco `requisito_tarefas` substituído pelo bloco `atividades`).

Estrutura final de `atividades`: `id, tenant_id, origem_typ, origem_id, titulo, descricao, status, prazo, data_conclusao, responsavel_id, created_at, updated_at`.

### 2. Backend — módulo Atividade novo

- `src/types/Atividade.ts`, `src/validation/atividadeSchema.ts` (mesmos campos de entrada de `matrizAcaoSchema.ts`, sem `data_conclusao` — somente-leitura, preenchido pelo backend).
- `src/services/atividadeService.ts` — `listarAtividadesService(tenantId, origemTyp, origemId)`, `criarAtividadeService`, `atualizarAtividadeService`, `deletarAtividadeService`. `atualizarAtividadeService` usa o mesmo `CASE` de `data_conclusao` já validado em `matrizAcaoService.ts` (setar ao concluir, zerar ao reabrir, preservar em edição sem mudança de status) — respeitando a mesma convenção do projeto de que o primeiro `?` do SQL é sempre `tenant_id`.
- `src/controllers/atividadeController.ts` — `listarAtividadesDe(origemTyp, paramName)` e `criarAtividadeDe(origemTyp, paramName)` são fábricas de handler parametrizadas pela origem, reaproveitadas nas duas rotas (Requisito e Ação). `atualizarAtividade`/`deletarAtividade` buscam a atividade primeiro para saber sua origem antes de aplicar a checagem de acesso.
- Preservada a regra de acesso do `USUARIO_TAREFA`: quando `origem_typ === 'REQUISITO'` e o usuário tem esse papel, `verificarAcessoOrigem` chama `usuarioTemAcessoRequisito` (agora consultando `atividades` em vez de `requisito_tarefas`).
- Removidos: `src/services/tarefaService.ts`, `src/controllers/tarefaController.ts`, `src/types/Tarefa.ts`, `src/validation/tarefaSchema.ts` (substituídos pelo módulo genérico).

### 3. Rotas — duas origens, mesmo backend

- `src/routes/requisitoRoutes.ts`: `GET/POST /requisitos/:id/atividades`, `PUT/DELETE /requisitos/:id/atividades/:atividadeId` (antes `/tarefas`).
- `src/routes/matrizAcaoRoutes.ts`: `GET/POST /matriz-acoes/:acaoId/atividades`, `PUT/DELETE /matriz-acoes/:acaoId/atividades/:atividadeId` (novo).

### 4. `src/services/requisitoService.ts` — acesso do `USUARIO_TAREFA` atualizado

`usuarioTemAcessoRequisito` e `listarRequisitosPorUsuarioService` trocaram o `JOIN`/`EXISTS` contra `requisito_tarefas.requisito_id` por `atividades WHERE origem_typ = 'REQUISITO' AND origem_id = r.id`. Validado que usuário responsável por uma atividade de um requisito continua tendo acesso a esse requisito.

### 5. Frontend

- `rlk-front/src/pages/Requisitos.tsx`: chamadas trocadas de `/requisitos/:id/tarefas` para `/requisitos/:id/atividades`. O toggle de status (clique na `Tag`) virou `PLANEJADA ↔ CONCLUIDA` (antes `ABERTO ↔ FECHADO`) — UX idêntica, só o valor do enum mudou. Como `atualizarAtividadeService` faz update completo da linha (não parcial como o antigo `atualizarStatusTarefaService`), o PUT agora envia `titulo` e `responsavel_id` junto com o novo `status`.
- `rlk-front/src/components/AtividadesAcao.tsx` (novo, compartilhado): lista/cria/alterna status/exclui atividades de uma Ação (`/matriz-acoes/:acaoId/atividades`). Mesmo padrão visual do card-por-item de `Requisitos.tsx`, com botão de excluir adicional (a Ação permite excluir atividade; o Requisito, por ora, não — mantido como estava).
- `rlk-front/src/pages/MatrizAcoes.tsx` e `rlk-front/src/pages/PlanoAcoesDetalhe.tsx`: seção "Atividades" adicionada dentro do modal de edição de Ação (`<AtividadesAcao acaoId={editandoId} usuarios={usuarios} />`), visível só quando `estaEditando` — não é possível ter atividades numa ação que ainda não foi salva.

### 6. Indicador "Atividades" da Home religado aos dados reais

- `src/services/atividadeService.ts` — `listarAtividadesDeAcoesPorEmpresaService(tenantId, empresaId)`: `JOIN atividades a ON a.origem_id = matriz_acoes.id` filtrando `origem_typ='ACAO' AND matriz_acoes.empresa_id = ?`, trazendo também `matriz_acoes.plano_id AS acao_plano_id` para permitir agrupar por plano no front sem outra consulta.
- `src/controllers/atividadeController.ts` — `listarAtividadesDeAcoesPorEmpresa` (lê `empresa_id` da query string).
- `src/routes/matrizAcaoRoutes.ts` — nova rota `GET /matriz-acoes/atividades/resumo?empresa_id=X` (path estático, sem colisão com `/matriz-acoes/:id` nem `/matriz-acoes/:acaoId/atividades` por terem contagem de segmentos diferente).
- `rlk-front/src/pages/Home.tsx` — terceira chamada (`GET /matriz-acoes/atividades/resumo`) em paralelo com as outras duas; `computeIndicators` (renomeada de `computeAcaoIndicators`, já que agora serve tanto Ação quanto Atividade) agrega atividades por `acao_plano_id` do mesmo jeito que já fazia com ações por `plano_id`. O placeholder cinza "em breve" foi removido — agora mostra `Empty` quando não há atividades, igual ao bloco de Ações.

Validado direto contra o service: 3 atividades criadas em 3 ações diferentes do mesmo plano (`plano_id=2`) apareceram todas no resumo agregado com o `acao_plano_id` correto.

## O que ainda não foi feito

- Não existe tela para vincular uma Ação a um Requisito via `origem_typ='REQUISITO'`/`origem_id` — isso é só um valor possível de `origem_typ`, mas nenhuma UI cria esse vínculo automaticamente. Não é necessário para este pedido (atividades de Ação usam `origem_typ='ACAO'`, preenchido automaticamente pelas rotas de `/matriz-acoes/:acaoId/atividades`).
- `Requisitos.tsx` não ganhou botão de excluir atividade (mantido igual ao comportamento anterior da tarefa).

## Verificação realizada

- Type-check limpo em backend e frontend após a remoção dos arquivos antigos de tarefa e a criação do módulo de atividade.
- Migração aplicada no banco de desenvolvimento local (via `docker exec` no container `kanzen-compliance-mariadb-1`, já que o cliente `mysql` não estava disponível localmente neste ambiente) — schema final de `atividades` inspecionado e confirmado.
- Testes diretos contra o service (sem passar pela API HTTP, para não precisar de login): criar atividade com origem `ACAO`, concluir (confirma `data_conclusao` preenchida), listar por Ação, criar atividade com origem `REQUISITO`, confirmar `usuarioTemAcessoRequisito` e `listarRequisitosPorUsuarioService` reconhecendo o vínculo via `atividades`, e limpeza dos registros de teste (tabela `atividades` verificada vazia ao final).
- `listarAtividadesDeAcoesPorEmpresaService` testada com 3 atividades em 3 ações diferentes do mesmo plano — todas retornadas com o `acao_plano_id` correto para agrupamento na Home.
- Verificação visual no navegador **não foi feita** — não solicitada nesta etapa.

### Pendente para uma próxima verificação

- Abrir o modal de edição de uma Ação (em `/matriz-acoes` e em `/planos-acoes/:id`) logado e confirmar visualmente a seção "Atividades": criar, concluir, excluir.
- Abrir uma tarefa em `Requisitos.tsx` e confirmar que o toggle de status (agora PLANEJADA/CONCLUIDA) funciona visualmente.
- Abrir `/home` logado e confirmar visualmente os indicadores de "Atividades" nos cards de plano.
