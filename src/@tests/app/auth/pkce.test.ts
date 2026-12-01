import { webcrypto } from 'node:crypto'
import { expect, it, describe, vi } from 'vitest'
import { createCodeChallenge, randomString } from '@/app/auth/pkce'

// Node 18 (usado no CI) não expõe `crypto` global como o navegador
vi.stubGlobal('crypto', webcrypto)

describe('pkce', () => {
  it('should create the S256 challenge from the RFC 7636 example', async () => {
    const challenge = await createCodeChallenge(
      'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
    )

    expect(challenge).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')
  })

  it('should generate url-safe random strings that differ', () => {
    const first = randomString(48)

    expect(first).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(first.length).toBeGreaterThanOrEqual(43)
    expect(randomString(48)).not.toBe(first)
  })
})
