import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import LoadingSpinner from '../ui/LoadingSpinner'

export default function GuestRoute() {
  const { isAuthenticated, isAdmin, loading } = useAuth()

  if (loading) return <LoadingSpinner fullScreen />
  if (isAuthenticated) return <Navigate to={isAdmin ? '/admin' : '/'} replace />
  return <Outlet />
}
