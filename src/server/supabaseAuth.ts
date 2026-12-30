export type SupabaseAuthConfig = {
  supabaseUrl: string
  anonKey: string
  allowedEmails: string
}

export type VerifiedUser = { id: string }
export type AuthVerification =
  | { ok: true; user: VerifiedUser }
  | { ok: false; status: 401 | 403 | 503; code: 'unauthorized' | 'account_not_allowed' | 'auth_unavailable' }

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>

function parsePrivateEmailAllowlist(value: string): Set<string> | null {
  const emails = value.split(',').map(email => email.trim().toLowerCase()).filter(Boolean)
  if (emails.length !== 2 || new Set(emails).size !== 2) return null
  if (emails.some(email => email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return null
  return new Set(emails)
}

/** Verify the access token with Supabase Auth and enforce the two-account private allowlist. */
export async function verifySupabaseAccessToken(
  accessToken: string,
  config: SupabaseAuthConfig,
  fetcher: FetchLike = fetch,
): Promise<AuthVerification> {
  if (!accessToken || accessToken.length > 8192 || /\s/.test(accessToken)) {
    return { ok: false, status: 401, code: 'unauthorized' }
  }

  const allowedEmails = parsePrivateEmailAllowlist(config.allowedEmails)
  if (!allowedEmails) return { ok: false, status: 503, code: 'auth_unavailable' }

  let authUrl: URL
  try {
    authUrl = new URL(config.supabaseUrl)
  } catch {
    return { ok: false, status: 503, code: 'auth_unavailable' }
  }

  if (
    (authUrl.protocol !== 'https:' && authUrl.hostname !== 'localhost' && authUrl.hostname !== '127.0.0.1') ||
    !config.anonKey.trim()
  ) {
    return { ok: false, status: 503, code: 'auth_unavailable' }
  }

  try {
    const response = await fetcher(new URL('/auth/v1/user', authUrl), {
      method: 'GET',
      headers: {
        apikey: config.anonKey,
        authorization: `Bearer ${accessToken}`,
        accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    })

    if (response.status === 401 || response.status === 403) {
      return { ok: false, status: 401, code: 'unauthorized' }
    }
    if (!response.ok) return { ok: false, status: 503, code: 'auth_unavailable' }

    const payload: unknown = await response.json()
    if (
      !payload ||
      typeof payload !== 'object' ||
      !('id' in payload) ||
      typeof payload.id !== 'string' ||
      !payload.id ||
      !('email' in payload) ||
      typeof payload.email !== 'string'
    ) {
      return { ok: false, status: 503, code: 'auth_unavailable' }
    }

    if (!allowedEmails.has(payload.email.trim().toLowerCase())) {
      return { ok: false, status: 403, code: 'account_not_allowed' }
    }

    return { ok: true, user: { id: payload.id } }
  } catch {
    return { ok: false, status: 503, code: 'auth_unavailable' }
  }
}
