import { X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function ToastBanner() {
  const { summary, dismissToast } = useApp()
  const t = summary.toast

  if (!t?.visible) return null

  return (
    <div
      className="border-b px-4 py-2"
      style={{
        borderColor: 'color-mix(in oklab, var(--up-accent) 22%, transparent)',
        background: 'color-mix(in oklab, var(--up-accent) 8%, #052016)',
      }}
    >
      <div className="mx-auto flex max-w-md items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold" style={{ color: 'var(--up-accent)' }}>
            {t.title}
          </p>
          <p className="text-xs opacity-90" style={{ color: 'color-mix(in oklab, var(--up-accent) 65%, white)' }}>
            {t.body}
          </p>
        </div>
        <button
          type="button"
          onClick={() => dismissToast()}
          className="rounded-lg p-1 opacity-80 hover:bg-white/10 hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
