import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function AuthLayout() {
  const { user, authLoading } = useApp()
  const loc = useLocation()

  if (authLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-6 text-sm text-white/60"
        style={{ background: 'var(--up-bg)' }}
      >
        Loading…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/welcome" replace state={{ from: loc.pathname }} />
  }

  const done = user.onboardingComplete
  if (!done && loc.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }
  if (done && loc.pathname === '/onboarding') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
