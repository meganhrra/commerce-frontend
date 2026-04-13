import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Package, Clock,
  Tag, UserCircle, Bell, LogOut, Store, Menu, X,
} from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const navItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Usuarios', to: '/admin/usuarios', icon: Users },
  { label: 'Artículos', to: '/admin/articulos', icon: Package },
  { label: 'Historial moderación', to: '/admin/historial', icon: Clock },
  { label: 'Categorías', to: '/admin/categorias', icon: Tag },
]

const accountItems = [
  { label: 'Mi perfil', to: '/admin/perfil', icon: UserCircle },
  { label: 'Notificaciones', to: '/admin/notificaciones', icon: Bell },
]

function NavItem({ item, onClick }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
          isActive
            ? 'bg-brand text-white shadow-sm'
            : 'text-slate-300 hover:text-white hover:bg-white/10'
        }`
      }
    >
      <item.icon size={16} />
      {item.label}
    </NavLink>
  )
}

function SidebarContent({ onClose, user, logout }) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#161618' }}>
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="w-8 h-8 bg-brand rounded-xl flex items-center justify-center shadow-sm">
          <Store size={15} className="text-white" />
        </div>
        <div>
          <p className="text-white font-extrabold text-sm leading-none tracking-tight">G8 Tech</p>
          <p className="text-xs mt-0.5" style={{ color: '#6B7280' }}>Panel Admin</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-bold uppercase tracking-widest px-3 mb-2" style={{ color: '#9CA3AF' }}>Principal</p>
        {navItems.map((item) => (
          <NavItem key={item.to} item={item} onClick={onClose} />
        ))}

        <p className="text-[10px] font-bold uppercase tracking-widest px-3 mb-2 mt-6" style={{ color: '#9CA3AF' }}>Cuenta</p>
        {accountItems.map((item) => (
          <NavItem key={item.to} item={item} onClick={onClose} />
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 pb-4 pt-3 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
          style={{ color: '#9CA3AF' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.08)' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#9CA3AF'; e.currentTarget.style.backgroundColor = 'transparent' }}
        >
          <LogOut size={15} /> Cerrar sesión
        </button>
        {user && (
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}>
            <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center text-[11px] font-extrabold text-white shrink-0">
              {user.nombre?.[0]}{user.apellido?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: '#F3F4F6' }}>{user.nombre} {user.apellido}</p>
              <p className="text-[10px] truncate" style={{ color: '#9CA3AF' }}>{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminSidebar() {
  const { logout, user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-3.5 left-4 z-50 p-1.5 bg-sidebar rounded-lg text-white shadow-lg"
        onClick={() => setMobileOpen((o) => !o)}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`lg:hidden fixed top-0 left-0 h-full w-64 z-40 transition-transform duration-250 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent onClose={() => setMobileOpen(false)} user={user} logout={handleLogout} />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 h-screen sticky top-0 shrink-0">
        <SidebarContent onClose={undefined} user={user} logout={handleLogout} />
      </aside>
    </>
  )
}
