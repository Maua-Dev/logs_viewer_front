import { expect, it, describe } from 'vitest'
import { isTokenExpired, parseJwt } from '@/app/auth/token-storage'

function fakeJwt(payload: object) {
  // JWT real: JSON em UTF-8 -> base64url
  const encode = (value: object) =>
    btoa(
      String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value)))
    )
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  return `${encode({ alg: 'RS256' })}.${encode(payload)}.signature`
}

describe('token storage helpers', () => {
  it('should read the claims from the payload', () => {
    const claims = parseJwt(fakeJwt({ email: 'alice@maua.br', name: 'Álice' }))

    expect(claims?.email).toBe('alice@maua.br')
    expect(claims?.name).toBe('Álice')
  })

  it('should return null for a malformed token', () => {
    expect(parseJwt('not-a-jwt')).toBeNull()
  })

  it('should detect expired tokens, with a safety margin', () => {
    const now = Math.floor(Date.now() / 1000)

    expect(isTokenExpired(fakeJwt({ exp: now + 3600 }))).toBe(false)
    expect(isTokenExpired(fakeJwt({ exp: now - 10 }))).toBe(true)
    expect(isTokenExpired(fakeJwt({ exp: now + 10 }), 30)).toBe(true)
    expect(isTokenExpired(fakeJwt({}))).toBe(true)
  })
})
