import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bot, UserPlus, Users, Wifi } from 'lucide-react'
import { getJson, postJson } from '../api/client'
import { useApp } from '../context/AppContext'
import GlowCard from '../components/GlowCard'

export default function MessagesPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const friendsRef = useRef(null)
  const { refreshSummary, refreshAppearance } = useApp()
  const [lane, setLane] = useState('main')
  const [shadowHeadline, setShadowHeadline] = useState('')
  const [shadowNote, setShadowNote] = useState('')
  const [requests, setRequests] = useState([])
  const [friends, setFriends] = useState([])
  const [bots, setBots] = useState([])
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')

  const load = () => {
    setErr('')
    getJson('/messages/inbox')
      .then((d) => {
        setLane(d.lane ?? 'main')
        setShadowHeadline(d.shadowHeadline ?? '')
        setShadowNote(d.shadowNote ?? '')
        setRequests(d.requests ?? [])
        setFriends(d.friends ?? [])
        setBots(d.practiceBots ?? [])
      })
      .catch((e) => setErr(e.message || 'Failed to load inbox'))
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (location.hash !== '#friends') return
    requestAnimationFrame(() => {
      friendsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [location.hash])

  async function accept(id) {
    setBusy(id)
    try {
      await postJson(`/messages/requests/${id}/accept`)
      await refreshSummary()
      load()
      navigate(`/messages/${id}`)
    } catch (e) {
      setErr(e.message || 'Accept failed')
    } finally {
      setBusy('')
    }
  }

  async function remakeFromShadow() {
    if (
      !window.confirm(
        'Remake your profile and return to the main river? This permanently deletes all growth progress, pond joins, friends, and message history. This cannot be undone.',
      )
    ) {
      return
    }
    setBusy('remake')
    setErr('')
    try {
      await postJson('/moderation/shadow/remake')
      await refreshSummary()
      await refreshAppearance()
      load()
    } catch (e) {
      setErr(e.message || 'Remake failed')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" style={{ color: 'var(--up-accent)' }}>
          Messages
        </h1>
        <p className="mt-1 text-sm text-[var(--up-muted)]">Requests, friends, and practice bots for safe experiments.</p>
      </div>

      {err ? (
        <p className="rounded-xl border border-red-500/30 bg-red-950/35 px-3 py-2 text-sm text-red-100">{err}</p>
      ) : null}

      {lane === 'shadow' ? (
        <GlowCard className="space-y-3 border border-amber-500/30 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-200">{shadowHeadline || 'Diverted lane'}</p>
          <p className="text-sm leading-relaxed text-white/80">{shadowNote}</p>
          <button
            type="button"
            disabled={busy === 'remake'}
            onClick={remakeFromShadow}
            className="w-full rounded-xl border border-amber-400/50 bg-amber-950/40 py-2.5 text-sm font-semibold text-amber-100 hover:bg-amber-950/55 disabled:opacity-50"
          >
            {busy === 'remake' ? 'Rebuilding…' : 'Remake profile & return (lose everything)'}
          </button>
        </GlowCard>
      ) : null}

      <GlowCard className="p-4">
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
          <Bot className="h-4 w-4" style={{ color: 'var(--up-accent)' }} />
          {lane === 'shadow' ? 'Diverted lane chats' : 'Practice bots'}
        </h2>
        <p className="text-xs text-[var(--up-muted)]">
          {lane === 'shadow'
            ? 'Only others in this lane (and these safety sims) are reachable until you remake or earn your way back.'
            : 'Rule-based sims — poke them to preview how chat cadence and pond banter will feel when live traffic arrives.'}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {bots.map((b) => (
            <li key={b.id}>
              <Link
                to={`/messages/${b.id}`}
                className="flex items-center gap-3 rounded-xl border border-white/5 bg-black/20 p-3 transition hover:border-[color:color-mix(in_oklab,var(--up-accent)_40%,transparent)]"
              >
                <img src={b.avatarUrl} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-white/10" />
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium text-white">
                    {b.name}
                    <span className="rounded-full border border-white/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white/50">
                      Sim
                    </span>
                  </p>
                  <p className="text-xs text-[var(--up-muted)]">{b.bio}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </GlowCard>

      {lane !== 'shadow' ? (
        <>
          <GlowCard className="p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <UserPlus className="h-4 w-4" style={{ color: 'var(--up-accent)' }} />
              Friend requests
            </h2>
            {requests.length === 0 ? (
              <p className="text-sm text-[var(--up-muted)]">No pending requests.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {requests.map((u) => (
                  <li
                    key={u.id}
                    className="flex flex-col gap-3 rounded-xl border border-white/5 up-elevated p-3 sm:flex-row sm:items-center"
                  >
                    <img
                      src={u.avatarUrl}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white">{u.name}</p>
                      <p className="text-sm text-[var(--up-muted)]">{u.bio}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/messages/${u.id}`}
                        className="rounded-full border border-white/20 px-3 py-2 text-center text-sm text-white/85 hover:bg-white/5"
                      >
                        Message
                      </Link>
                      <button
                        type="button"
                        disabled={busy === u.id}
                        onClick={() => accept(u.id)}
                        className="rounded-full px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                        style={{ background: 'color-mix(in oklab, var(--up-accent) 45%, #0a2830)' }}
                      >
                        {busy === u.id ? '…' : 'Accept'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </GlowCard>

          <div ref={friendsRef} id="friends" className="scroll-mt-28">
          <GlowCard className="p-4">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
              <Users className="h-4 w-4 text-sky-400" />
              Friends
            </h2>
            {friends.length === 0 ? (
              <p className="text-sm text-[var(--up-muted)]">Accepted friends land here for quick threads.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {friends.map((u) => (
                  <li key={u.id}>
                    <Link
                      to={`/messages/${u.id}`}
                      className="flex items-center gap-3 rounded-xl border border-white/5 bg-black/20 p-3 hover:border-[color:color-mix(in_oklab,var(--up-accent)_35%,transparent)]"
                    >
                      <img src={u.avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                      <span className="font-medium text-white">{u.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </GlowCard>
          </div>
        </>
      ) : null}

      <GlowCard className="p-4">
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
          <Wifi className="h-4 w-4 text-violet-400" />
          LAN nearby
        </h2>
        <p className="text-sm text-[var(--up-muted)]">Quiet until you are on the same segment — then it gets chatty.</p>
      </GlowCard>
    </div>
  )
}
