import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

export default function VendedorRoute() {
  const { isVendedor } = useAuth()
  if (!isVendedor) return <Navigate to="/" replace />
  return <Outlet />
}
