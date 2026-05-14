import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { postJson } from '../api/client'
import { useApp } from '../context/AppContext'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { refreshSummary, logout, user } = useApp()
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function clearBadge() {
    setErr('')
    setMsg('')
    try {
      await postJson('/summary/clear-settings-badge')
      await refreshSummary()
      setMsg('Settings notifications cleared.')
    } catch (e) {
      setErr(e.message || 'Request failed')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-white">Settings</h1>
      <p className="text-sm text-white/55">Account, privacy, and upstream preferences.</p>

      {err ? (
        <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-200">{err}</p>
      ) : null}
      {msg ? (
        <p className="rounded-lg bg-emerald-950/40 px-3 py-2 text-sm text-emerald-100">{msg}</p>
      ) : null}

      <section className="rounded-2xl border border-white/10 bg-[#0a1320] p-4">
        <h2 className="text-sm font-semibold text-white">Account</h2>
        <p className="mt-1 text-xs text-white/45">
          Signed in as <span className="text-white/80">{user?.email}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            to="/terms"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm text-white/85 hover:bg-white/5"
          >
            Terms of Service
          </Link>
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/welcome', { replace: true })
            }}
            className="rounded-xl border border-red-500/35 bg-red-950/25 px-4 py-2 text-sm font-medium text-red-100 hover:bg-red-950/40"
          >
            Sign out
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0a1320] p-4">
        <h2 className="text-sm font-semibold text-white">Notifications</h2>
        <p className="mt-1 text-xs text-white/45">Clear the red badge on the Settings tab in the bottom bar.</p>
        <button
          type="button"
          onClick={clearBadge}
          className="mt-3 rounded-xl border border-white/15 px-4 py-2 text-sm text-white/85 hover:bg-white/5"
        >
          Clear settings badge
        </button>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0a1320] p-4">
        <h2 className="text-sm font-semibold text-white">About</h2>
        <p className="mt-2 text-xs text-white/55">
          Production checklist: HTTPS, managed hosting for the API, and a TURN/STUN provider before real voice or video
          rooms go wide.
        </p>
        <p className="mt-2 text-xs text-white/45">
          Local preview: run <code className="rounded bg-black/30 px-1 py-0.5 text-[11px]">npm run dev</code> from the
          monorepo root so this UI can reach the Express API.
        </p>
      </section>
    </div>
  )
}
