const ID_TOKEN = 'idToken'
const REFRESH_TOKEN = 'refreshToken'

export type TokenClaims = {
  email?: string
  name?: string
  exp?: number
}

export type Tokens = {
  idToken: string
  refreshToken?: string
}

export function parseJwt(token: string): TokenClaims | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4)
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((char) => '%' + char.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    )
    return JSON.parse(json) as TokenClaims
  } catch {
    return null
  }
}

/** Expirado (ou a menos de `skewSeconds` de expirar). */
export function isTokenExpired(token: string, skewSeconds = 30): boolean {
  const exp = parseJwt(token)?.exp
  if (!exp) return true
  return exp * 1000 - skewSeconds * 1000 <= Date.now()
}

export const tokenStorage = {
  getIdToken: () => localStorage.getItem(ID_TOKEN),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN),
  save({ idToken, refreshToken }: Tokens) {
    localStorage.setItem(ID_TOKEN, idToken)
    // o refresh token só vem na troca do code; no refresh o Cognito não devolve outro
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN, refreshToken)
  },
  clear() {
    localStorage.removeItem(ID_TOKEN)
    localStorage.removeItem(REFRESH_TOKEN)
  }
}
