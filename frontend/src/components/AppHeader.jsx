import { Waves } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function AppHeader({ wide = false }) {
  const { fxOn, toggleFx } = useApp()

  return (
    <header
      className="sticky top-0 z-40 border-b px-4 py-3 backdrop-blur-md sm:px-5"
      style={{
        borderColor: 'var(--up-line)',
        backgroundColor: 'color-mix(in oklab, var(--up-bg) 92%, transparent)',
        paddingTop: 'max(0.75rem, env(safe-area-inset-top, 0px))',
      }}
    >
      <div className={`mx-auto flex items-center justify-between ${wide ? 'max-w-6xl' : 'max-w-md'}`}>
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              background: 'var(--up-accent-soft)',
              color: 'var(--up-accent)',
              boxShadow: '0 0 calc(18px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 35%, transparent)',
            }}
          >
            <Waves className="h-4 w-4" aria-hidden />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">Upstream</span>
        </div>
        <button
          type="button"
          onClick={toggleFx}
          className="rounded-full border px-3 py-1 text-xs font-medium transition"
          style={{
            borderColor: fxOn ? 'color-mix(in oklab, var(--up-accent) 55%, transparent)' : 'var(--up-line)',
            backgroundColor: fxOn ? 'var(--up-accent-soft)' : 'rgba(255,255,255,0.04)',
            color: fxOn ? 'var(--up-accent)' : 'var(--up-muted)',
          }}
        >
          {fxOn ? 'FX On' : 'FX Off'}
        </button>
      </div>
    </header>
  )
}
