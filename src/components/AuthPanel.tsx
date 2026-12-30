import { useState } from 'react'

type AuthSession = { access_token?: string; user?: { id?: string; email?: string } }
type AuthMode = 'signin' | 'signup'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export function AuthPanel() {
  const [mode, setMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userId, setUserId] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit() {
    setMessage('')
    if (!supabaseUrl || !supabaseAnonKey) {
      setMessage('Authentication configured नहीं है। VITE_SUPABASE_URL और VITE_SUPABASE_ANON_KEY जोड़ने होंगे।')
      return
    }
    if (!email.trim() || !password) {
      setMessage('Email और password दोनों भरें।')
      return
    }

    setBusy(true)
    try {
      const base = supabaseUrl.replace(/\/$/, '')
      const endpoint = mode === 'signup'
        ? base + '/auth/v1/signup'
        : base + '/auth/v1/token?grant_type=password'
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', apikey: supabaseAnonKey },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const payload: unknown = await response.json().catch(() => ({}))
      if (!response.ok) {
        const detail = payload && typeof payload === 'object' && 'msg' in payload && typeof payload.msg === 'string'
          ? payload.msg
          : 'Authentication request असफल हुआ।'
        throw new Error(detail)
      }

      const session = payload as AuthSession
      if (!session.access_token) {
        setMessage('Signup request स्वीकार हुई। Email confirmation की जरूरत हो सकती है; confirmation के बाद sign in करें।')
        setMode('signin')
        return
      }

      const verified = await fetch('/api/auth/session', {
        method: 'GET',
        headers: { authorization: 'Bearer ' + session.access_token },
        cache: 'no-store',
      })
      const result: unknown = await verified.json().catch(() => ({}))
      if (!verified.ok || !result || typeof result !== 'object' || !('ok' in result) || result.ok !== true || !('user' in result) || !result.user || typeof result.user !== 'object' || !('id' in result.user) || typeof result.user.id !== 'string') {
        throw new Error('Supabase sign-in हुआ, लेकिन server verification पूरी नहीं हुई। Backend configuration जाँचें।')
      }
      setUserId(result.user.id)
      setPassword('')
      setMessage('Server-verified session सक्रिय है। Token केवल इस page की memory में रखा गया है।')
    } catch (error) {
      setUserId('')
      setMessage(error instanceof Error ? error.message : 'Authentication पूरी नहीं हुई।')
    } finally {
      setBusy(false)
    }
  }

  return <section className="content-panel auth-panel">
    <p className="eyebrow">SECURE ACCOUNT · SUPABASE AUTH</p>
    <h2>Account Authentication</h2>
    {userId ? <>
      <p className="validation-ok">Server verified · User ID: {userId}</p>
      <p className="small-warning">यह session page memory में है। Refresh करने पर sign in दोबारा करना होगा।</p>
      <button className="secondary-button" type="button" onClick={() => { setUserId(''); setMessage('इस page की session state साफ कर दी गई।') }}>Sign out</button>
    </> : <>
      <div className="button-row">
        <button className={mode === 'signin' ? 'primary-button' : 'secondary-button'} type="button" onClick={() => setMode('signin')}>Sign in</button>
        <button className={mode === 'signup' ? 'primary-button' : 'secondary-button'} type="button" onClick={() => setMode('signup')}>Create account</button>
      </div>
      <label>Email<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} /></label>
      <label>Password<input type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} /></label>
      <button className="primary-button" type="button" disabled={busy} onClick={() => void submit()}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in securely' : 'Create account'}</button>
    </>}
    {message && <p role="status" className="auth-message">{message}</p>}
    {!supabaseUrl || !supabaseAnonKey
      ? <p className="small-warning">Setup pending: client Supabase URL और anon/publishable key configure नहीं हैं। कोई login request नहीं भेजी जाएगी।</p>
      : <p className="small-warning">Provider API keys यहाँ इस्तेमाल नहीं होतीं। Supabase anon key public client configuration है; service-role key कभी यहाँ न डालें।</p>}
  </section>
}
