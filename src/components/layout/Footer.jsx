import { Link } from 'react-router-dom'
import { Store } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-sidebar text-slate-400 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand/20 rounded-xl flex items-center justify-center">
              <Store size={16} className="text-brand" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">G8 Tech</p>
              <p className="text-xs text-slate-500">Marketplace de Tecnología en Preventa</p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {[
              { label: 'Catálogo', to: '/catalogo' },
              { label: 'Registrarse', to: '/registro' },
              { label: 'Iniciar sesión', to: '/login' },
            ].map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/5 mt-8 pt-6 text-xs text-slate-600 text-center">
          © {new Date().getFullYear()} Grupo 8 Technology. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  )
}
