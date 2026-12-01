# DevWatch (logs_viewer_front) 📜🖥️

**DevWatch** é a interface para **ver os logs das Lambdas da Dev. Community** (CloudWatch), consumindo a [`logs_viewer_api`](https://github.com/Maua-Dev/logs_viewer_api).

1. Escolha o **ambiente** (DEV, HML ou PRD; padrão PRD) e o **projeto** (ex: Reservation). Os projetos e Lambdas listados são os do ambiente escolhido.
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

Qualquer usuário do user pool pode ver os logs (mesma decisão do `devmaua_go`).

## Variáveis de ambiente

Nenhuma URL fica no código. O CD injeta no build:

| Variável | Origem |
|---|---|
| `VITE_LOGS_URL` | SSM da `logs_viewer_api` (`/logsviewerstackapi/{stage}/api/url`) |
| `VITE_USERPOOL_CLIENT_ID` | SSM da `logs_viewer_api` (`/logsviewerstackapi/{stage}/cognito/client_id`) |
| `VITE_AUTH_DOMAIN` | Var `AUTH_DOMAIN` do GitHub (a mesma do Portal Interno; domínio do Hosted UI, sem `https://`) |
| `VITE_STAGE` | `prod` (CD); `test` = mocks, sem login e sem rede |

## Rodando localmente

```bash
cp .env.example .env     # VITE_STAGE=test: dados mockados, sem login
npm install
npm run dev              # http://localhost:3000
npm run test
npm run lint
```

Para apontar para a API real, use `VITE_STAGE=prod`, `VITE_LOGS_URL`, `VITE_AUTH_DOMAIN` e `VITE_USERPOOL_CLIENT_ID` (o app client de produção só aceita o callback de `https://devwatch.devmaua.com/login`, então o login real só funciona no domínio publicado).

## Deploy (CD)

Uma única branch e um único site: push em **`prod`** → build, CDK (`LogsViewerStackFrontprod` = S3 + CloudFront + certificado ACM por DNS + Route 53 em `devwatch.devmaua.com`), upload e invalidação do cache. Os ambientes DEV e HML são só um filtro na tela: a `logs_viewer_api` lê o CloudWatch das três contas.

- **Environment:** `prod`
- **Vars do environment:** `AWS_DEPLOY_ROLE_ARN`, `AUTH_DOMAIN` (`auth.devmaua.com`), `DOMAIN_NAME` (`devwatch.devmaua.com`), `HOSTED_ZONE_ID`, `HOSTED_ZONE_NAME` (`devmaua.com`)
- **Ordem:** faça o deploy da `logs_viewer_api` primeiro (o front falha se os parâmetros SSM ainda não existirem).

O domínio do front (`DOMAIN_NAME`) precisa estar em `LOGS_VIEWER_COGNITO_CALLBACK_URLS` na `logs_viewer_api` (como `https://<domínio>/login`), senão o Hosted UI recusa o redirect.
