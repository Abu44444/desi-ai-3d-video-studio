import { describe, expect, it, vi } from 'vitest'
import { verifySupabaseAccessToken } from './supabaseAuth'

const config = {
  supabaseUrl: 'https://example.supabase.co',
  anonKey: 'public-anon-key',
  allowedEmails: 'private@example.com,second@example.com',
}

describe('Supabase access-token verification', () => {
  it('asks Supabase Auth to verify the bearer token and returns only the user id', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      id: 'user-123',
      email: 'private@example.com',
    }), { status: 200 }))

    await expect(verifySupabaseAccessToken('valid-token', config, fetcher))
      .resolves.toEqual({ ok: true, user: { id: 'user-123' } })

    expect(fetcher).toHaveBeenCalledWith(
      new URL('https://example.supabase.co/auth/v1/user'),
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          apikey: 'public-anon-key',
          authorization: 'Bearer valid-token',
        }),
      }),
    )
  })

  it('rejects accounts outside the exact two-email allowlist', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'other', email: 'outsider@example.com' }), { status: 200 }))
    await expect(verifySupabaseAccessToken('valid-token', config, fetcher))
      .resolves.toEqual({ ok: false, status: 403, code: 'account_not_allowed' })
  })

  it('fails closed unless exactly two distinct valid emails are configured', async () => {
    const fetcher = vi.fn()
    await expect(verifySupabaseAccessToken('valid-token', { ...config, allowedEmails: 'one@example.com' }, fetcher))
      .resolves.toEqual({ ok: false, status: 503, code: 'auth_unavailable' })
    await expect(verifySupabaseAccessToken('valid-token', { ...config, allowedEmails: 'one@example.com,one@example.com' }, fetcher))
      .resolves.toEqual({ ok: false, status: 503, code: 'auth_unavailable' })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('rejects missing, whitespace-containing and oversized tokens without a network call', async () => {
    const fetcher = vi.fn()
    await expect(verifySupabaseAccessToken('', config, fetcher))
      .resolves.toEqual({ ok: false, status: 401, code: 'unauthorized' })
    await expect(verifySupabaseAccessToken('bad token', config, fetcher))
      .resolves.toEqual({ ok: false, status: 401, code: 'unauthorized' })
    await expect(verifySupabaseAccessToken('x'.repeat(8193), config, fetcher))
      .resolves.toEqual({ ok: false, status: 401, code: 'unauthorized' })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('maps rejected tokens to 401 and provider outages to 503', async () => {
    const rejected = vi.fn().mockResolvedValue(new Response('', { status: 401 }))
    const unavailable = vi.fn().mockResolvedValue(new Response('', { status: 503 }))
    await expect(verifySupabaseAccessToken('expired', config, rejected))
      .resolves.toEqual({ ok: false, status: 401, code: 'unauthorized' })
    await expect(verifySupabaseAccessToken('valid-token', config, unavailable))
      .resolves.toEqual({ ok: false, status: 503, code: 'auth_unavailable' })
  })

  it('fails closed for invalid configuration and network errors', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('network failure'))
    await expect(verifySupabaseAccessToken('valid-token', {
      supabaseUrl: 'not-a-url',
      anonKey: 'key',
      allowedEmails: 'private@example.com,second@example.com',
    })).resolves.toEqual({ ok: false, status: 503, code: 'auth_unavailable' })
    await expect(verifySupabaseAccessToken('valid-token', config, fetcher))
      .resolves.toEqual({ ok: false, status: 503, code: 'auth_unavailable' })
  })
})
