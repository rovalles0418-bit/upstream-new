import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function ModerationModal() {
  const navigate = useNavigate()
  const { moderationAlert, clearModerationAlert, refreshSummary, refreshAppearance } = useApp()

  if (!moderationAlert) return null

  const { moderator, title, body, action } = moderationAlert

  const primaryLabel = action === 'divert' ? 'Enter diverted lane' : 'Understood'

  async function dismiss() {
    clearModerationAlert()
    await refreshSummary()
    await refreshAppearance()
    if (action === 'divert') {
      navigate('/messages', { replace: true })
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="mod-title">
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          borderColor: 'color-mix(in oklab, var(--up-accent) 45%, transparent)',
          boxShadow: '0 0 60px color-mix(in oklab, var(--up-accent) 25%, transparent)',
          background: 'linear-gradient(165deg, #0c1224, #070a12)',
        }}
      >
        <div className="flex gap-3 border-b border-white/10 p-4">
          <img src={moderator?.avatarUrl} alt="" className="h-14 w-14 shrink-0 rounded-full ring-2 ring-white/10" />
          <div className="min-w-0">
            <p id="mod-title" className="text-lg font-bold text-white">
              {title}
            </p>
            <p className="text-xs text-[var(--up-muted)]">
              {moderator?.name} · {moderator?.role}
            </p>
          </div>
        </div>
        <p className="max-h-[40vh] overflow-y-auto px-4 py-3 text-sm leading-relaxed text-white/85">{body}</p>
        <div className="flex flex-col gap-2 border-t border-white/10 p-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => dismiss()}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
            style={{ background: 'color-mix(in oklab, var(--up-accent) 45%, #0a1420)' }}
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
