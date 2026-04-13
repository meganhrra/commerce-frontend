import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Home } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#F8FAFC]">
      <div className="text-center max-w-md animate-fade-up">
        <div className="relative mb-8 inline-block">
          <div className="text-9xl font-black text-gradient leading-none">404</div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-2 bg-gradient-to-r from-brand to-violet-500 rounded-full blur-sm" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-3">Página no encontrada</h1>
        <p className="text-slate-500 mb-8 leading-relaxed">
          La página que buscas no existe, fue movida o ya no está disponible.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-outline gap-2">
            <ArrowLeft size={14} /> Volver
          </button>
          <Link to="/" className="btn-primary gap-2">
            <Home size={14} /> Inicio
          </Link>
        </div>
      </div>
    </div>
  )
}
