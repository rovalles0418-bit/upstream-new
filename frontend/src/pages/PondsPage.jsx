import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Droplets, Hash, Mic, ChevronRight } from 'lucide-react'
import { getJson, postJson } from '../api/client'

function waterLabel(type) {
  if (type === 'lake') return 'Lake'
  return 'Pond'
}

export default function PondsPage() {
  const [ponds, setPonds] = useState([])
  const [laneLocked, setLaneLocked] = useState(false)
  const [laneNotice, setLaneNotice] = useState('')
  const [err, setErr] = useState('')
  const [note, setNote] = useState('')
  const [echoes, setEchoes] = useState([])
  const [busy, setBusy] = useState('')

  const load = () => {
    setErr('')
    getJson('/circles')
      .then((d) => {
        setLaneLocked(Boolean(d.laneLocked))
        setLaneNotice(d.notice ?? '')
        setPonds(d.circles ?? [])
      })
      .catch((e) => setErr(e.message || 'Failed to load places'))
  }

  useEffect(() => {
    load()
  }, [])

  async function action(path, id) {
    const key = `${path}-${id}`
    setBusy(key)
    setNote('')
    setEchoes([])
    try {
      const res = await postJson(`/circles/${id}/${path}`)
      if (path === 'invite') setNote(res.message || 'Invite ready.')
      else if (path === 'join') setNote('You are in — open the place to browse channels.')
      else setNote('Home pond updated.')
      if (Array.isArray(res.botEchoes) && res.botEchoes.length) {
        setEchoes(res.botEchoes)
      }
      load()
    } catch (e) {
      setErr(e.message || 'Action failed')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 sm:gap-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--up-muted)]">Community</p>
            <h1 className="mt-1 text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Ponds &amp; Lakes
            </h1>
            <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed text-[var(--up-muted)] sm:text-base">
              Each place works like a calm server: text channels for threads, voice channels for presence. Tap a card to
              open it.
            </p>
          </div>
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:h-14 sm:w-14"
            style={{
              background: 'var(--up-accent-soft)',
              color: 'var(--up-accent)',
              boxShadow: '0 0 calc(24px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 30%, transparent)',
            }}
            aria-hidden
          >
            <Droplets className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.75} />
          </div>
        </div>
      </header>

      {err ? (
        <p className="rounded-xl border border-red-500/30 bg-red-950/35 px-3 py-2 text-sm text-red-100">{err}</p>
      ) : null}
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
        <div
          className="rounded-xl border px-3 py-3 text-xs leading-relaxed text-white/80"
          style={{
            borderColor: 'color-mix(in oklab, var(--up-accent) 22%, transparent)',
            background: 'linear-gradient(135deg, rgba(0,0,0,0.35), color-mix(in oklab, var(--up-accent) 6%, transparent))',
            boxShadow: '0 0 calc(28px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 18%, transparent)',
          }}
        >
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-white/45">Sim feedback</p>
          <ul className="space-y-2">
            {echoes.map((line, i) => (
              <li key={`${line.id}-${i}`} className="border-l-2 border-[color:var(--up-accent)] pl-2">
                {line.text}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {laneLocked ? (
        <p className="rounded-xl border border-amber-500/35 bg-amber-950/30 px-3 py-2 text-sm text-amber-100">
          {laneNotice}
        </p>
      ) : null}

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-2">
        {ponds.map((p) => {
          const textN = p.textChannels?.length ?? 0
          const voiceN = p.voiceChannels?.length ?? 0
          return (
            <li key={p.id}>
              <article
                className="group flex h-full flex-col overflow-hidden rounded-2xl border transition hover:border-white/25"
                style={{
                  borderColor: 'var(--up-line)',
                  background:
                    'linear-gradient(165deg, color-mix(in oklab, var(--up-accent) 8%, rgba(6,10,18,0.92)), rgba(6,10,18,0.98))',
                  boxShadow: '0 0 calc(20px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 12%, transparent)',
                }}
              >
                <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/70">
                        {waterLabel(p.waterType)}
                      </span>
                      <h2 className="mt-2 text-lg font-semibold text-white sm:text-xl">{p.title}</h2>
                    </div>
                  </div>
                  <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--up-muted)]">{p.description}</p>
                  <div className="flex flex-wrap gap-2 text-[11px] text-white/55">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-black/25 px-2 py-1">
                      <Hash className="h-3.5 w-3.5" aria-hidden />
                      {textN} text
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-black/25 px-2 py-1">
                      <Mic className="h-3.5 w-3.5" aria-hidden />
                      {voiceN} voice
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 border-t border-white/10 pt-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <Link
                      to={`/ponds/${p.id}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition group-hover:brightness-110"
                      style={{
                        background:
                          'linear-gradient(120deg, color-mix(in oklab, var(--up-accent) 55%, #0c1a3a), #0a0f18)',
                        boxShadow: '0 0 calc(22px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 25%, transparent)',
                      }}
                    >
                      Open place
                      <ChevronRight className="h-4 w-4 opacity-80" aria-hidden />
                    </Link>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={Boolean(busy) || p.joined}
                        onClick={() => action('join', p.id)}
                        className="rounded-xl border border-white/18 px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/5 disabled:opacity-50 sm:text-sm"
                      >
                        {p.joined ? 'Joined' : 'Join'}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => action('select', p.id)}
                        className={`rounded-xl border px-3 py-2 text-xs font-medium sm:text-sm ${
                          p.selected ? 'text-white' : 'border-white/18 text-white/80 hover:bg-white/5'
                        }`}
                        style={
                          p.selected
                            ? {
                                borderColor: 'var(--up-accent)',
                                boxShadow:
                                  '0 0 calc(14px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 22%, transparent)',
                              }
                            : undefined
                        }
                      >
                        {p.selected ? 'Home' : 'Set home'}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => action('invite', p.id)}
                        className="rounded-xl border border-white/18 px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/5 sm:text-sm"
                      >
                        Invite
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
