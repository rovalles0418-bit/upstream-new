import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Hash, Headphones, Mic, Send } from 'lucide-react'
import { getJson, postJson } from '../api/client'

function waterLabel(type) {
  if (type === 'lake') return 'Lake'
  return 'Pond'
}

export default function PondDetailPage() {
  const { pondId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [payload, setPayload] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const [note, setNote] = useState('')
  const [echoes, setEchoes] = useState([])
  const [draft, setDraft] = useState('')

  const load = useCallback(() => {
    setErr('')
    getJson(`/circles/${pondId}`)
      .then(setPayload)
      .catch((e) => setErr(e.message || 'Failed to load place'))
  }, [pondId])

  useEffect(() => {
    load()
  }, [load])

  const circle = payload?.circle
  const textChannels = useMemo(() => {
    if (!circle) return []
    return circle.textChannels ?? []
  }, [circle])
  const voiceChannels = useMemo(() => {
    if (!circle) return []
    return circle.voiceChannels ?? []
  }, [circle])

  const channelParam = searchParams.get('channel')
  const activeText = useMemo(() => {
    if (!textChannels.length) return null
    const byParam = channelParam && textChannels.find((c) => c.id === channelParam)
    return byParam || textChannels[0]
  }, [textChannels, channelParam])

  const activeVoice = useMemo(() => {
    if (!channelParam) return null
    return voiceChannels.find((c) => c.id === channelParam) || null
  }, [voiceChannels, channelParam])

  const isVoice = Boolean(activeVoice && activeVoice.id === channelParam)

  useEffect(() => {
    if (!circle || !textChannels.length) return
    if (channelParam) return
    setSearchParams({ channel: textChannels[0].id }, { replace: true })
  }, [circle, textChannels, channelParam, setSearchParams])

  function pickChannel(ch) {
    setSearchParams({ channel: ch.id }, { replace: true })
    setDraft('')
    setNote('')
    setEchoes([])
  }

  async function action(path) {
    if (!pondId) return
    setBusy(path)
    setNote('')
    setEchoes([])
    try {
      const res = await postJson(`/circles/${pondId}/${path}`)
      if (path === 'invite') setNote(res.message || 'Invite ready.')
      else if (path === 'join') setNote('You are in.')
      else setNote('Home pond updated.')
      if (Array.isArray(res.botEchoes) && res.botEchoes.length) setEchoes(res.botEchoes)
      load()
    } catch (e) {
      setErr(e.message || 'Action failed')
    } finally {
      setBusy('')
    }
  }

  if (payload?.laneLocked) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Link
          to="/ponds"
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-[var(--up-accent)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to Ponds &amp; Lakes
        </Link>
        <p className="rounded-xl border border-amber-500/35 bg-amber-950/30 px-4 py-3 text-sm text-amber-100">
          {payload.notice}
        </p>
      </div>
    )
  }

  if (err && !circle) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Link
          to="/ponds"
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-[var(--up-accent)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back
        </Link>
        <p className="rounded-xl border border-red-500/30 bg-red-950/35 px-3 py-2 text-sm text-red-100">{err}</p>
      </div>
    )
  }

  if (!circle) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-40 rounded-lg bg-white/10" />
        <div className="h-32 rounded-2xl bg-white/5" />
      </div>
    )
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-3 sm:gap-4">
      <div className="flex flex-col gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Link
            to="/ponds"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--up-accent)] hover:underline sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Ponds &amp; Lakes
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-balance text-xl font-semibold text-white sm:text-2xl">{circle.title}</h1>
            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/70">
              {waterLabel(circle.waterType)}
            </span>
          </div>
          <p className="mt-1 max-w-prose text-pretty text-sm text-[var(--up-muted)]">{circle.description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            disabled={Boolean(busy) || circle.joined}
            onClick={() => action('join')}
            className="rounded-xl px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 sm:text-sm"
            style={{
              background: 'linear-gradient(120deg, color-mix(in oklab, var(--up-accent) 50%, #0c1a3a), #0a0f18)',
              boxShadow: '0 0 calc(16px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 22%, transparent)',
            }}
          >
            {circle.joined ? 'Joined' : 'Join'}
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => action('select')}
            className={`rounded-xl border px-3 py-2 text-xs font-medium sm:text-sm ${
              circle.selected ? 'border-[color:var(--up-accent)] text-white' : 'border-white/20 text-white/80'
            }`}
          >
            {circle.selected ? 'Home' : 'Set home'}
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => action('invite')}
            className="rounded-xl border border-white/20 px-3 py-2 text-xs font-medium text-white/80 sm:text-sm"
          >
            Invite
          </button>
        </div>
      </div>

      {err ? <p className="text-sm text-red-300">{err}</p> : null}
      {note ? (
        <p
          className="rounded-xl border px-3 py-2 text-sm"
          style={{
            borderColor: 'color-mix(in oklab, var(--up-accent) 35%, transparent)',
            background: 'color-mix(in oklab, var(--up-accent) 8%, #041018)',
            color: 'color-mix(in oklab, var(--up-accent) 75%, white)',
          }}
        >
          {note}
        </p>
      ) : null}
      {echoes.length > 0 ? (
        <ul className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-xs text-white/75">
          {echoes.map((line, i) => (
            <li key={`${line.id}-${i}`} className="border-l-2 border-[color:var(--up-accent)] py-1 pl-2">
              {line.text}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex min-h-[min(70vh,32rem)] flex-1 flex-col gap-3 md:min-h-[min(75vh,36rem)] md:flex-row md:gap-4">
        <aside
          className="flex w-full shrink-0 flex-col rounded-2xl border md:w-56 lg:w-64"
          style={{
            borderColor: 'var(--up-line)',
            background: 'color-mix(in oklab, var(--up-bg) 88%, #050810)',
          }}
        >
          <nav className="max-h-[40vh] overflow-y-auto p-2 md:max-h-none md:flex-1" aria-label="Channels">
            <p className="px-2 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-white/40">Text</p>
            <ul className="space-y-0.5">
              {textChannels.map((ch) => {
                const active = !isVoice && activeText?.id === ch.id
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => pickChannel(ch)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${
                        active ? 'bg-white/12 text-white' : 'text-white/65 hover:bg-white/6 hover:text-white'
                      }`}
                    >
                      <Hash className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                      <span className="truncate">{ch.name}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/40">Voice</p>
            <ul className="space-y-0.5">
              {voiceChannels.map((ch) => {
                const active = isVoice && activeVoice?.id === ch.id
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => pickChannel(ch)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${
                        active ? 'bg-white/12 text-white' : 'text-white/65 hover:bg-white/6 hover:text-white'
                      }`}
                    >
                      <Mic className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                      <span className="truncate">{ch.name}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>

        <section
          className="flex min-h-0 min-w-0 flex-1 flex-col rounded-2xl border"
          style={{
            borderColor: 'var(--up-line)',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.2))',
          }}
        >
          {isVoice && activeVoice ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{
                  background: 'var(--up-accent-soft)',
                  color: 'var(--up-accent)',
                  boxShadow: '0 0 calc(28px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 35%, transparent)',
                }}
              >
                <Headphones className="h-8 w-8" strokeWidth={1.5} aria-hidden />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">{activeVoice.name}</h2>
                <p className="mt-2 max-w-sm text-sm text-[var(--up-muted)]">
                  Voice channel — live audio would connect here. For now this is a presence room tied to this place.
                </p>
              </div>
            </div>
          ) : (
            <>
              <header className="border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2 text-white">
                  <Hash className="h-5 w-5 text-[var(--up-accent)]" aria-hidden />
                  <h2 className="truncate text-base font-semibold sm:text-lg">{activeText?.name ?? 'channel'}</h2>
                </div>
                <p className="mt-1 text-xs text-[var(--up-muted)] sm:text-sm">
                  Text channel in <span className="text-white/80">{circle.title}</span> — messages stay in-demo.
                </p>
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
                <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white/80">
                  <span className="font-semibold text-[var(--up-accent)]">Upstream</span>
                  <span className="ml-2 text-xs text-white/45">system</span>
                  <p className="mt-1 text-white/75">Welcome to #{activeText?.name}. Be kind, stay curious.</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white/80">
                  <span className="font-semibold text-white">Ripple bot</span>
                  <p className="mt-1 text-white/70">New channels inherit this place&apos;s vibe settings.</p>
                </div>
              </div>
              <footer className="border-t border-white/10 p-3 sm:p-4">
                <div className="flex gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message #${activeText?.name ?? 'channel'}`}
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[color:var(--up-accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    className="inline-flex shrink-0 items-center justify-center rounded-xl px-3 text-white disabled:opacity-40"
                    style={{
                      background: 'linear-gradient(120deg, color-mix(in oklab, var(--up-accent) 55%, #0c1a3a), #0a0f18)',
                    }}
                    disabled={!draft.trim()}
                    title="Demo: compose only"
                  >
                    <Send className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <p className="mt-2 text-center text-[10px] text-white/40">Sending is disabled in the demo build.</p>
              </footer>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
