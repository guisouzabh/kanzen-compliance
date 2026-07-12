**Data de criação:** 2026-07-03

# Reorganizar a Home: cards por Plano de Ação com indicadores reais

## Contexto

A tela `/home` (`rlk-front/src/pages/Home.tsx`) hoje é um protótipo 100% mockado (painel de maturidade, pendências, comentários — nada vem da API). O pedido é eliminar tudo isso e deixar só um card por Plano de Ação, com indicadores reais de execução das Ações daquele plano.

Durante a investigação apareceu um pedido adicional do usuário: transformar o conceito de "tarefa" (hoje filho de Requisito, tabela `requisito_tarefas`) em "Atividade" (filho de Ação), com os mesmos indicadores. Essa parte depende de uma tabela nova, um novo módulo CRUD completo, migração de dados e um patch numa regra de acesso (`USUARIO_TAREFA`) que hoje depende de `requisito_tarefas`. Dado o tamanho, **o usuário decidiu que esta entrega cobre só a Fase 1** (cards com indicadores de Ação, dados reais). A conversão tarefa→Atividade (Fase 2) fica para uma sessão futura — o bloco de Atividade no card já nasce no layout, só que "em breve" (sem números), para não precisar remexer o layout depois.

## O que existe hoje (confirmado no código)

- `planos` (tabela, `migrations/2026-03-28_planos.sql:2-17`): `tipo` ENUM inclui `'ACOES'` — um "Plano de Ação" é `planos.tipo = 'ACOES'`.
- `matriz_acoes` ("Ação", `migrations/2026-02-16_matriz_acoes.sql:3-28` + `plano_id` adicionado em `2026-03-28_planos.sql:19-22`): tem `status` (`PLANEJADA/EM_ANDAMENTO/CONCLUIDA/IMPEDIDA`), `prazo` (date), `status_prazo` — **este último não é confiável**: nada no código recalcula ou mantém essa coluna atualizada, então "atrasada"/"perto de vencer" devem ser calculados na hora a partir de `prazo` + `status`, não lidos de `status_prazo`.
- Não existe `data_conclusao` em `matriz_acoes` — só `updated_at`, que muda em qualquer edição (não serve para "concluídas nos últimos 10 dias").
- `GET /planos?tipo=ACOES&empresa_id=X` (`src/services/planoService.ts`, `src/controllers/planoController.ts:58`) já lista os planos de ação da empresa.
- `GET /matriz-acoes?empresa_id=X` (`src/services/matrizAcaoService.ts`) já retorna todas as ações da empresa, cada uma já com `plano_id` — dá pra agrupar por plano no front sem endpoint novo.
- `rlk-front/src/contexts/EmpresaContext.tsx` (`useEmpresaContext`) é o padrão usado por outras páginas de listagem (ex. `PlanosAcoes.tsx`) para filtrar pela empresa selecionada — a Home deve seguir o mesmo padrão.
- Rota de detalhe do plano confirmada: `/planos-acoes/:id` (`rlk-front/src/main.tsx:173`).
- Padrão de card de indicador já usado no repo (`rlk-front/src/pages/GestaoTerceiros.tsx:1035-1051`): array de `{ title, value, icon, danger }` renderizado como `Row/Col + Card size="small" + Statistic`, com cor vermelha só quando `danger` é true.

## Plano de implementação

### 1. Migração: `data_conclusao` em `matriz_acoes`

Novo arquivo `migrations/2026-07-03_matriz_acoes_data_conclusao.sql`, seguindo o estilo de `2026-03-28_planos.sql`:

```sql
START TRANSACTION;

ALTER TABLE matriz_acoes
  ADD COLUMN data_conclusao DATETIME NULL AFTER prazo;

CREATE INDEX idx_matriz_acoes_data_conclusao ON matriz_acoes (data_conclusao);

COMMIT;
```

Também replicar a coluna no dump `migrations/ddl_projeto.sql` (confirmado: esse arquivo é atualizado manualmente junto com cada migração nova — ex. commit `a4f8b4e` alterou `2026-03-28_planos.sql` e `ddl_projeto.sql` juntos).

### 2. Backend: preencher `data_conclusao` automaticamente

Arquivo: `src/services/matrizAcaoService.ts`.

- Em `atualizarMatrizAcaoService`: trocar o UPDATE para setar `data_conclusao` via `CASE` comparando o status novo com o status atual da linha (evita round-trip extra):
  - status novo = `CONCLUIDA` e status atual ≠ `CONCLUIDA` → `data_conclusao = NOW()`
  - status novo ≠ `CONCLUIDA` → `data_conclusao = NULL` (reabrir zera a data — evita contar como "concluída recentemente" algo que não está mais concluído)
  - status novo = `CONCLUIDA` e já era `CONCLUIDA` → mantém o valor (não reseta o relógio em edições que não mudam o status)
- Em `criarMatrizAcaoService`: se a ação já nasce com `status = 'CONCLUIDA'`, setar `data_conclusao = NOW()` na criação.
- `src/types/MatrizAcao.ts`: adicionar `data_conclusao?: string | Date | null`.
- `src/validation/matrizAcaoSchema.ts`: **não** adicionar `data_conclusao` ao schema de entrada — precisa continuar sendo somente-leitura/calculado pelo backend, nunca setável pelo cliente.

**Cuidado descoberto durante a implementação:** o `UPDATE` reatribuía a coluna `status` antes do `CASE` que compara com o status antigo. O MySQL avalia os `SET` de um `UPDATE` de tabela única da esquerda para a direita, então o `CASE` acabava lendo o status **já novo**, e `data_conclusao` nunca era preenchida. A correção foi colocar `data_conclusao = CASE ...` antes de `status = ?` na lista de `SET` — mas depois de `tenant_id = ?`, já que o projeto tem a convenção fixa de que o primeiro `?` do SQL é sempre `tenant_id` (auto-vinculado por `tenantExecute`/`tenantQuery` em `src/db/tenantDb.ts`). Validado com testes diretos contra o banco: concluir, editar mantendo concluída, reabrir e criar já concluída — todos os 4 cenários corretos.

### 3. Fonte dos indicadores: agregação no front, sem endpoint novo

Sem endpoint de estatística novo por enquanto — a Home busca `GET /planos?tipo=ACOES&empresa_id=X` e `GET /matriz-acoes?empresa_id=X` (uma chamada cada, não uma por card) e agrupa por `plano_id` no cliente. Isso evita N+1 chamadas e reaproveita endpoints que já existem.

Lógica de cálculo (função pura, local em `Home.tsx`, calculando "atrasada"/"perto de vencer" na hora a partir de `prazo`+`status`, ignorando `status_prazo`):

```ts
interface AcaoIndicators {
  concluidasTotal: number;
  concluidasUltimos10Dias: number;
  atrasadas: number;
  pertoDeVencer: number;
}

function computeAcaoIndicators(acoes: MatrizAcaoRow[], hoje: Dayjs): AcaoIndicators {
  const em10Dias = hoje.add(10, 'day');
  const dez_dias_atras = hoje.subtract(10, 'day');
  let concluidasTotal = 0, concluidasUltimos10Dias = 0, atrasadas = 0, pertoDeVencer = 0;

  for (const a of acoes) {
    if (a.status === 'CONCLUIDA') {
      concluidasTotal++;
      if (a.data_conclusao && dayjs(a.data_conclusao).isAfter(dez_dias_atras)) concluidasUltimos10Dias++;
      continue; // concluída nunca conta como atrasada/perto de vencer
    }
    if (!a.prazo) continue; // sem prazo = não aplicável, fica fora dos dois buckets
    const prazo = dayjs(a.prazo);
    if (prazo.isBefore(hoje, 'day')) atrasadas++;
    else if (!prazo.isAfter(em10Dias, 'day')) pertoDeVencer++;
  }
  return { concluidasTotal, concluidasUltimos10Dias, atrasadas, pertoDeVencer };
}
```

Nota: `IMPEDIDA` com prazo vencido conta como atrasada (só `CONCLUIDA` é excluída do cálculo) — comportamento razoável por padrão, pode ser revisto depois se fizer sentido separar.

### 4. Reescrita de `Home.tsx`

Substituição completa do arquivo. Remove todo o conteúdo mockado (painel de maturidade, pendências, comentários, "leitura arquitetural do protótipo") e o import de `../mocks/homeActivities`. O arquivo `rlk-front/src/mocks/homeActivities.ts` **não foi apagado**: `rlk-front/src/pages/Atividades.tsx` também importa dele.

Estrutura implementada:
- Header simples: título "Planos de Ação".
- `useEmpresaContext()` para pegar a empresa selecionada; sem empresa selecionada, não busca nada.
- `useEffect` faz as duas chamadas (`/planos?tipo=ACOES`, `/matriz-acoes`) e agrupa ações por `plano_id`.
- Grid `Row/Col` (padrão `GestaoTerceiros.tsx`) com um `Card` por plano:
  - Título do card linka para `/planos-acoes/:id`.
  - Tag com o status do plano.
  - Bloco "Ações": 4 `Statistic` (Concluídas, Concluídas últ. 10 dias, Atrasadas — vermelho quando > 0, Perto de vencer).
  - Bloco "Atividades (em breve)": 4 `Statistic` cinzas com `value="—"`, desabilitados — placeholder para a Fase 2.
  - Estado vazio por card quando o plano não tem ações.
- Estado vazio geral (`<Empty />`) quando não há nenhum plano de ação cadastrado.
- `Home.css`: removidos os seletores mortos das seções antigas (maturidade, pendências, comentários), mantendo as classes ainda compartilhadas com `Atividades.tsx` (`.home-page`, `.home-header`, `.home-header-copy`, `.home-card`, `.home-item-meta`, `.home-activity-*`, `.home-calendar-dot`).

### Arquivos afetados

Criados:
- `migrations/2026-07-03_matriz_acoes_data_conclusao.sql`
- `.claude/launch.json` — adicionada configuração `api` (porta 3001, `npm run dev`) para permitir subir o backend via preview tooling.

Modificados:
- `src/services/matrizAcaoService.ts` (`atualizarMatrizAcaoService`, `criarMatrizAcaoService`)
- `src/types/MatrizAcao.ts`
- `migrations/ddl_projeto.sql` (sync manual, como já é feito nas outras migrações)
- `rlk-front/src/pages/Home.tsx` (reescrita completa)
- `rlk-front/src/pages/Home.css` (limpeza)

## O que fica para depois (Fase 2, fora desta entrega)

Registrado para não se perder, mas **não foi implementado**: nova tabela `atividades` (filha de `matriz_acoes` via `acao_id`, mesmo enum de status de Ação para reaproveitar `computeAcaoIndicators`), CRUD completo (types/validation/service/controller/routes espelhando `matrizAcaoService.ts`), remoção do CRUD de tarefa em `Requisitos.tsx` (deixando o que já existe como histórico somente-leitura — não migrar dados antigos de `requisito_tarefas`, já que não têm data de conclusão real e forçar isso corromperia o indicador "concluídas últimos 10 dias"), patch de acesso do `USUARIO_TAREFA` em `src/services/requisitoService.ts` (`usuarioTemAcessoRequisito` e `listarRequisitosPorUsuarioService`) para também considerar atividades ligadas a Ações com `origem_typ='REQUISITO'` — só passa a valer de fato quando alguma tela gravar esse vínculo, o que o usuário decidiu adiar. Também não foi decidido se essa tela de vínculo Requisito↔Ação será construída junto da Fase 2 ou depois.

## Verificação realizada

- Type-check limpo em backend (`npx tsc --noEmit`) e frontend (`rlk-front`).
- Lógica de `data_conclusao` validada diretamente contra o banco de desenvolvimento (via chamada direta às funções do service, sem passar pela API HTTP) nos 4 cenários: concluir, editar mantendo concluída, reabrir, criar já concluída. Dados de teste restaurados ao estado original após a validação.
- Verificação visual no navegador **não foi feita** nesta sessão (usuário optou por pular essa etapa, confiando na validação de lógica de negócio já realizada).

### Pendente para uma próxima verificação

- Abrir `/home` logado e confirmar visualmente os cards, o agrupamento por plano e os 4 indicadores.
- Testar responsividade (mobile/tablet) do grid de cards.
- Confirmar que um plano sem nenhuma ação mostra o estado vazio do card corretamente.
