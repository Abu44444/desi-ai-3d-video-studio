export type SupabaseAuthConfig = {
  supabaseUrl: string
  anonKey: string
}

export type VerifiedUser = { id: string }
export type AuthVerification =
  | { ok: true; user: VerifiedUser }
  | { ok: false; status: 401 | 503; code: 'unauthorized' | 'auth_unavailable' }

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>

/** Verify the access token with Supabase Auth. Never decode or trust JWT claims locally. */
export async function verifySupabaseAccessToken(
  accessToken: string,
  config: SupabaseAuthConfig,
  fetcher: FetchLike = fetch,
): Promise<AuthVerification> {
  if (!accessToken || accessToken.length > 8192 || /\s/.test(accessToken)) {
    return { ok: false, status: 401, code: 'unauthorized' }
  }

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
      !payload.id
    ) {
      return { ok: false, status: 503, code: 'auth_unavailable' }
    }

    return { ok: true, user: { id: payload.id } }
  } catch {
    return { ok: false, status: 503, code: 'auth_unavailable' }
  }
}
