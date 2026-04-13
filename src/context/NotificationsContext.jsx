import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import useAuth from '../hooks/useAuth'

const NotificationsContext = createContext({ count: 0, refetch: () => {}, decrement: () => {}, reset: () => {} })

export function NotificationsProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [count, setCount] = useState(0)

  const fetchCount = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const res = await api.get('/notificaciones/no-leidas/count')
      setCount(res.data.data.count ?? 0)
    } catch {
      // silently fail
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) { setCount(0); return }
    fetchCount()
    const interval = setInterval(fetchCount, 30000)
    return () => clearInterval(interval)
  }, [isAuthenticated, fetchCount])

  // Optimistically decrement without a round-trip
  const decrement = useCallback((by = 1) => {
    setCount((c) => Math.max(0, c - by))
  }, [])

  // Reset to 0 (mark all read)
  const reset = useCallback(() => setCount(0), [])

  return (
    <NotificationsContext.Provider value={{ count, refetch: fetchCount, decrement, reset }}>
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotificationsContext() {
  return useContext(NotificationsContext)
}
