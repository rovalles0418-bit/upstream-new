import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import AuthLayout from './layouts/AuthLayout'
import AppLayout from './layouts/AppLayout'
import HomePage from './pages/HomePage'
import MessagesPage from './pages/MessagesPage'
import ChatPage from './pages/ChatPage'
import FlowPage from './pages/FlowPage'
import PondsPage from './pages/PondsPage'
import PondDetailPage from './pages/PondDetailPage'
import GrowthPage from './pages/GrowthPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import WelcomePage from './pages/WelcomePage'
import OnboardingPage from './pages/OnboardingPage'
import TermsPage from './pages/TermsPage'
import GlobalChatPage from './pages/GlobalChatPage'

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route element={<AuthLayout />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="global" element={<GlobalChatPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="messages/:peerId" element={<ChatPage />} />
              <Route path="flow" element={<FlowPage />} />
              <Route path="circles" element={<Navigate to="/ponds" replace />} />
              <Route path="ponds" element={<PondsPage />} />
              <Route path="ponds/:pondId" element={<PondDetailPage />} />
              <Route path="growth" element={<GrowthPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  )
}
