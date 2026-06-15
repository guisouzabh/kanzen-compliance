# Documentação do Sistema Vanttagem

> Plataforma de Gestão de Adequação à LGPD — Metodologia Autoria LGPD e Consultoria

---

## Sobre o Sistema e a Metodologia

O **Vanttagem** é uma plataforma SaaS multi-tenant voltada para a gestão de adequação à Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018). A plataforma é produto da **Autoria LGPD e Consultoria**, empresa especializada em privacidade e proteção de dados.

### Metodologia de Adequação LGPD

A abordagem adotada pelo Vanttagem é uma **adequação LGPD leve e direta**, estruturada para ser prática e acessível, sem burocracia excessiva. Os pilares da metodologia são:

1. **Diagnóstico** — levantamento do nível de maturidade atual da organização por meio de questionário estruturado por domínios.
2. **Inventário de Dados** — mapeamento dos dados pessoais tratados, processos envolvidos e bases legais aplicáveis.
3. **Requisitos Legais** — identificação e monitoramento contínuo dos requisitos normativos aplicáveis.
4. **Governança** — estruturação do Comitê de Privacidade, nomeação do DPO e gestão documental regulatória.
5. **Plano de Ação** — priorização e execução das ações corretivas e preventivas em formato de matriz e kanban.
6. **Capacitação** — programas de treinamento para colaboradores e gestores.
7. **Auditoria e Melhoria Contínua** — verificação periódica da conformidade e revisão do programa de adequação.
8. **Direitos dos Titulares** — canal estruturado para recebimento e gestão de solicitações dos titulares de dados.

O formato de trabalho privilegia a **objetividade**: cada módulo do sistema guia a organização por etapas claras, com indicadores visuais de status, prioridade e prazo, permitindo que mesmo equipes enxutas conduzam a adequação de forma autônoma e documentada.

---

## Navegação do Sistema

O sistema utiliza um layout de dois níveis de navegação:

- **Nível 1 (menu lateral superior)** — módulos principais, representados por ícones e rótulos.
- **Nível 2 (submenu lateral)** — páginas dentro de cada módulo, exibidas ao selecionar um módulo.

### Estrutura de Navegação

| # | Módulo (Nível 1) | Itens de Menu (Nível 2) | Rota |
|---|---|---|---|
| 1 | **Minha Empresa** | Dados da Empresa | `/empresas` |
| | | Usuários da Empresa | `/usuarios` |
| | | Hierarquia | `/hierarquia` |
| | | Colaboradores | `/colaboradores` |
| 2 | **Governança** | Documentos da Empresa | `/documentos-empresa` |
| | | Comitê | `/comites` |
| | | DPO | `/dpo` |
| 3 | **Inventário de Dados** | Inventário | `/inventario-dados` |
| | | Bases Legais | `/base-legais` |
| | | Categorias de Dados | `/categorias-dados` |
| | | Processos | `/processos` |
| | | Mapa LGPD | `/lgpd-mapa` |
| 4 | **Ações** | Planos de Ações | `/planos-acoes` |
| | | Matriz de Ações | `/matriz-acoes` |
| | | Kanban | `/matriz-acoes-kanban` |
| 5 | **Requisitos Legais** | Requisitos | `/requisitos` |
| 6 | **Riscos** | Avaliação de Risco LGPD | `/riscos` |
| 7 | **Capacitação** | Programas de Treinamento | `/capacitacao` |
| 8 | **Auditoria** | Plano e Achados | `/auditoria` |
| 9 | **Relatórios** | Dashboard Executivo | `/dashboard` |
| | | Relatórios Operacionais | `/relatorios-operacionais` |
| 10 | **Medidas de Proteção** | Diagnóstico LGPD | `/diagnostico-lgpd` |
| | | Status LGPD | `/empresa-dados-status` |
| | | Maturidade e Sanções | `/painel-maturidade-sancoes` |
| 11 | **Direitos dos Titulares de Dados** | Solicitações | `/solicitacoes-titular` |
| 12 | **Mestre** *(ADMIN_MESTRE)* | Cadastro de Documentos Regulatórios | `/documentos-regulatorios` |
| | | Administração Mestre | `/mestre` |
| | | Auditoria da Plataforma | `/mestre/auditoria-plataforma` |

> O módulo **Mestre** é visível apenas para usuários com perfil `ADMIN_MESTRE` (administrador da plataforma).

---

## Dicionário de Dados

### Convenções

| Símbolo | Significado |
|---|---|
| PK | Chave primária |
| FK | Chave estrangeira |
| NN | Not Null |
| UQ | Unique |

---

### 1. Infraestrutura Multi-Tenant

#### `tenants`
Entidade raiz do modelo multi-tenant. Cada tenant representa uma conta/organização contratante na plataforma.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador único do tenant |
| `nome` | VARCHAR | NN | Nome da organização contratante |
| `criado_em` | DATETIME | NN | Data de criação do tenant |

---

### 2. Estrutura Organizacional

#### `empresas`
Representa as empresas cadastradas dentro de um tenant (pode haver múltiplas filiais).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador da empresa |
| `tenant_id` | INT | FK → tenants, NN | Tenant ao qual a empresa pertence |
| `nome` | VARCHAR | NN | Nome fantasia da empresa |
| `cnpj` | VARCHAR | | CNPJ da empresa |
| `matriz_ou_filial` | VARCHAR | | Indica se é matriz ou filial |
| `razao_social` | VARCHAR | | Razão social completa |
| `cep` | VARCHAR | | CEP do endereço |
| `endereco` | VARCHAR | | Endereço completo |
| `cidade` | VARCHAR | | Município |
| `estado` | VARCHAR | | UF |
| `logo_url` | VARCHAR | | URL da logo da empresa |
| `parametro_maturidade` | INT | FK → parametros_maturidade | Nível de maturidade configurado |
| `termometro_sancoes_id` | INT | FK → termometro_sancoes_administrativas | Nível de risco de sanções |

#### `unidades`
Unidades de negócio dentro de uma empresa.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador da unidade |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa à qual pertence |
| `nome` | VARCHAR | NN | Nome da unidade |
| `descricao` | TEXT | | Descrição da unidade |
| `ativo` | BOOLEAN | NN | Status ativo/inativo |
| `created_at` | DATETIME | NN | Data de criação |

#### `areas`
Áreas organizacionais dentro de uma unidade. Suporta hierarquia via `parent_id` e geolocalização.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador da área |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa |
| `unidade_id` | INT | FK → unidades | Unidade pai |
| `parent_id` | INT | FK → areas | Área pai (hierarquia de áreas) |
| `nome` | VARCHAR | NN | Nome da área |
| `descricao` | TEXT | | Descrição |
| `ativo` | BOOLEAN | NN | Status ativo/inativo |
| `latitude` | DECIMAL | | Latitude geográfica |
| `longitude` | DECIMAL | | Longitude geográfica |
| `created_at` | DATETIME | NN | Data de criação |

#### `subareas`
Primeiro nível de subdivisão de uma área.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `area_id` | INT | FK → areas, NN | Área pai |
| `nome` | VARCHAR | NN | Nome da subárea |
| `descricao` | TEXT | | Descrição |
| `ativo` | BOOLEAN | NN | Status ativo/inativo |
| `created_at` | DATETIME | NN | Data de criação |

#### `subarea2`
Segundo nível de subdivisão de uma subárea.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `subarea_id` | INT | FK → subareas, NN | Subárea pai |
| `nome` | VARCHAR | NN | Nome |
| `descricao` | TEXT | | Descrição |
| `ativo` | BOOLEAN | NN | Status ativo/inativo |
| `created_at` | DATETIME | NN | Data de criação |

#### `area_empresas`
Mapeamento many-to-many entre áreas e empresas.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `area_id` | INT | FK → areas, NN | Área |
| `empresa_id` | INT | FK → empresas, NN | Empresa |

---

### 3. Usuários e Acesso

#### `usuarios`
Contas de acesso ao sistema, vinculadas a um tenant.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador do usuário |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `nome` | VARCHAR | NN | Nome completo |
| `email` | VARCHAR | NN, UQ | E-mail de login |
| `senha_hash` | VARCHAR | NN | Hash bcrypt da senha |
| `foto_url` | VARCHAR | | URL da foto de perfil |
| `criado_em` | DATETIME | NN | Data de criação |
| `empresa_id` | INT | FK → empresas | Empresa principal do usuário |
| `area_id` | INT | FK → areas | Área de lotação |
| `role` | VARCHAR | | Perfil de acesso (ex.: `ADMIN_MESTRE`, `ADMIN`, `USER`) |

---

### 4. Governança

#### `comites`
Comitês internos de privacidade e registros de DPO.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `nome` | VARCHAR | NN | Nome do comitê/DPO |
| `descricao` | TEXT | | Descrição do escopo |
| `status` | VARCHAR | NN | Status (ativo/inativo) |
| `tipo` | ENUM | NN | `COMITE` ou `DPO` |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

#### `comite_membros`
Membros de um comitê com seus papéis.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `comite_id` | INT | FK → comites, NN | Comitê |
| `usuario_id` | INT | FK → usuarios, NN | Usuário membro |
| `papel` | ENUM | NN | `PRESIDENTE`, `SECRETARIO` ou `MEMBRO` |
| `ativo` | BOOLEAN | NN | Status de participação |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

---

### 5. Documentos Regulatórios

#### `documentos_regulatorios`
Catálogo mestre de documentos regulatórios (ex.: RIPD, Política de Privacidade). Gerenciado pelo `ADMIN_MESTRE`.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants | Tenant (nulo = global) |
| `classificacao_id` | INT | FK → classificacoes | Classificação do documento |
| `nome` | VARCHAR | NN | Nome do documento |
| `sigla` | VARCHAR | | Sigla/abreviatura |
| `descricao` | TEXT | | Descrição e finalidade |
| `base_legal` | VARCHAR | | Fundamentação legal |
| `orgao_emissor` | VARCHAR | | Órgão responsável pela norma |
| `obrigatoriedade` | VARCHAR | | Nível de obrigatoriedade |
| `periodicidade` | VARCHAR | | Periodicidade de revisão |
| `exige_responsavel_tecnico` | BOOLEAN | | Exige responsável técnico |
| `exige_assinatura` | BOOLEAN | | Exige assinatura formal |
| `exige_validade` | BOOLEAN | | Possui data de validade |
| `ativo` | BOOLEAN | NN | Status ativo/inativo |
| `created_at` | DATETIME | NN | Data de criação |

#### `documentos_empresa`
Aplicação de documentos regulatórios a uma empresa específica, com status de conformidade.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa |
| `documento_regulatorio_id` | INT | FK → documentos_regulatorios, NN | Documento regulatório |
| `status` | ENUM | NN | `NAO_APLICAVEL`, `PENDENTE`, `EM_ELABORACAO`, `VIGENTE`, `VENCIDO` |
| `data_emissao` | DATE | | Data de emissão do documento |
| `data_validade` | DATE | | Data de validade |
| `responsavel_area_id` | INT | FK → areas | Área responsável |
| `usuario_responsavel_id` | INT | FK → usuarios | Responsável pelo documento |
| `responsavel_tecnico` | VARCHAR | | Nome do responsável técnico externo |
| `observacoes` | TEXT | | Observações gerais |
| `created_at` | DATETIME | NN | Data de criação |

#### `documentos_arquivos`
Arquivos físicos vinculados a um documento de empresa (PDF, laudos, anexos).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `documento_empresa_id` | INT | FK → documentos_empresa, NN | Documento da empresa |
| `tipo_arquivo` | ENUM | NN | `DOCUMENTO_PRINCIPAL`, `LAUDO`, `ANEXO`, `COMPROVANTE`, `OUTRO` |
| `nome_arquivo` | VARCHAR | NN | Nome original do arquivo |
| `caminho_arquivo` | VARCHAR | NN | Caminho de armazenamento |
| `hash_arquivo` | VARCHAR | | Hash para verificação de integridade |
| `versao` | INT | | Número de versão do arquivo |
| `data_upload` | DATETIME | NN | Data/hora do upload |

#### `documento_conteudo`
Versões do conteúdo de um documento, com fluxo de aprovação.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `documento_empresa_id` | INT | FK → documentos_empresa, NN | Documento da empresa |
| `versao` | INT | NN | Número da versão |
| `status` | ENUM | NN | `RASCUNHO`, `EM_REVISAO`, `APROVADO`, `PUBLICADO` |
| `titulo_versao` | VARCHAR | | Título descritivo da versão |
| `html` | LONGTEXT | | Conteúdo em HTML |
| `json_data` | JSON | | Dados estruturados do conteúdo |
| `criado_por_usuario_id` | INT | FK → usuarios | Autor |
| `revisado_por_usuario_id` | INT | FK → usuarios | Revisor |
| `aprovado_por_usuario_id` | INT | FK → usuarios | Aprovador |
| `criado_em` | DATETIME | NN | Data de criação |
| `atualizado_em` | DATETIME | NN | Data de atualização |

#### `documento_workflow_log`
Histórico de transições de status do documento (trilha de auditoria).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `documento_conteudo_id` | INT | FK → documento_conteudo, NN | Conteúdo do documento |
| `de_status` | VARCHAR | | Status de origem da transição |
| `para_status` | ENUM | NN | Status de destino |
| `usuario_id` | INT | FK → usuarios, NN | Usuário que realizou a transição |
| `comentario` | TEXT | | Justificativa ou comentário |
| `criado_em` | DATETIME | NN | Data/hora da transição |

#### `documento_publicacao`
Registro de publicações oficiais de documentos (ex.: PDF gerado).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `documento_conteudo_id` | INT | FK → documento_conteudo, NN | Versão publicada |
| `formato` | ENUM | NN | Formato de publicação (ex.: `PDF`) |
| `caminho_arquivo` | VARCHAR | NN | Caminho do arquivo gerado |
| `hash_arquivo` | VARCHAR | | Hash de integridade |
| `publicado_por_usuario_id` | INT | FK → usuarios, NN | Usuário que publicou |
| `publicado_em` | DATETIME | NN | Data/hora da publicação |

---

### 6. Requisitos Legais

#### `requisito_base`
Biblioteca global de requisitos normativos pré-cadastrados.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `titulo` | VARCHAR | NN | Título do requisito |
| `descricao` | TEXT | | Descrição detalhada |
| `created_at` | DATETIME | NN | Data de criação |

#### `requisitos`
Instâncias de requisitos por tenant, com status e responsabilidade.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `requisito_base_id` | INT | FK → requisito_base | Base global (se importado) |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `titulo` | VARCHAR | NN | Título |
| `descricao` | TEXT | | Descrição |
| `tipo` | ENUM | NN | `LEGAL`, `INTERNO` ou `EXTERNO` |
| `status` | ENUM | NN | `CONFORME`, `NAO_CONFORME`, `EM_ANALISE`, `SEM_ANALISE`, `EM_REANALISE` |
| `origem` | ENUM | | `MUNICIPAL`, `ESTADUAL` ou `FEDERAL` |
| `modo` | ENUM | NN | `ATIVO` ou `RASCUNHO` |
| `criticidade` | VARCHAR | | Nível de criticidade |
| `prioridade` | VARCHAR | | Prioridade de tratamento |
| `classificacao_id` | INT | FK → classificacoes | Classificação temática |
| `area_responsavel_id` | INT | FK → areas | Área responsável |
| `usuario_responsavel_id` | INT | FK → usuarios | Responsável nominal |
| `data_limite_conformidade` | DATE | | Prazo para conformidade |
| `created_at` | DATETIME | NN | Data de criação |

#### `requisito_checkins`
Histórico de verificações periódicas de conformidade de um requisito.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `requisito_id` | INT | FK → requisitos, NN | Requisito verificado |
| `descricao` | TEXT | | Resultado/observação do check-in |
| `data` | DATE | NN | Data da verificação |
| `responsavel` | VARCHAR | | Nome do responsável |
| `anexo` | VARCHAR | | Caminho de arquivo comprobatório |
| `status` | ENUM | NN | Status resultante da verificação |
| `created_at` | DATETIME | NN | Data de criação |

#### `requisito_tarefas`
Tarefas derivadas de um requisito para correção ou adequação.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `requisito_id` | INT | FK → requisitos, NN | Requisito de origem |
| `titulo` | VARCHAR | NN | Título da tarefa |
| `responsavel_id` | INT | FK → usuarios | Responsável |
| `status` | ENUM | NN | `ABERTO` ou `FECHADO` |
| `created_at` | DATETIME | NN | Data de criação |

---

### 7. Inventário de Dados

#### `categorias_dados_pessoais`
Categorias de dados pessoais cadastradas pelo tenant (ex.: dados de identificação, dados financeiros).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `nome` | VARCHAR | NN | Nome da categoria |
| `created_at` | DATETIME | NN | Data de criação |

#### `inventario_dados`
Itens do inventário de dados pessoais tratados pela organização.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `categoria_id` | INT | FK → categorias_dados_pessoais | Categoria do dado |
| `categoria` | VARCHAR | | Descrição textual da categoria |
| `dado_tratado` | VARCHAR | NN | Descrição do dado pessoal tratado |
| `dados_sensiveis` | BOOLEAN | | Indica dado sensível (art. 5º, II, LGPD) |
| `dados_menor` | BOOLEAN | | Indica dado de criança ou adolescente |
| `tempo_armazenamento` | VARCHAR | | Prazo de retenção |
| `local_armazenamento` | VARCHAR | | Onde o dado é armazenado |
| `processo_id` | INT | FK → processos | Processo associado |
| `quantidade_existente` | INT | | Volume de registros existentes |
| `quantidade_inserida_mes` | INT | | Novos registros por mês |
| `quantidade_tratada_mes` | INT | | Registros tratados por mês |
| `principal_agente` | VARCHAR | | Principal agente de tratamento |
| `created_at` | DATETIME | NN | Data de criação |

#### `processos`
Atividades de tratamento de dados. Suporta hierarquia via `parent_id`.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `nome` | VARCHAR | NN | Nome do processo |
| `descricao` | TEXT | | Descrição da atividade |
| `parent_id` | INT | FK → processos | Processo pai (hierarquia) |
| `created_at` | DATETIME | NN | Data de criação |

---

### 8. Diagnóstico LGPD

#### `diagnostico_modelos`
Modelos de questionário de diagnóstico de maturidade LGPD.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants | Tenant (nulo = modelo global) |
| `nome` | VARCHAR | NN | Nome do modelo |
| `descricao` | TEXT | | Descrição |
| `dm_escopo_id` | INT | FK → dm_escopo | Escopo do modelo |
| `versao` | VARCHAR | | Versão do modelo |
| `ativo` | BOOLEAN | NN | Status ativo/inativo |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

#### `diagnostico_perguntas`
Perguntas do questionário de diagnóstico organizadas por domínio e macrodomínio.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants | Tenant |
| `modelo_id` | INT | FK → diagnostico_modelos, NN | Modelo ao qual pertence |
| `codigo` | VARCHAR | | Código de referência da pergunta |
| `dominio` | VARCHAR | NN | Domínio temático (ex.: Governança, Inventário) |
| `macro_dominio` | VARCHAR | | Macrodomínio agrupador |
| `pergunta` | TEXT | NN | Enunciado da pergunta |
| `opcao_0` a `opcao_3` | TEXT | | Opções de resposta (escala 0 a 3) |
| `peso` | DECIMAL | NN | Peso da pergunta no cálculo da nota |
| `ordem` | INT | | Ordem de exibição |
| `ativo` | BOOLEAN | NN | Status ativo/inativo |

#### `diagnostico_execucoes`
Execuções (aplicações) do diagnóstico por empresa.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa avaliada |
| `modelo_id` | INT | FK → diagnostico_modelos, NN | Modelo utilizado |
| `status` | ENUM | NN | Status da execução (ex.: `RASCUNHO`) |
| `nota_geral` | DECIMAL | | Nota geral (0 a 100) |
| `total_peso` | DECIMAL | | Soma dos pesos das perguntas |
| `max_pontos` | DECIMAL | | Pontuação máxima possível |
| `pontos` | DECIMAL | | Pontuação obtida |
| `criado_por_usuario_id` | INT | FK → usuarios | Usuário criador |
| `atualizado_por_usuario_id` | INT | FK → usuarios | Último atualizador |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

#### `diagnostico_respostas`
Respostas individuais por pergunta em uma execução de diagnóstico.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `execucao_id` | INT | FK → diagnostico_execucoes, NN | Execução |
| `pergunta_id` | INT | FK → diagnostico_perguntas, NN | Pergunta respondida |
| `dominio` | VARCHAR | | Domínio da pergunta |
| `macro_dominio` | VARCHAR | | Macrodomínio da pergunta |
| `opcao` | INT | | Opção selecionada (0 a 3) |
| `valor` | DECIMAL | | Pontuação calculada para a resposta |
| `peso` | DECIMAL | | Peso da pergunta no momento da resposta |
| `observacoes` | TEXT | | Observações do respondente |

#### `diagnostico_leads`
Registros de diagnósticos realizados por leads (acesso público, sem login).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants | Tenant de origem |
| `nome` | VARCHAR | NN | Nome do respondente |
| `email` | VARCHAR | NN | E-mail de contato |
| `celular` | VARCHAR | | Telefone/celular |
| `empresa` | VARCHAR | | Nome da empresa |
| `ramo` | VARCHAR | | Ramo de atividade |
| `num_funcionarios` | VARCHAR | | Faixa de número de funcionários |
| `cidade` | VARCHAR | | Cidade |
| `estado` | VARCHAR | | UF |
| `nota_geral` | DECIMAL | | Nota obtida no diagnóstico |
| `resultado_json` | JSON | | Resultado detalhado em JSON |
| `created_at` | DATETIME | NN | Data de criação |

---

### 9. Medidas de Proteção e Maturidade

#### `empresa_dados_status`
Status de proteção de dados por empresa, versionado.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa |
| `status_lgpd_id` | INT | FK → status_lgpd, NN | Status LGPD atribuído |
| `percentual` | DECIMAL | | Percentual de adequação |
| `descricao_sistema` | TEXT | | Descrição dos sistemas envolvidos |
| `comentarios` | TEXT | | Comentários e observações |
| `versao` | INT | NN | Número da versão do status |
| `criado_por_usuario_id` | INT | FK → usuarios | Autor |
| `atualizado_por_usuario_id` | INT | FK → usuarios | Último atualizador |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

#### `parametros_maturidade`
Níveis de maturidade em conformidade LGPD.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `nome` | VARCHAR | NN | Nome do nível (ex.: Inicial, Gerenciado, Otimizado) |
| `descricao` | TEXT | | Critérios do nível |

#### `termometro_sancoes_administrativas`
Termômetro de risco de sanções administrativas pela ANPD.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `nome` | VARCHAR | NN | Nome do nível de risco |
| `sancao` | VARCHAR | | Tipo de sanção correspondente |
| `descricao` | TEXT | | Descrição do risco |

---

### 10. Planos de Ação e Auditoria

#### `planos`
Planos de ação, treinamento ou auditoria.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa |
| `tipo` | ENUM | NN | `ACOES`, `TREINAMENTO` ou `AUDITORIA` |
| `nome` | VARCHAR | NN | Nome do plano |
| `descricao` | TEXT | | Descrição e objetivos |
| `status` | ENUM | NN | `RASCUNHO`, `EM_ANDAMENTO`, `CONCLUIDO`, `CANCELADO` |
| `responsavel_id` | INT | FK → usuarios | Responsável pelo plano |
| `data_inicio` | DATE | | Data de início prevista |
| `data_fim` | DATE | | Data de término prevista |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

#### `matriz_acoes`
Ações individuais de adequação vinculadas a um plano.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa |
| `plano_id` | INT | FK → planos | Plano de origem |
| `acao` | TEXT | NN | Descrição da ação |
| `objetivo` | TEXT | | Objetivo da ação |
| `status` | ENUM | NN | `PLANEJADA`, `EM_ANDAMENTO`, `CONCLUIDA`, `IMPEDIDA` |
| `prioridade` | VARCHAR | | Prioridade (Alta/Média/Baixa) |
| `esforco` | VARCHAR | | Estimativa de esforço |
| `prazo` | DATE | | Prazo de conclusão |
| `status_prazo` | ENUM | | `NAO_APLICAVEL`, `NO_PRAZO`, `ATRASADA` |
| `origem` | VARCHAR | | Módulo de origem da ação |
| `origem_typ` | VARCHAR | | Tipo de entidade de origem |
| `origem_id` | INT | | ID da entidade de origem |
| `responsavel_id` | INT | FK → usuarios | Responsável |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

#### `turmas_treinamento`
Turmas de treinamento vinculadas a um plano de capacitação.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `plano_id` | INT | FK → planos, NN | Plano de treinamento |
| `empresa_id` | INT | FK → empresas, NN | Empresa |
| `tema` | VARCHAR | NN | Tema do treinamento |
| `instrutor` | VARCHAR | | Nome do instrutor |
| `modalidade` | ENUM | NN | `PRESENCIAL`, `ONLINE` ou `HIBRIDO` |
| `data_inicio` | DATE | | Data de início |
| `data_fim` | DATE | | Data de término |
| `carga_horaria` | INT | | Carga horária em horas |
| `local_realizacao` | VARCHAR | | Local (se presencial) |
| `status` | ENUM | NN | `AGENDADA`, `EM_ANDAMENTO`, `CONCLUIDA`, `CANCELADA` |
| `responsavel_id` | INT | FK → usuarios | Responsável pela turma |

#### `auditoria_itens`
Achados de auditoria interna ou externa.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `plano_id` | INT | FK → planos, NN | Plano de auditoria |
| `empresa_id` | INT | FK → empresas, NN | Empresa |
| `descricao` | TEXT | NN | Descrição do achado |
| `tipo` | ENUM | NN | `INTERNA`, `EXTERNA` ou `TERCEIRA_PARTE` |
| `status` | ENUM | NN | `PENDENTE`, `EM_ANDAMENTO`, `CONCLUIDA` |
| `resultado` | ENUM | | `CONFORME`, `NAO_CONFORME`, `EM_ANALISE` |
| `responsavel_id` | INT | FK → usuarios | Responsável |
| `prazo` | DATE | | Prazo de tratamento |
| `requisito_id` | INT | FK → requisitos | Requisito relacionado |
| `processo_id` | INT | FK → processos | Processo auditado |
| `observacao` | TEXT | | Observações adicionais |

---

### 11. Direitos dos Titulares de Dados

#### `solicitacoes_titular`
Registro e acompanhamento das solicitações de titulares de dados (DSAR — Data Subject Access Request).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `empresa_id` | INT | FK → empresas, NN | Empresa receptora |
| `protocolo` | VARCHAR | NN, UQ | Número de protocolo do atendimento |
| `canal_entrada` | VARCHAR | | Canal pelo qual a solicitação foi recebida |
| `nome` | VARCHAR | NN | Nome do titular |
| `cpf` | VARCHAR | | CPF do titular |
| `data_nascimento` | DATE | | Data de nascimento |
| `email` | VARCHAR | | E-mail do titular |
| `telefone` | VARCHAR | | Telefone de contato |
| `endereco` | VARCHAR | | Endereço |
| `tipo_relacao` | ENUM | NN | `CLIENTE`, `EX_CLIENTE`, `COLABORADOR`, `CANDIDATO`, `PARCEIRO`, `OUTRO` |
| `identificador_interno` | VARCHAR | | ID do titular nos sistemas internos |
| `periodo_relacao` | VARCHAR | | Período de relacionamento com a empresa |
| `tipo_solicitacao` | ENUM | NN | `ACESSO`, `CONFIRMACAO`, `CORRECAO`, `ANONIMIZACAO_ELIMINACAO`, `PORTABILIDADE`, `REVOGACAO_CONSENTIMENTO`, `INFORMACOES_COMPARTILHAMENTO`, `OPOSICAO`, `OUTRO` |
| `descricao_pedido` | TEXT | NN | Descrição do pedido |
| `categorias_dados` | TEXT | | Categorias de dados envolvidas |
| `sistemas` | TEXT | | Sistemas onde os dados estão |
| `canal_resposta` | ENUM | | `EMAIL`, `TELEFONE`, `PORTAL`, `OUTRO` |
| `idioma` | VARCHAR | | Idioma preferido |
| `declaracao_veracidade` | BOOLEAN | | Declaração de veracidade das informações |
| `ciente_prazo` | BOOLEAN | | Confirmação de ciência do prazo legal |
| `autorizacao_uso` | BOOLEAN | | Autorização para uso dos dados na resposta |
| `status` | ENUM | NN | `ABERTO`, `EM_ANALISE`, `EM_TRATATIVA`, `CONCLUIDO`, `NEGADO` |
| `responsavel_id` | INT | FK → usuarios | Responsável pelo atendimento |
| `prazo_resposta` | DATE | | Prazo máximo de resposta (15 dias, conforme LGPD) |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

---

### 12. Notificações

#### `inbox_notificacoes`
Central de notificações e alertas dos usuários na plataforma.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `usuario_id` | INT | FK → usuarios, NN | Destinatário |
| `titulo` | VARCHAR | NN | Título da notificação |
| `corpo` | TEXT | | Conteúdo da notificação |
| `tipo` | ENUM | NN | `ALERTA`, `AVISO` ou `INFO` |
| `prioridade` | ENUM | NN | `ALTA`, `MEDIA` ou `BAIXA` |
| `status` | ENUM | NN | `NAO_LIDA`, `LIDA`, `ARQUIVADA` |
| `remetente` | VARCHAR | | Módulo ou usuário remetente |
| `referencia_tipo` | VARCHAR | | Tipo de entidade referenciada |
| `referencia_id` | INT | | ID da entidade referenciada |
| `data_entrega_email` | DATETIME | | Data/hora de entrega por e-mail |
| `data_entrega_sms` | DATETIME | | Data/hora de entrega por SMS |
| `data_entrega_whatsapp` | DATETIME | | Data/hora de entrega por WhatsApp |
| `lido_em` | DATETIME | | Data/hora de leitura |
| `arquivado_em` | DATETIME | | Data/hora de arquivamento |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

---

### 13. Tabelas Auxiliares e de Classificação

#### `classificacoes`
Categorias temáticas para classificar requisitos e documentos.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `nome` | VARCHAR | NN | Nome da classificação |
| `created_at` | DATETIME | NN | Data de criação |

#### `status_lgpd`
Tipos de status de conformidade LGPD disponíveis para classificar empresas.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `nome` | VARCHAR | NN | Nome do status (ex.: Em Adequação, Adequado) |

#### `tenant_tags`
Tags livres para categorizar entidades do sistema.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants, NN | Tenant |
| `entity_type` | ENUM | NN | Tipo de entidade tagueada (ex.: `REQUISITO`) |
| `entity_id` | INT | NN | ID da entidade |
| `tag` | VARCHAR | NN | Valor da tag |

#### `dm_escopo`
Escopos disponíveis para os modelos de diagnóstico.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | INT | PK, NN | Identificador |
| `tenant_id` | INT | FK → tenants | Tenant |
| `nome` | VARCHAR | NN | Nome do escopo |
| `descricao` | TEXT | | Descrição do escopo de aplicação |
| `created_at` | DATETIME | NN | Data de criação |
| `updated_at` | DATETIME | NN | Data de atualização |

---

*Documento gerado em abril de 2026 — Vanttagem / Autoria LGPD e Consultoria.*
