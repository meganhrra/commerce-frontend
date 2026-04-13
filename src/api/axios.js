import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? ''
    const isAuthRoute = url.includes('/auth/')

    // Only redirect on 401 for non-auth routes (e.g. expired session)
    // Never redirect on login/registro errors — let the page handle them inline
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/login'
    }

    if (
      error.response?.status === 403 &&
      error.response?.data?.error === 'Cuenta suspendida' &&
      !isAuthRoute
    ) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/login?suspendido=true'
    }

    return Promise.reject(error)
  }
)

export default api
