# Protótipo - Inventário de Dados

Protótipo navegável do módulo de Inventário de Dados Pessoais do Vanttagem LGPD.

## Como acessar

1. Rode o front-end:

```bash
npm run dev
```

2. Acesse:

```text
/prototipo/inventario
```

A rota é carregada por lazy loading a partir de `src/main.tsx` e renderiza um shell próprio, sem o layout principal do `rlk-front`.

## Implementado

- Topbar escura com navegação simulada do Vanttagem LGPD.
- Sidebar do módulo com 5 itens e “Processos” selecionado.
- Listagem de processos agrupada por área, com todas as áreas expandidas por padrão.
- Cadastro auxiliar de Origens e Coletas, usado antes do preenchimento dos processos.
- Busca por nome, ID, responsável e área.
- Métricas de processos, áreas, revisões em andamento e dados mapeados.
- Drawer lateral com 92% da largura, cabeçalho fixo e 8 seções.
- Seções implementadas: “Informações Gerais” e “Dados Tratados”, com aba adicional de compartilhamento por terceiros.
- Tabela editável inline de dados tratados.
- Seleção de origem cadastrada a partir do cadastro auxiliar, sem cadastrar origem dentro do processo.
- Métricas em tempo real para total de dados, categorias distintas, sensíveis e menores.
- Alerta contextual quando houver dados sensíveis ou dados de menores.
- Criação inline de categoria personalizada no dropdown de categoria.
- Botões de histórico, salvar revisão e publicar revisão com feedback simulado.
- Processos publicados abrem em modo somente leitura, sem ações de salvar ou publicar.

## Placeholders

As seções abaixo exibem placeholder consistente e serão implementadas em próximas iterações:

- Armazenamento
- Retenção
- Segurança
- Evidências
- Revisão e Publicação

## Decisões registradas

- O protótipo não usa API, banco, autenticação real, Redux, Zustand ou React Router interno.
- A navegação dentro do drawer é controlada por `useState`.
- Os dados vêm de mocks locais em `mocks/`.
- Dados sensíveis e dados de menores são flags por linha, não categorias separadas.
- O arquivo visual `inventario_processos.jsx` citado no briefing não foi encontrado no repositório; a implementação seguiu os tokens, estrutura e comportamentos descritos no próprio briefing.
