import { createContext, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (!storedToken) {
      setLoading(false)
      return
    }
    api
      .get('/perfil')
      .then((res) => {
        setUser(res.data.data)
        setToken(storedToken)
      })
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token: newToken, usuario } = res.data.data
    localStorage.setItem('token', newToken)
    localStorage.setItem('usuario', JSON.stringify(usuario))
    setToken(newToken)
    setUser(usuario)
    if (usuario.rol === 'admin') {
      navigate('/admin')
    } else {
      navigate('/')
    }
    return usuario
  }, [navigate])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setToken(null)
    setUser(null)
    navigate('/')
  }, [navigate])

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.rol === 'admin',
    isVendedor: user?.rol === 'vendedor',
    login,
    logout,
    setUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
