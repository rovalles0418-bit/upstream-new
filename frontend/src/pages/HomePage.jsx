import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { getJson } from '../api/client'
import { useApp } from '../context/AppContext'

const categories = ['News', 'Tech', 'Science']

export default function HomePage() {
  const { online, setOnline, summary } = useApp()
  const [category, setCategory] = useState('News')
  const [open, setOpen] = useState(false)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function onDoc(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setErr('')
    const q = new URLSearchParams({ category })
    getJson(`/stream/articles?${q}`)
      .then((d) => {
        if (!cancelled) setArticles(d.articles ?? [])
      })
      .catch((e) => {
        if (!cancelled) setErr(e.message || 'Failed to load stream')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [category])

  return (
    <div className="flex flex-col gap-4">
      {summary?.moderation?.shadowActive ? (
        <p className="rounded-xl border border-amber-500/40 bg-amber-950/25 px-3 py-2 text-xs text-amber-100">
          Diverted lane active — main feed still visible, but Ponds &amp; Lakes / Growth / most messages are restricted.
          Open Messages to remake or use shadow chats only.
        </p>
      ) : null}
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-xl font-semibold text-lime-400">Home / Feed</h1>
        <button
          type="button"
          onClick={() => setOnline((o) => !o)}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80"
        >
          <span
            className={`h-2 w-2 rounded-full ${online ? 'bg-lime-400 shadow-[0_0_8px_#a3e635]' : 'bg-zinc-500'}`}
          />
          {online ? 'Online' : 'Away'}
        </button>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0a1320] p-4 shadow-lg">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white">Stream</h2>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="flex items-center gap-1 rounded-lg border border-blue-500/40 bg-blue-950/40 px-2 py-1 text-xs text-blue-200"
            >
              {category}
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </button>
            {open ? (
              <ul className="absolute right-0 z-10 mt-1 min-w-[8rem] overflow-hidden rounded-lg border border-white/10 bg-[#0f121d] py-1 text-sm shadow-xl">
                {categories.map((c) => (
                  <li key={c}>
                    <button
                      type="button"
                      className="block w-full px-3 py-2 text-left text-white/90 hover:bg-white/10"
                      onClick={() => {
                        setCategory(c)
                        setOpen(false)
                      }}
                    >
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        <p className="mb-3 text-xs text-white/50">Ranked by your Stream algorithm from the Flow page.</p>
        <p className="mb-3 text-[11px] text-white/40">
          Ordering also follows your <strong className="text-white/55">Profile → Home feed algorithm</strong> weights
          (recency vs authority vs variety).
        </p>

        {err ? (
          <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-200">{err}</p>
        ) : null}
        {loading ? (
          <p className="text-sm text-white/50">Loading stream…</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {articles.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => a.url && window.open(a.url, '_blank', 'noopener,noreferrer')}
                  className="flex w-full gap-3 rounded-xl border border-white/5 bg-[#0f121d] p-3 text-left transition hover:border-blue-500/30"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-400/90">
                      {a.category}
                    </p>
                    <p className="mt-1 font-medium text-white">{a.title}</p>
                    <p className="mt-1 text-xs text-white/45">
                      {a.source} • Score {a.score} • Tap anywhere to open
                    </p>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border border-teal-500/30 bg-teal-500/10 text-xs font-semibold text-teal-300">
                    {a.freshness}%
                    <span className="text-[9px] font-normal text-white/50">fresh</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
