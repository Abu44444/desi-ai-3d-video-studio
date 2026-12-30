import { verifySupabaseAccessToken } from '../../src/server/supabaseAuth'

type ApiRequest = {
  method?: string
  headers: Record<string, string | string[] | undefined>
}
type ApiResponse = {
  status(code: number): ApiResponse
  setHeader(name: string, value: string): void
  json(value: unknown): void
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const allowedOrigin = process.env.APP_ORIGIN
  const requestOrigin = req.headers.origin
  if (requestOrigin && (!allowedOrigin || requestOrigin !== allowedOrigin)) {
    return res.status(403).json({ ok: false, error: 'origin_not_allowed' })
  }
  if (requestOrigin && allowedOrigin) {
    res.setHeader('access-control-allow-origin', allowedOrigin)
    res.setHeader('vary', 'Origin')
  }
  res.setHeader('cache-control', 'no-store')
  res.setHeader('content-type', 'application/json; charset=utf-8')

  if (req.method !== 'GET') {
    res.setHeader('allow', 'GET')
    return res.status(405).json({ ok: false, error: 'method_not_allowed' })
  }

  const authorization = req.headers.authorization
  const header = Array.isArray(authorization) ? authorization[0] : authorization
  const match = typeof header === 'string' ? /^Bearer ([^\s]+)$/.exec(header) : null
  if (!match) return res.status(401).json({ ok: false, error: 'unauthorized' })

  const supabaseUrl = process.env.SUPABASE_URL
  const anonKey = process.env.SUPABASE_ANON_KEY
  const allowedEmails = process.env.AUTH_ALLOWED_EMAILS
  if (!supabaseUrl || !anonKey || !allowedEmails) {
    return res.status(503).json({ ok: false, error: 'auth_not_configured' })
  }

  const result = await verifySupabaseAccessToken(match[1], { supabaseUrl, anonKey, allowedEmails })
  if (!result.ok) return res.status(result.status).json({ ok: false, error: result.code })

  return res.status(200).json({ ok: true, user: result.user })
}
