import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Waves } from 'lucide-react'
import { postJson, setAuthToken } from '../api/client'
import { useApp } from '../context/AppContext'

export default function WelcomePage() {
  const navigate = useNavigate()
  const loc = useLocation()
  const { refreshUser, user, authLoading } = useApp()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')

  const from = loc.state?.from && typeof loc.state.from === 'string' ? loc.state.from : '/'

  useEffect(() => {
    if (authLoading) return
    if (user?.onboardingComplete) navigate(from, { replace: true })
    else if (user && !user.onboardingComplete) navigate('/onboarding', { replace: true })
  }, [authLoading, user, navigate, from])

  async function submit() {
    setErr('')
    setBusy(mode)
    try {
      const path = mode === 'signup' ? '/auth/signup' : '/auth/signin'
      const body =
        mode === 'signup'
          ? { email, password, displayName: displayName || email.split('@')[0] }
          : { email, password }
      const data = await postJson(path, body)
      setAuthToken(data.token)
      await refreshUser()
      if (data.user?.onboardingComplete) navigate(from, { replace: true })
      else navigate('/onboarding', { replace: true })
    } catch (e) {
      setErr(e.message || 'Something went wrong')
    } finally {
      setBusy('')
    }
  }

  async function oauthSim(provider) {
    setErr('')
    setBusy(provider)
    try {
      const data = await postJson('/auth/oauth/simulate', { provider })
      setAuthToken(data.token)
      await refreshUser()
      navigate('/onboarding', { replace: true })
    } catch (e) {
      setErr(e.message || 'OAuth simulation failed')
    } finally {
      setBusy('')
    }
  }

  if (authLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center text-sm text-white/50"
        style={{ background: 'var(--up-bg)' }}
      >
        Loading…
      </div>
    )
  }

  return (
    <div
      className="flex min-h-screen flex-col justify-center px-5 py-10"
      style={{
        background:
          'radial-gradient(120% 80% at 50% -20%, color-mix(in oklab, var(--up-accent) 14%, transparent), var(--up-bg) 55%)',
      }}
    >
      <div className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-black/35 p-6 shadow-2xl backdrop-blur-md">
        <div className="mb-6 flex items-center gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-xl"
            style={{
              background: 'var(--up-accent-soft)',
              color: 'var(--up-accent)',
              boxShadow: '0 0 22px color-mix(in oklab, var(--up-accent) 35%, transparent)',
            }}
          >
            <Waves className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-xl font-semibold text-white">Welcome to Upstream</h1>
            <p className="text-xs text-white/50">Sign in to continue. New accounts complete a short onboarding.</p>
          </div>
        </div>

        <div className="mb-4 flex rounded-xl border border-white/10 bg-black/25 p-0.5">
          {['signin', 'signup'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                mode === m ? 'bg-white/10 text-white' : 'text-white/45 hover:text-white/75'
              }`}
            >
              {m === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          ))}
        </div>

        {err ? <p className="mb-3 rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-2 text-sm text-red-100">{err}</p> : null}

        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          {mode === 'signup' ? (
            <label className="block text-xs font-medium text-white/55">
              Display name
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none ring-[color:var(--up-accent)] focus:ring-1"
                placeholder="How you appear in global chat"
                autoComplete="nickname"
              />
            </label>
          ) : null}
          <label className="block text-xs font-medium text-white/55">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none ring-[color:var(--up-accent)] focus:ring-1"
              autoComplete="email"
            />
          </label>
          <label className="block text-xs font-medium text-white/55">
            Password
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none ring-[color:var(--up-accent)] focus:ring-1"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </label>
          <button
            type="submit"
            disabled={Boolean(busy)}
            className="mt-1 rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-50"
            style={{
              background: 'linear-gradient(120deg, color-mix(in oklab, var(--up-accent) 65%, #0a1428), #0b1220)',
              boxShadow: '0 0 24px color-mix(in oklab, var(--up-accent) 28%, transparent)',
            }}
          >
            {busy === mode ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[10px] font-semibold uppercase tracking-wide text-white/35">Or preview OAuth</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <p className="mb-3 text-[11px] leading-relaxed text-white/45">
          Google, Apple, Microsoft, and GitHub buttons below use a <strong className="text-white/70">simulated</strong>{' '}
          one-tap identity for demos. Production installs wire real OpenID Connect using environment variables (see{' '}
          <code className="rounded bg-black/40 px-1">GET /api/auth/providers</code>).
        </p>

        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'google', label: 'Google' },
            { id: 'apple', label: 'Apple' },
            { id: 'microsoft', label: 'Microsoft' },
            { id: 'github', label: 'GitHub' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={Boolean(busy)}
              onClick={() => oauthSim(p.id)}
              className="rounded-xl border border-white/12 bg-white/5 py-2.5 text-xs font-semibold text-white/85 hover:bg-white/10 disabled:opacity-50"
            >
              {busy === p.id ? '…' : p.label}
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-white/40">
          <Link to="/terms" className="text-[color:var(--up-accent)] hover:underline">
            Terms of Service
          </Link>{' '}
          · Customization & moderation apply to everyone.
        </p>
      </div>
    </div>
  )
}
