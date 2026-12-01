import { STAGE } from '../enums/stage'

type Environments = {
  apiUrl: string
  stage: STAGE
  authDomain: string
  userPoolClientId: string
}

// nenhuma URL fica no código: o CD injeta tudo no build
// - VITE_LOGS_URL e VITE_USERPOOL_CLIENT_ID vêm do SSM da logs_viewer_api
// - VITE_AUTH_DOMAIN vem da var AUTH_DOMAIN do GitHub (domínio do Hosted UI do Cognito)
export const environments: Environments = {
  apiUrl: import.meta.env.VITE_LOGS_URL || '',
  stage: (import.meta.env.VITE_STAGE as STAGE) || STAGE.TEST,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN || '',
  userPoolClientId: import.meta.env.VITE_USERPOOL_CLIENT_ID || ''
}
