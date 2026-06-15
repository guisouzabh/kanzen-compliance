# POC OnlyOffice no modulo de documentos

## Objetivo

Editar arquivos `.docx` enviados no modal **Arquivos do documento** usando o ONLYOFFICE Document Server em Docker.

## Arquitetura da POC

- O backend continua sendo o dono do arquivo em `arquivos-s3`.
- O frontend abre o editor dentro do modal via `DocsAPI.DocEditor`.
- O ONLYOFFICE baixa o `.docx` por uma URL temporaria gerada pelo backend.
- Ao salvar, o ONLYOFFICE chama o `callbackUrl` e o backend sobrescreve o arquivo fisico da POC.

## Variaveis locais importantes

No `.env` do backend:

```env
ONLYOFFICE_JWT_SECRET=dev_onlyoffice_secret_123
ONLYOFFICE_DOCUMENT_SERVER_URL=http://localhost:8082
ONLYOFFICE_PUBLIC_API_BASE_URL=http://host.docker.internal:3001/api/v1
PORT=3001
```

Regra de arquiteto: `ONLYOFFICE_DOCUMENT_SERVER_URL` e a URL de callback/download nao precisam ser iguais.
O browser usa `localhost:8082` para abrir o editor. O container usa `ONLYOFFICE_PUBLIC_API_BASE_URL`
para acessar o backend da maquina host.

Se a porta `3000` estiver livre, voce pode usar `3000`. Nesta POC local, usamos `3001` porque havia
outro container ocupando `3000`.

No `rlk-front/.env.local`:

```env
VITE_API_PROXY_TARGET=http://localhost:3001
```

## Como rodar localmente

1. Subir ONLYOFFICE e banco:

```bash
docker compose -f docker-compose.onlyoffice.yml up -d
```

2. Subir backend:

```bash
npm run dev
```

3. Subir frontend:

```bash
npm --prefix rlk-front run dev
```

4. Abrir o sistema, acessar o modulo de documentos, clicar em **Arquivos**, enviar um `.docx` e clicar em **Editar online**.

## Limites assumidos nesta POC

- Edicao online apenas para `.docx`.
- `.doc` pode ser enviado, mas nao editado no ONLYOFFICE nesta etapa.
- O callback sobrescreve o arquivo atual; versionamento imutavel deve ser a proxima evolucao.
- A POC usa segredo de desenvolvimento. Em producao, gere um segredo forte e mantenha o Document Server atras de HTTPS.
