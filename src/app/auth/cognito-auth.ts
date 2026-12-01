/* eslint-disable camelcase -- nomes de campos do protocolo OAuth2 */
import axios from 'axios'
import { environments } from '@/utils/env/enviroments'
import { createCodeChallenge, randomString } from './pkce'
import { isTokenExpired, parseJwt, tokenStorage } from './token-storage'

const VERIFIER_KEY = 'pkceVerifier'
const STATE_KEY = 'oauthState'

// Hosted UI do Cognito, mesmo fluxo do portal_interno_front (authorization code),
// mas com PKCE e app client sem secret: nada sensível vai no bundle
const authBaseUrl = () => `https://${environments.authDomain}`
export const getRedirectUri = () => `${window.location.origin}/login`

type TokenResponse = {
  id_token: string
  refresh_token?: string
}

export async function startLogin(): Promise<void> {
  const verifier = randomString(48)
  const state = randomString(16)
  sessionStorage.setItem(VERIFIER_KEY, verifier)
  sessionStorage.setItem(STATE_KEY, state)

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: environments.userPoolClientId,
    redirect_uri: getRedirectUri(),
    scope: 'openid email profile',
    state,
    code_challenge: await createCodeChallenge(verifier),
    code_challenge_method: 'S256'
  })
  window.location.replace(`${authBaseUrl()}/oauth2/authorize?${params}`)
}

async function requestTokens(body: Record<string, string>) {
  const { data } = await axios.post<TokenResponse>(
    `${authBaseUrl()}/oauth2/token`,
    new URLSearchParams({ client_id: environments.userPoolClientId, ...body }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  )
  return data
}

/** Troca o `code` devolvido pelo Hosted UI pelos tokens e guarda no localStorage. */
export async function finishLogin(code: string, state: string | null) {
  const verifier = sessionStorage.getItem(VERIFIER_KEY)
  const expectedState = sessionStorage.getItem(STATE_KEY)
  sessionStorage.removeItem(VERIFIER_KEY)
  sessionStorage.removeItem(STATE_KEY)

  if (!verifier || !state || state !== expectedState) {
    throw new Error('Invalid OAuth state')
  }

  const data = await requestTokens({
    grant_type: 'authorization_code',
    code,
    redirect_uri: getRedirectUri(),
    code_verifier: verifier
  })
  if (!data.id_token) throw new Error('Invalid token response')

  tokenStorage.save({
    idToken: data.id_token,
    refreshToken: data.refresh_token
  })
}

let refreshing: Promise<string | null> | null = null

/** Renova o ID token com o refresh token. Chamadas simultâneas compartilham a mesma requisição. */
export function refreshSession(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) return Promise.resolve(null)

  refreshing ??= requestTokens({
    grant_type: 'refresh_token',
    refresh_token: refreshToken
  })
    .then((data) => {
      tokenStorage.save({ idToken: data.id_token })
      return data.id_token
    })
    .catch(() => {
      tokenStorage.clear()
      return null
    })
    .finally(() => {
      refreshing = null
    })

  return refreshing
}

/** ID token válido (renovando se estiver perto de expirar) ou null se não há sessão. */
export async function getValidIdToken(): Promise<string | null> {
  const idToken = tokenStorage.getIdToken()
  if (idToken && !isTokenExpired(idToken)) return idToken
  return await refreshSession()
}

export function hasSession(): boolean {
  return !!tokenStorage.getIdToken() || !!tokenStorage.getRefreshToken()
}

export function getCurrentUser() {
  const idToken = tokenStorage.getIdToken()
  return idToken ? parseJwt(idToken) : null
}

export function logout() {
  tokenStorage.clear()
  const params = new URLSearchParams({
    client_id: environments.userPoolClientId,
    logout_uri: `${window.location.origin}/`
  })
  window.location.replace(`${authBaseUrl()}/logout?${params}`)
}
