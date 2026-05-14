import { NavLink } from 'react-router-dom'
import {
  Droplets,
  Globe,
  MessageCircle,
  Settings,
  Sparkles,
  User,
  Waves,
  Wind,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

const tabs = [
  { to: '/', label: 'Home', icon: Waves, end: true },
  { to: '/global', label: 'River', icon: Globe },
  { to: '/messages', label: 'Messages', icon: MessageCircle, badgeKey: 'messages' },
  { to: '/flow', label: 'Flow', icon: Wind },
  { to: '/ponds', label: 'Ponds', icon: Droplets },
  { to: '/growth', label: 'Growth', icon: Sparkles },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings, badgeKey: 'settings' },
]

export default function BottomNav() {
  const { summary } = useApp()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-md up-bottom-nav"
      style={{
        borderColor: 'var(--up-line)',
        backgroundColor: 'color-mix(in oklab, var(--up-bg) 94%, transparent)',
        paddingBottom: 'max(0.65rem, env(safe-area-inset-bottom, 0px))',
      }}
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-md snap-x snap-mandatory gap-0.5 overflow-x-auto px-1 py-2 scrollbar-hide [-webkit-overflow-scrolling:touch]">
        {tabs.map(({ to, label, icon: Icon, end, badgeKey }) => {
          const badge =
            badgeKey === 'settings'
              ? summary.settingsBadge
              : badgeKey === 'messages'
                ? summary.messagesBadge
                : 0
          const shadowLane = to === '/messages' && summary?.moderation?.shadowActive
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'relative flex min-h-[3rem] min-w-[3.35rem] shrink-0 snap-center flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[10px] font-medium touch-manipulation transition sm:min-w-[3.5rem] sm:flex-1',
                  isActive ? 'text-white' : 'text-white/50 hover:text-white/80',
                ].join(' ')
              }
              style={({ isActive }) =>
                isActive
                  ? {
                      background:
                        'linear-gradient(145deg, color-mix(in oklab, var(--up-accent) 22%, #0b1220), #0a0f18)',
                      boxShadow:
                        '0 0 calc(22px * var(--up-glow)) color-mix(in oklab, var(--up-accent) 28%, transparent), inset 0 1px 0 rgba(255,255,255,0.06)',
                    }
                  : undefined
              }
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                {shadowLane ? (
                  <span
                    className="absolute -left-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-400"
                    style={{ boxShadow: '0 0 10px rgba(251,191,36,0.9)' }}
                    title="Diverted lane"
                  />
                ) : null}
                {badge > 0 ? (
                  <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-0.5 text-[9px] font-bold text-white">
                    {badge > 9 ? '9+' : badge}
                  </span>
                ) : null}
              </span>
              {label}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
