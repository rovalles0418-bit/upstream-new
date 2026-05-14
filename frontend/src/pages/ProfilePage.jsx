import { useEffect, useRef, useState } from 'react'
import { Sparkles, Newspaper } from 'lucide-react'
import { getJson, patchJson, postJson } from '../api/client'
import { useApp } from '../context/AppContext'
import GlowCard from '../components/GlowCard'
import { applyThemeToDocument } from '../theme/applyTheme'

export default function ProfilePage() {
  const fileRef = useRef(null)
  const { refreshAppearance } = useApp()
  const [data, setData] = useState(null)
  const [preview, setPreview] = useState('')
  const [fileName, setFileName] = useState('no file selected')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState('')

  const [draftName, setDraftName] = useState('')
  const [draftStatus, setDraftStatus] = useState('')
  const [draftTheme, setDraftTheme] = useState(null)
  const [draftAlgo, setDraftAlgo] = useState(null)

  const load = () => {
    setErr('')
    getJson('/profile')
      .then((d) => {
        setData(d)
        setPreview('')
        setFileName('no file selected')
        setDraftName(d.profile?.displayName ?? '')
        setDraftStatus(d.profile?.statusMessage ?? '')
        setDraftTheme(d.profile?.theme ?? {})
        const sa = d.profile?.streamAlgorithm
        setDraftAlgo(
          sa && typeof sa === 'object'
            ? {
                recencyBias: sa.recencyBias ?? 50,
                authorityBias: sa.authorityBias ?? 50,
                diversityShuffle: sa.diversityShuffle ?? 25,
              }
            : { recencyBias: 50, authorityBias: 50, diversityShuffle: 25 },
        )
      })
      .catch((e) => setErr(e.message || 'Failed to load profile'))
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (draftTheme && typeof draftTheme === 'object') {
      applyThemeToDocument(draftTheme)
    }
  }, [draftTheme])

  useEffect(
    () => () => {
      refreshAppearance()
    },
    [refreshAppearance],
  )

  async function setFlair(flair) {
    setBusy(`flair-${flair}`)
    setMsg('')
    try {
      await postJson('/profile/flair', { flair })
      setMsg('Flair updated.')
      load()
      await refreshAppearance()
    } catch (e) {
      setErr(e.message || 'Could not set flair')
    } finally {
      setBusy('')
    }
  }

  async function pickAvatar(url) {
    setBusy('avatar')
    setMsg('')
    try {
      await postJson('/profile/avatar', { url })
      setPreview('')
      setMsg('Avatar updated.')
      load()
      await refreshAppearance()
    } catch (e) {
      setErr(e.message || 'Could not set avatar')
    } finally {
      setBusy('')
    }
  }

  function onFile(e) {
    const file = e.target.files?.[0]
    if (!file) {
      setFileName('no file selected')
      setPreview('')
      return
    }
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      setPreview(result)
    }
    reader.readAsDataURL(file)
  }

  async function applyPreview() {
    if (!preview) return
    await pickAvatar(preview)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function saveIdentity() {
    setBusy('id')
    setMsg('')
    try {
      await patchJson('/profile', { displayName: draftName, statusMessage: draftStatus })
      setMsg('Profile saved.')
      load()
      await refreshAppearance()
    } catch (e) {
      setErr(e.message || 'Save failed')
    } finally {
      setBusy('')
    }
  }

  async function saveFeedAlgorithm() {
    setBusy('feed')
    setMsg('')
    setErr('')
    try {
      await patchJson('/profile', { streamAlgorithm: draftAlgo })
      setMsg('Home feed algorithm updated.')
      load()
    } catch (e) {
      setErr(e.message || 'Could not save feed settings')
    } finally {
      setBusy('')
    }
  }

  function setAlgoField(key, value) {
    setDraftAlgo((prev) => ({ ...(prev || {}), [key]: value }))
  }

  async function saveLook() {
    setBusy('look')
    setMsg('')
    try {
      await patchJson('/profile', { theme: draftTheme })
      setMsg('Look & lighting saved.')
      load()
      await refreshAppearance()
    } catch (e) {
      setErr(e.message || 'Could not save theme')
    } finally {
      setBusy('')
    }
  }

  function setThemeField(key, value) {
    setDraftTheme((prev) => ({ ...(prev || {}), [key]: value }))
  }

  if (!data?.profile || !draftTheme || !draftAlgo) {
    return <p className="text-[var(--up-muted)]">{err || 'Loading profile…'}</p>
  }

  const { profile, flairOptions, defaultAvatars, themePresets, ambientSuggestions } = data
  const displayUrl = preview || profile.avatarUrl

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold text-white">Profile</h1>
        <p className="mt-1 text-xs text-[var(--up-muted)]">
          Tune identity, flair, avatars, and the ambient lighting that follows you everywhere.
        </p>
      </div>

      {err ? (
        <p className="rounded-xl border border-red-500/30 bg-red-950/35 px-3 py-2 text-sm text-red-100">{err}</p>
      ) : null}
      {msg ? (
        <p
          className="rounded-xl border px-3 py-2 text-sm"
          style={{
            borderColor: 'color-mix(in oklab, var(--up-accent) 35%, transparent)',
            background: 'color-mix(in oklab, var(--up-accent) 10%, #041016)',
            color: 'color-mix(in oklab, var(--up-accent) 70%, white)',
          }}
        >
          {msg}
        </p>
      ) : null}

      <GlowCard className="relative p-4">
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/45">
          <Sparkles className="h-3 w-3 text-[color:var(--up-accent)]" />
          Identity
        </div>
        <div className="flex gap-4 pr-16">
          <img
            src={displayUrl}
            alt=""
            className="h-20 w-20 rounded-full object-cover ring-2 ring-white/10"
            style={{ boxShadow: '0 0 calc(24px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 35%, transparent)' }}
          />
          <div className="min-w-0 flex-1 space-y-2">
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-white/40">
              Display name
              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-sm text-white outline-none ring-[color:var(--up-accent)] focus:ring-1"
              />
            </label>
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-white/40">
              Status / bio line
              <input
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-sm text-white outline-none ring-[color:var(--up-accent)] focus:ring-1"
              />
            </label>
            <button
              type="button"
              disabled={busy === 'id'}
              onClick={saveIdentity}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              style={{ background: 'color-mix(in oklab, var(--up-accent) 55%, #0a1624)' }}
            >
              {busy === 'id' ? 'Saving…' : 'Save identity'}
            </button>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-white/38">Flair: {profile.flair}</p>
      </GlowCard>

      <GlowCard className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Home feed algorithm</p>
            <p className="mt-1 max-w-prose text-[11px] text-white/45">
              Tune how articles on <strong className="text-white/70">Home</strong> are ranked. Higher recency favors
              freshness scores; higher authority favors editorial score; variety adds light reshuffling so similar
              sources do not dominate.
            </p>
          </div>
          <Newspaper className="h-5 w-5 shrink-0 text-sky-400/90" aria-hidden />
        </div>
        <div>
          <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-white/40">
            <span>Recency emphasis</span>
            <span>{draftAlgo.recencyBias}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={draftAlgo.recencyBias}
            onChange={(e) => setAlgoField('recencyBias', Number(e.target.value))}
            className="mt-2 w-full"
            style={{ accentColor: 'var(--up-accent)' }}
          />
        </div>
        <div>
          <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-white/40">
            <span>Authority / score emphasis</span>
            <span>{draftAlgo.authorityBias}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={draftAlgo.authorityBias}
            onChange={(e) => setAlgoField('authorityBias', Number(e.target.value))}
            className="mt-2 w-full"
            style={{ accentColor: 'var(--up-accent)' }}
          />
        </div>
        <div>
          <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-white/40">
            <span>Variety shuffle</span>
            <span>{draftAlgo.diversityShuffle}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={draftAlgo.diversityShuffle}
            onChange={(e) => setAlgoField('diversityShuffle', Number(e.target.value))}
            className="mt-2 w-full"
            style={{ accentColor: 'var(--up-accent)' }}
          />
        </div>
        <button
          type="button"
          disabled={busy === 'feed'}
          onClick={saveFeedAlgorithm}
          className="w-full rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          style={{ background: 'color-mix(in oklab, var(--up-accent) 42%, #0a1624)' }}
        >
          {busy === 'feed' ? 'Saving…' : 'Save feed algorithm'}
        </button>
      </GlowCard>

      <GlowCard className="p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Profile flair</p>
        <p className="mt-1 text-[11px] text-white/45">Pick a title that explains nothing and implies everything.</p>
        <div className="mt-3 flex max-h-40 flex-wrap gap-2 overflow-y-auto pr-1">
          {flairOptions.map((f) => (
            <button
              key={f}
              type="button"
              disabled={Boolean(busy)}
              onClick={() => setFlair(f)}
              className={`rounded-full px-3 py-1.5 text-left text-xs font-medium transition ${
                profile.flair === f
                  ? 'text-white ring-1 ring-[color:var(--up-accent)]'
                  : 'bg-black/20 text-white/70 hover:bg-white/10'
              }`}
              style={
                profile.flair === f
                  ? { background: 'color-mix(in oklab, var(--up-accent) 18%, transparent)' }
                  : undefined
              }
            >
              {f}
            </button>
          ))}
        </div>
      </GlowCard>

      <GlowCard className="p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Avatar lab</p>
        <p className="mt-1 text-[11px] text-white/45">Curated goofy defaults — tap to equip instantly.</p>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {defaultAvatars.map((url, i) => (
            <button
              key={`${i}-${url}`}
              type="button"
              disabled={Boolean(busy)}
              onClick={() => pickAvatar(url)}
              className="overflow-hidden rounded-full ring-2 ring-transparent transition hover:ring-[color:var(--up-accent)] disabled:opacity-50"
            >
              <img src={url} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>

        <div className="mt-5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Upload</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 up-elevated border border-white/5 p-3">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} id="photo" />
            <label
              htmlFor="photo"
              className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-white"
              style={{ background: 'color-mix(in oklab, var(--up-accent) 35%, #0c1620)' }}
            >
              Choose file
            </label>
            <span className="text-[11px] text-white/45">{fileName}</span>
          </div>
          <p className="mt-2 text-[10px] text-white/35">PNG / JPG / WEBP · preview below</p>
          <div className="mt-3 flex items-center gap-3">
            <img src={displayUrl} alt="" className="h-11 w-11 rounded-full object-cover ring-1 ring-white/12" />
            {preview ? (
              <button
                type="button"
                disabled={busy === 'avatar'}
                onClick={applyPreview}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                style={{ background: 'color-mix(in oklab, var(--up-accent) 50%, #0a1420)' }}
              >
                Use upload
              </button>
            ) : (
              <span className="text-[11px] text-white/40">Choose a file to enable upload.</span>
            )}
          </div>
        </div>
      </GlowCard>

      <GlowCard className="space-y-4 p-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Color scheme</p>
          <p className="mt-1 text-[11px] text-white/45">Presets set the mood; hue nudges the accent without breaking contrast.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {themePresets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setThemeField('preset', p.id)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  draftTheme.preset === p.id ? 'border-[color:var(--up-accent)] bg-black/30' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <span className="font-semibold text-white">{p.label}</span>
                <span className="mt-0.5 block text-[10px] text-white/45">{p.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-white/40">
            <span>Accent hue</span>
            <span>{draftTheme.accentHue}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            value={draftTheme.accentHue ?? 172}
            onChange={(e) => setThemeField('accentHue', Number(e.target.value))}
            className="mt-2 w-full"
            style={{ accentColor: 'var(--up-accent)' }}
          />
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-white/40">
            <span>Surface glow</span>
            <span>{draftTheme.surfaceGlow}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={draftTheme.surfaceGlow ?? 38}
            onChange={(e) => setThemeField('surfaceGlow', Number(e.target.value))}
            className="mt-2 w-full"
            style={{ accentColor: 'var(--up-accent)' }}
          />
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-white/40">
            <span>Card radius</span>
            <span>{draftTheme.cardRadius}px</span>
          </div>
          <input
            type="range"
            min={8}
            max={28}
            value={draftTheme.cardRadius ?? 18}
            onChange={(e) => setThemeField('cardRadius', Number(e.target.value))}
            className="mt-2 w-full"
            style={{ accentColor: 'var(--up-accent)' }}
          />
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Ambient line</p>
          <p className="mt-1 text-[11px] text-white/45">Shown under the header — keep it short and slightly unhinged.</p>
          <textarea
            value={draftTheme.ambientLine ?? ''}
            onChange={(e) => setThemeField('ambientLine', e.target.value)}
            rows={2}
            maxLength={160}
            className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white outline-none ring-[color:var(--up-accent)] focus:ring-1"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ambientSuggestions.map((line) => (
              <button
                key={line}
                type="button"
                className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/55 hover:border-[color:var(--up-accent)] hover:text-white/80"
                onClick={() => setThemeField('ambientLine', line)}
              >
                Use
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={busy === 'look'}
          onClick={saveLook}
          className="w-full rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          style={{
            background: 'linear-gradient(120deg, color-mix(in oklab, var(--up-accent) 70%, #0a1428), #0b1220)',
            boxShadow: '0 0 calc(26px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 30%, transparent)',
          }}
        >
          {busy === 'look' ? 'Saving look…' : 'Save look & lighting'}
        </button>
      </GlowCard>

      <GlowCard className="space-y-3 border border-red-500/25 p-4 ring-1 ring-red-500/15">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-red-300/90">Profile factory reset</p>
        <p className="text-xs text-[var(--up-muted)]">
          Wipes display name, status line, flair, avatar, theme, and ambient line back to defaults. Also clears your moderation strike counter. You can rebuild from scratch any time.
        </p>
        {data.moderationLane === 'shadow' ? (
          <p className="text-xs text-amber-200/90">
            You are currently in the diverted lane — this reset does not restore main-river access. Use Messages → Remake profile to exit (that path deletes all standing and growth forever).
          </p>
        ) : null}
        <button
          type="button"
          disabled={busy === 'reset'}
          onClick={async () => {
            if (
              !window.confirm(
                'Reset your entire profile to defaults? This cannot be undone (cosmetics only — friends and growth stay unless you use Remake in diverted lane).',
              )
            ) {
              return
            }
            setBusy('reset')
            setErr('')
            setMsg('')
            try {
              await postJson('/profile/reset')
              setMsg('Profile reset to defaults.')
              load()
              await refreshAppearance()
            } catch (e) {
              setErr(e.message || 'Reset failed')
            } finally {
              setBusy('')
            }
          }}
          className="w-full rounded-xl border border-red-500/40 bg-red-950/30 py-2.5 text-sm font-semibold text-red-100 hover:bg-red-950/45 disabled:opacity-50"
        >
          {busy === 'reset' ? 'Resetting…' : 'Reset profile completely'}
        </button>
      </GlowCard>
    </div>
  )
}
