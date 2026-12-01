# logs_viewer_front 📜🖥️

Interface para **ver os logs das Lambdas da Dev. Community** (CloudWatch), consumindo a [`logs_viewer_api`](https://github.com/Maua-Dev/logs_viewer_api).

1. Escolha o **projeto** (ex: Reservation).
2. Escolha a **Lambda** (módulo/rota), agrupadas por repositório (`reservation_api · back`, `reservation_front · front`…) — ou "Todas as Lambdas do projeto".
3. Filtre por **período** (presets ou datas personalizadas), **nível** (erro, aviso, info, debug, plataforma), **texto / request id** e quantidade de linhas.
4. A tabela mostra horário, nível, Lambda, request id e mensagem (clique na linha para expandir; clique no request id para seguir uma invocação).

Os logs aparecem **mais recentes primeiro**. Como o CloudWatch pagina do início para o fim do período, "Carregar mais" traz os eventos seguintes (mais recentes) — para ver o fim de um período grande, use um preset curto.

## Arquitetura

Mesma organização dos demais fronts (hexagonal):

```bash
src
├── app                 # React: pages, components, hooks, auth (Cognito Hosted UI + PKCE)
├── application
│   └── usecase         # get-projects, get-project-lambdas, get-logs
├── domain
│   ├── entities
│   └── interfaces      # LogRepositoryInterface
├── infrastructure
│   ├── factories       # escolhe mock (test) ou http (dev/homolog/prod)
│   ├── http            # axios + ID token Cognito
│   └── repositories    # http e mock
├── services
├── utils               # enums e env
└── @tests
```

## Autenticação (Cognito)

Usa os **usuários do Cognito que já existem** (user pool do Portal Interno), no mesmo fluxo do `portal_interno_front`: botão "Entrar" → Hosted UI do Cognito → volta em `/login?code=...` → troca do code por tokens → ID token no header `Authorization`. Diferenças: usa **PKCE** e um app client **sem secret** (próprio deste projeto, criado pelo CD da API), então nada sensível vai no bundle. Em caso de 401 o token é renovado com o refresh token; sem sucesso, volta para o login.

Quem pode ver os logs é definido pela var `LOGS_VIEWER_ALLOWED_EMAILS` da API (um login válido sem estar na lista recebe 403).

## Variáveis de ambiente

Nenhuma URL fica no código. O CD injeta no build:

| Variável | Origem |
|---|---|
| `VITE_LOGS_URL` | SSM da `logs_viewer_api` (`/logsviewerstackapi/{stage}/api/url`) |
| `VITE_USERPOOL_CLIENT_ID` | SSM da `logs_viewer_api` (`/logsviewerstackapi/{stage}/cognito/client_id`) |
| `VITE_AUTH_DOMAIN` | Var `AUTH_DOMAIN` do GitHub (a mesma do Portal Interno; domínio do Hosted UI, sem `https://`) |
| `VITE_STAGE` | `dev` / `homolog` / `prod` (CD); `test` = mocks, sem login e sem rede |

## Rodando localmente

```bash
cp .env.example .env     # VITE_STAGE=test: dados mockados, sem login
npm install
npm run dev              # http://localhost:3000
npm run test
npm run lint
```

Para apontar para uma API real, use `VITE_STAGE=dev`, `VITE_LOGS_URL`, `VITE_AUTH_DOMAIN` e `VITE_USERPOOL_CLIENT_ID` (o callback `http://localhost:3000/login` já é aceito pelo app client).

## Deploy (CD)

Push em `dev`, `homolog` ou `prod`: build, CDK (`LogsViewerStackFront{stage}` = S3 + CloudFront + Route 53), upload e invalidação do cache.

- **Secrets (organização):** `AWS_ACCOUNT_ID_DEV|HOML|PROD`, `*_HOSTED_ZONE_ID`, `*_ACM_DEVMAUA_CERTIFICATE_ARN`
- **Vars:** `AUTH_DOMAIN`, `DOMAIN_NAME` (domínio do front), `*_HOSTED_ZONE_NAME`, `AWS_BUCKET_ASSETS`
- **Ordem:** faça o deploy da `logs_viewer_api` primeiro (o front falha se o parâmetro SSM ainda não existir). Front e API precisam estar na mesma região.

O domínio do front (`DOMAIN_NAME`) precisa estar em `LOGS_VIEWER_COGNITO_CALLBACK_URLS` na `logs_viewer_api` (como `https://<domínio>/login`), senão o Hosted UI recusa o redirect. Se o domínio mudar, refaça o deploy da API.
