import { useState } from 'react'

type AuthSession = { access_token?: string }

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export function AuthPanel({ onAuthorized }: { onAuthorized: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userId, setUserId] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit() {
    setMessage('')
    if (!supabaseUrl || !supabaseAnonKey) {
      setMessage('Authentication अभी configure नहीं है।')
      return
    }
    if (!email.trim() || !password) {
      setMessage('अपनी अधिकृत Email ID और password भरें।')
      return
    }

    setBusy(true)
    try {
      const base = supabaseUrl.replace(/\/$/, '')
      const response = await fetch(base + '/auth/v1/token?grant_type=password', {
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
      onAuthorized()
      setMessage('निजी खाते की server verification सफल हुई।')
    } catch (error) {
      setUserId('')
      setMessage(error instanceof Error ? error.message : 'Authentication पूरी नहीं हुई।')
    } finally {
      setBusy(false)
    }
  }

  return <section className="content-panel auth-panel">
    <p className="eyebrow">PRIVATE ACCOUNT ACCESS</p>
    <h2>Private Login</h2>
    {userId ? <>
      <p className="validation-ok">Server verified · User ID: {userId}</p>
      <p className="small-warning">यह session page memory में है। Refresh करने पर sign in दोबारा करना होगा।</p>
      <button className="secondary-button" type="button" onClick={() => { setUserId(''); setMessage('इस page की session state साफ कर दी गई।') }}>Sign out</button>
    </> : <>
      <label>Email<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} /></label>
      <button className="primary-button" type="button" disabled={busy} onClick={() => void submit()}>{busy ? 'जाँच हो रही है…' : 'Private Login'}</button>
    </>}
    {message && <p role="status" className="auth-message">{message}</p>}
    {!supabaseUrl || !supabaseAnonKey
      ? <p className="small-warning">Setup pending: Supabase URL और public key configure नहीं हैं।</p>
      : <p className="small-warning">Provider API keys यहाँ इस्तेमाल नहीं होतीं। Supabase anon key public client configuration है; service-role key कभी यहाँ न डालें।</p>}
  </section>
}
