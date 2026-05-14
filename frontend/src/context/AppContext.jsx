import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { getAuthToken, getJson, postJson, setAuthToken } from '../api/client'
import { applyThemeToDocument } from '../theme/applyTheme'

const AppContext = createContext(null)

const FX_KEY = 'upstream:fx'

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [fxOn, setFxOnState] = useState(() => {
    try {
      const v = localStorage.getItem(FX_KEY)
      return v !== 'off'
    } catch {
      return true
    }
  })
  const [online, setOnline] = useState(true)
  const [ambientLine, setAmbientLine] = useState('')
  const [moderationAlert, setModerationAlert] = useState(null)
  const [summary, setSummary] = useState({
    settingsBadge: 0,
    messagesBadge: 0,
    toast: { visible: false, title: '', body: '' },
  })

  const refreshUser = useCallback(async () => {
    const t = getAuthToken()
    if (!t) {
      setUser(null)
      setAuthLoading(false)
      return
    }
    try {
      const data = await getJson('/auth/me')
      setUser(data.user)
    } catch {
      setAuthToken(null)
      setUser(null)
    } finally {
      setAuthLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setAuthToken(null)
    setUser(null)
  }, [])

  const refreshSummary = useCallback(async () => {
    if (!getAuthToken()) return
    try {
      const s = await getJson('/summary')
      setSummary(s)
    } catch {
      /* ignore when API down */
    }
  }, [])

  const refreshAppearance = useCallback(async () => {
    if (!getAuthToken()) return
    try {
      const data = await getJson('/profile')
      applyThemeToDocument(data.profile?.theme)
      setAmbientLine(data.profile?.theme?.ambientLine ?? '')
    } catch {
      applyThemeToDocument(null)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  useEffect(() => {
    if (!user?.onboardingComplete) return
    refreshSummary()
    const id = setInterval(refreshSummary, 15_000)
    return () => clearInterval(id)
  }, [user?.onboardingComplete, refreshSummary])

  useEffect(() => {
    if (!user?.onboardingComplete) return
    refreshAppearance()
  }, [user?.onboardingComplete, refreshAppearance])

  useEffect(() => {
    try {
      localStorage.setItem(FX_KEY, fxOn ? 'on' : 'off')
    } catch {
      /* ignore */
    }
    document.getElementById('root')?.setAttribute('data-fx', fxOn ? 'on' : 'off')
  }, [fxOn])

  const setFxOn = useCallback((v) => {
    setFxOnState(Boolean(v))
  }, [])

  const toggleFx = useCallback(() => {
    setFxOnState((x) => !x)
  }, [])

  const dismissToast = useCallback(async () => {
    await postJson('/summary/dismiss-toast')
    await refreshSummary()
  }, [refreshSummary])

  const clearModerationAlert = useCallback(() => {
    setModerationAlert(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      authLoading,
      refreshUser,
      logout,
      fxOn,
      setFxOn,
      toggleFx,
      online,
      setOnline,
      ambientLine,
      summary,
      refreshSummary,
      refreshAppearance,
      dismissToast,
      moderationAlert,
      setModerationAlert,
      clearModerationAlert,
    }),
    [
      user,
      authLoading,
      refreshUser,
      logout,
      fxOn,
      setFxOn,
      toggleFx,
      online,
      ambientLine,
      summary,
      refreshSummary,
      refreshAppearance,
      dismissToast,
      moderationAlert,
      clearModerationAlert,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
