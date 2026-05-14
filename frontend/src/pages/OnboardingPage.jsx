import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getJson, postJson, setAuthToken } from '../api/client'
import { useApp } from '../context/AppContext'

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { refreshUser, user } = useApp()
  const [termsVersion, setTermsVersion] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getJson('/legal/terms')
      .then((d) => setTermsVersion(d.version || ''))
      .catch(() => setTermsVersion(''))
  }, [])

  useEffect(() => {
    if (user?.displayName) setName((n) => n || user.displayName)
  }, [user])

  async function finish() {
    if (!accepted) {
      setErr('Please accept the Terms of Service to continue.')
      return
    }
    setBusy(true)
    setErr('')
    try {
      await postJson('/auth/onboarding', {
        acceptedTos: true,
        termsVersion,
        displayName: name.trim() || user?.displayName,
      })
      await refreshUser()
      navigate('/', { replace: true })
    } catch (e) {
      setErr(e.message || 'Could not complete onboarding')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-10"
      style={{ background: 'var(--up-bg)' }}
    >
      <div className="rounded-2xl border border-white/10 bg-black/30 p-6 backdrop-blur-md">
        <h1 className="text-xl font-semibold text-white">Finish setup</h1>
        <p className="mt-2 text-sm text-white/55">
          Confirm how you appear, and accept the current Terms of Service (including customization and automated
          moderation).
        </p>

        {err ? <p className="mt-3 rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-2 text-sm text-red-100">{err}</p> : null}

        <label className="mt-5 block text-xs font-medium text-white/55">
          Display name (global chat & profile)
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none ring-[color:var(--up-accent)] focus:ring-1"
            minLength={2}
            maxLength={48}
          />
        </label>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-black/25 p-4">
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1" />
          <span className="text-sm text-white/75">
            I have read and agree to the{' '}
            <Link to="/terms" className="text-[color:var(--up-accent)] hover:underline">
              Terms of Service
            </Link>
            {termsVersion ? (
              <>
                {' '}
                (version <span className="font-mono text-white/90">{termsVersion}</span>)
              </>
            ) : null}
            , including sections on <strong className="text-white/90">customization</strong> and{' '}
            <strong className="text-white/90">moderation</strong>.
          </span>
        </label>

        <button
          type="button"
          disabled={busy || !termsVersion}
          onClick={finish}
          className="mt-6 w-full rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-50"
          style={{
            background: 'linear-gradient(120deg, color-mix(in oklab, var(--up-accent) 60%, #0a1428), #0b1220)',
            boxShadow: '0 0 22px color-mix(in oklab, var(--up-accent) 25%, transparent)',
          }}
        >
          {busy ? 'Saving…' : 'Enter Upstream'}
        </button>
      </div>
    </div>
  )
}
