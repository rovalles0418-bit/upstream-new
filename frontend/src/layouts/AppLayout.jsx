import { Outlet, useLocation } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import BottomNav from '../components/BottomNav'
import ToastBanner from '../components/ToastBanner'
import AmbientRibbon from '../components/AmbientRibbon'
import ModerationModal from '../components/ModerationModal'

export default function AppLayout() {
  const { pathname } = useLocation()
  const pondSection = pathname === '/ponds' || /^\/ponds\/[^/]+$/.test(pathname)

  return (
    <div className="up-app flex min-h-screen flex-col">
      <AppHeader wide={pondSection} />
      <ToastBanner />
      <AmbientRibbon />
      <main
        className={`mx-auto flex w-full flex-1 flex-col overflow-y-auto px-4 pt-3 pb-[calc(8.25rem+env(safe-area-inset-bottom,0px))] sm:px-5 sm:pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] lg:px-6 ${
          pondSection ? 'max-w-6xl' : 'max-w-md'
        }`}
      >
        <Outlet />
      </main>
      <BottomNav />
      <ModerationModal />
    </div>
  )
}
