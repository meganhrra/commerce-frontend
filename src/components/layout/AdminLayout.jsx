import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LayoutDashboard, Users, Package, Clock, Tag, UserCircle, ChevronRight } from 'lucide-react'
import AdminSidebar from './AdminSidebar'
import useAuth from '../../hooks/useAuth'
import useNotifications from '../../hooks/useNotifications'

const PAGE_META = {
  '/admin':                { title: 'Dashboard',              icon: LayoutDashboard, desc: 'Resumen general de la plataforma'         },
  '/admin/usuarios':       { title: 'Usuarios',               icon: Users,           desc: 'Gestión de vendedores registrados'         },
  '/admin/articulos':      { title: 'Artículos',              icon: Package,         desc: 'Revisión y moderación del catálogo'        },
  '/admin/historial':      { title: 'Historial de moderación',icon: Clock,           desc: 'Registro de acciones sobre artículos'      },
  '/admin/historial-usuarios': { title: 'Historial de usuarios', icon: Clock,        desc: 'Registro de acciones sobre cuentas'        },
  '/admin/categorias':     { title: 'Categorías',             icon: Tag,             desc: 'Organización del catálogo por tipo'        },
  '/admin/perfil':         { title: 'Mi perfil',              icon: UserCircle,      desc: 'Datos de tu cuenta de administrador'       },
  '/admin/notificaciones': { title: 'Notificaciones',         icon: Bell,            desc: 'Alertas y avisos del sistema'              },
}

export default function AdminLayout() {
  const { user } = useAuth()
  const { count } = useNotifications()
  const location = useLocation()
  const navigate = useNavigate()

  const meta =
    Object.entries(PAGE_META).find(([path]) =>
      path === location.pathname ||
      (path !== '/admin' && location.pathname.startsWith(path + '/'))
    )?.[1] ?? { title: 'Admin', icon: LayoutDashboard, desc: '' }

  const PageIcon = meta.icon

  return (
    <div className="flex min-h-screen bg-[#F2F3F5]">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">

        {/* ── Top bar ── */}
        <header className="bg-white border-b border-slate-200 px-6 lg:pl-8 pl-16 sticky top-0 z-30"
          style={{ boxShadow: '0 1px 3px 0 rgba(0,0,0,0.06)' }}>
          <div className="py-5 flex items-center justify-between gap-4">

            {/* Left: page identity */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-brand/10 flex items-center justify-center shrink-0">
                <PageIcon size={15} className="text-brand" />
              </div>
              <div className="min-w-0 hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm font-extrabold text-slate-800 leading-none tracking-tight truncate">
                    {meta.title}
                  </h1>
                </div>
                {meta.desc && (
                  <p className="text-xs text-slate-500 mt-0.5 leading-none truncate">{meta.desc}</p>
                )}
              </div>
              {/* Mobile: just title */}
              <h1 className="sm:hidden text-sm font-bold text-slate-800 truncate">{meta.title}</h1>
            </div>

            {/* Right: actions */}
            <div className="flex items-center gap-2 shrink-0">

              {/* Bell */}
              <button
                onClick={() => navigate('/admin/notificaciones')}
                className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors group"
              >
                <Bell size={17} className="text-slate-500 group-hover:text-brand transition-colors" />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand text-white text-[9px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center leading-none shadow-sm">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </button>

              {/* Divider */}
              <div className="h-6 w-px bg-slate-200 mx-1" />

              {/* User chip */}
              {user && (
                <button
                  onClick={() => navigate('/admin/perfil')}
                  className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl hover:bg-slate-100 transition-colors group"
                >
                  <div className="w-7 h-7 rounded-lg bg-brand text-white flex items-center justify-center text-xs font-extrabold shadow-sm shrink-0">
                    {user.nombre?.[0]}{user.apellido?.[0]}
                  </div>
                  <div className="hidden md:block text-left leading-snug">
                    <p className="text-xs font-semibold text-slate-800 leading-tight">
                      {user.nombre} {user.apellido}
                    </p>
                    <p className="text-xs text-slate-500 leading-tight">Administrador</p>
                  </div>
                  <ChevronRight size={12} className="text-slate-300 group-hover:text-slate-500 transition-colors hidden md:block" />
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
