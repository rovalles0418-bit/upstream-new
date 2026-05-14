import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getJson } from '../api/client'

export default function TermsPage() {
  const navigate = useNavigate()
  const [doc, setDoc] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    getJson('/legal/terms')
      .then(setDoc)
      .catch((e) => setErr(e.message || 'Could not load terms'))
  }, [])

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-5 py-8" style={{ background: 'var(--up-bg)' }}>
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/welcome'))}
        className="mb-6 inline-flex items-center gap-1 text-sm font-medium"
        style={{ color: 'var(--up-accent)' }}
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {err ? <p className="text-sm text-red-300">{err}</p> : null}

      {doc ? (
        <article className="space-y-8 rounded-2xl border border-white/10 bg-black/25 p-6 backdrop-blur-md">
          <header>
            <p className="text-xs font-semibold uppercase tracking-wide text-white/45">Version {doc.version}</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">{doc.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-white/70">{doc.summary}</p>
          </header>
          {doc.sections?.map((s) => (
            <section key={s.id}>
              <h2 className="text-lg font-semibold text-[color:var(--up-accent)]">{s.title}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-white/75">
                {s.body?.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </article>
      ) : !err ? (
        <p className="text-sm text-white/50">Loading terms…</p>
      ) : null}
    </div>
  )
}
