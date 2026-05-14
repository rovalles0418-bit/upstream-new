import { useEffect, useState } from 'react'
import { Info } from 'lucide-react'
import { getJson, patchJson, postJson } from '../api/client'
import { useApp } from '../context/AppContext'

export default function FlowPage() {
  const { summary } = useApp()
  const [slider, setSlider] = useState(50)
  const [url, setUrl] = useState('https://example.com/article')
  const [flow, setFlow] = useState(null)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [vibeInfoOpen, setVibeInfoOpen] = useState(false)

  const load = () => {
    getJson('/flow')
      .then(setFlow)
      .catch((e) => setErr(e.message || 'Failed to load Flow'))
  }

  useEffect(() => {
    load()
  }, [])

  async function addArticle() {
    setBusy('add')
    setErr('')
    setMsg('')
    try {
      await postJson('/flow/articles', { url })
      setMsg('Article queued for your stream.')
      setUrl('https://example.com/article')
    } catch (e) {
      setErr(e.message || 'Could not add article')
    } finally {
      setBusy('')
    }
  }

  async function setArchetype(name) {
    setBusy(`arch-${name}`)
    setErr('')
    try {
      const d = await patchJson('/flow/archetype', { archetype: name })
      setFlow((f) => (f ? { ...f, profile: { ...f.profile, ...d.profile } } : f))
    } catch (e) {
      setErr(e.message || 'Update failed')
    } finally {
      setBusy('')
    }
  }

  const archetypes = flow?.archetypes ?? ['Bone', 'Phoenix', 'Floral', 'Mist']
  const profile = flow?.profile

  return (
    <div className="flex flex-col gap-4">
      {summary?.moderation?.shadowActive ? (
        <p className="rounded-xl border border-amber-500/40 bg-amber-950/25 px-3 py-2 text-xs text-amber-100">
          Flow tools that write to the main river are paused in diverted lane (articles & archetype saves will error).
        </p>
      ) : null}
      <h1 className="text-xl font-semibold text-emerald-200/90">Flow</h1>

      <div className="rounded-full border border-white/10 bg-[#0a1320] px-3 py-2">
        <input
          type="range"
          min={0}
          max={100}
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          className="w-full accent-teal-500"
        />
      </div>

      {err ? (
        <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-200">{err}</p>
      ) : null}
      {msg ? (
        <p className="rounded-lg bg-emerald-950/40 px-3 py-2 text-sm text-emerald-200">{msg}</p>
      ) : null}

      <section className="rounded-2xl border border-white/10 bg-[#0a1320] p-4">
        <h2 className="text-sm font-semibold text-emerald-100">Add External Articles</h2>
        <p className="mt-1 text-xs text-white/50">
          Paste article URLs to process and add to your news stream. They&apos;ll be ranked with your stream
          algorithm.
        </p>
        <div className="mt-3 flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0f121d] px-3 py-2 text-sm text-white outline-none ring-teal-500/30 focus:ring-2"
            placeholder="https://example.com/article"
          />
          <button
            type="button"
            disabled={busy === 'add'}
            onClick={addArticle}
            className="shrink-0 rounded-xl border border-emerald-500/50 bg-emerald-950/40 px-3 py-2 text-sm font-medium text-emerald-200 hover:bg-emerald-900/40 disabled:opacity-50"
          >
            + Add
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0a1320] p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Vibe Evolution</h2>
          <div className="relative">
            <button
              type="button"
              onClick={() => setVibeInfoOpen((v) => !v)}
              className="rounded-full p-1.5 text-white/40 transition hover:bg-white/10 hover:text-white/80"
              aria-expanded={vibeInfoOpen}
              aria-label="About vibe evolution"
            >
              <Info className="h-4 w-4" />
            </button>
            {vibeInfoOpen ? (
              <div className="absolute right-0 z-20 mt-1 w-[min(20rem,calc(100vw-2.5rem)))] rounded-xl border border-white/15 bg-[#0b1220] p-3 text-xs leading-relaxed text-white/75 shadow-xl">
                <p>
                  Archetypes tune how your stream weights tone and sources. Resonance intensity rises with XP from real
                  actions across the app — sliders here preview emphasis before live ranking ships server-side.
                </p>
                <button
                  type="button"
                  className="mt-2 text-[11px] font-medium text-sky-300/90 hover:underline"
                  onClick={() => setVibeInfoOpen(false)}
                >
                  Got it
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <p className="text-xs text-white/50">Refine your archetype and channel energy upstream.</p>
        <p className="mt-2 text-xs text-white/40">
          Choose your manifestation form. Your intensity auto-syncs with your experience level.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {archetypes.map((a) => (
            <button
              key={a}
              type="button"
              disabled={Boolean(busy)}
              onClick={() => setArchetype(a)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                profile?.archetype === a
                  ? 'bg-sky-600 text-white shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                  : 'bg-white/5 text-white/70 hover:bg-white/10'
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        {profile ? (
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-white/45">
              <span>Resonance intensity</span>
              <span>
                {profile.resonanceIntensity}/{profile.resonanceMax}
              </span>
            </div>
            <p className="text-xs text-white/45">Derived from total XP. Unlock by taking action across the network.</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative">
                <img
                  src={profile.avatarUrl}
                  alt=""
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-sky-500/40"
                />
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-sky-600 text-[10px] font-bold text-white">
                  {profile.resonanceIntensity}
                </span>
              </div>
              <div className="flex-1">
                <div className="flex gap-1">
                  {Array.from({ length: profile.resonanceMax }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-full ${
                        i < profile.resonanceIntensity ? 'bg-teal-400' : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-teal-300/90">{profile.xpLabel}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-white/45">Loading profile…</p>
        )}
      </section>
    </div>
  )
}
