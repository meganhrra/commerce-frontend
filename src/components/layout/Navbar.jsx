import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Store, Bell, ChevronDown, LogOut, Package,
  UserCircle, Search, X,
} from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import useNotifications from '../../hooks/useNotifications'

function NavSearchBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [focused, setFocused] = useState(false)
  const debounceRef = useRef(null)
  const isUserTyping = useRef(false)

  // Initialize from URL if on /buscar
  const initialQ = location.pathname === '/buscar'
    ? new URLSearchParams(location.search).get('q') || ''
    : ''
  const [q, setQ] = useState(initialQ)

  // Sync input when navigating to /buscar from outside (e.g. back button)
  useEffect(() => {
    if (!isUserTyping.current) {
      const urlQ = location.pathname === '/buscar'
        ? new URLSearchParams(location.search).get('q') || ''
        : ''
      setQ(urlQ)
    }
  }, [location.pathname, location.search])

  const handleChange = (value) => {
    isUserTyping.current = true
    setQ(value)

    clearTimeout(debounceRef.current)

    if (!value.trim()) {
      // Go home immediately when cleared
      navigate('/')
      isUserTyping.current = false
      return
    }

    debounceRef.current = setTimeout(() => {
      navigate(`/buscar?q=${encodeURIComponent(value.trim())}`)
      isUserTyping.current = false
    }, 350)
  }

  const handleClear = () => {
    clearTimeout(debounceRef.current)
    setQ('')
    navigate('/')
  }

  // Submit still works on Enter
  const handleSubmit = (e) => {
    e.preventDefault()
    clearTimeout(debounceRef.current)
    if (q.trim()) navigate(`/buscar?q=${encodeURIComponent(q.trim())}`)
    else navigate('/')
  }

  return (
    <form onSubmit={handleSubmit} className="flex-1 max-w-md mx-4">
      <div className={`flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 border transition-all duration-200 ${focused ? 'border-white/50 bg-white/15' : 'border-white/20'}`}>
        <Search size={15} className="text-white/60 shrink-0" />
        <input
          type="text"
          value={q}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Buscar productos..."
          className="flex-1 bg-transparent text-white placeholder-white/50 text-sm outline-none"
        />
        {q && (
          <button type="button" onClick={handleClear} className="text-white/60 hover:text-white transition-colors">
            <X size={13} />
          </button>
        )}
      </div>
    </form>
  )
}

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = `${user.nombre?.[0] ?? ''}${user.apellido?.[0] ?? ''}`.toUpperCase()

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-xl px-3 py-1.5 transition-all duration-150 border border-white/20"
      >
        <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-xs font-bold text-white">
          {initials}
        </div>
        <span className="hidden sm:block text-sm font-medium text-white max-w-[90px] truncate">
          {user.nombre_publico || user.nombre}
        </span>
        <ChevronDown size={13} className={`text-white/70 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-52 bg-white rounded-2xl shadow-modal border border-slate-200 py-1.5 z-50 animate-scale-in origin-top-right">
          <div className="px-4 py-2.5 border-b border-slate-50">
            <p className="text-sm font-semibold text-slate-800">{user.nombre} {user.apellido}</p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>
          {[
            { icon: UserCircle, label: 'Mi perfil', to: '/perfil' },
            { icon: Package, label: 'Mis productos', to: '/mis-articulos' },
            { icon: Bell, label: 'Notificaciones', to: '/notificaciones' },
          ].map(({ icon: Icon, label, to }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-surface hover:text-slate-900 transition-colors"
            >
              <Icon size={15} className="text-slate-400" /> {label}
            </Link>
          ))}
          <div className="border-t border-slate-50 mt-1.5 pt-1.5">
            <button
              onClick={() => { setOpen(false); logout() }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-danger hover:bg-red-50 transition-colors"
            >
              <LogOut size={15} /> Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const { count } = useNotifications()
  const navigate = useNavigate()

  return (
    <header className="bg-gradient-brand text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-2">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0 mr-1">
          <div className="w-8 h-8 bg-white/15 rounded-xl flex items-center justify-center border border-white/20">
            <Store size={17} className="text-white" />
          </div>
          <span className="hidden sm:block tracking-tight">G8 Tech</span>
        </Link>

        <NavSearchBar />

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {isAuthenticated && user ? (
            <>
              <button
                onClick={() => navigate('/notificaciones')}
                className="relative p-2 rounded-xl hover:bg-white/10 transition-colors border border-transparent hover:border-white/20"
              >
                <Bell size={18} className="text-white" />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-white text-brand-darker text-[9px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center leading-none shadow-sm ring-1 ring-white/30">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </button>
              <UserMenu user={user} logout={logout} />
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-white/80 hover:text-white transition-colors px-3 py-1.5"
              >
                Iniciar sesión
              </Link>
              <Link
                to="/registro"
                className="text-sm font-semibold bg-white text-brand-dark hover:bg-white/90 transition-colors px-4 py-1.5 rounded-xl shadow-sm"
              >
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
