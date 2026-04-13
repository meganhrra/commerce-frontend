import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import api from '../../api/axios'

export default function CategoryMenu() {
  const [categorias, setCategorias] = useState([])
  const [searchParams] = useSearchParams()

  useEffect(() => {
    api.get('/categorias').then((res) => setCategorias(res.data.data)).catch(() => {})
  }, [])

  const activeCatId = searchParams.get('categoria_id')

  if (!categorias.length) return null

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none no-scrollbar">
          <Link
            to="/catalogo"
            className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap ${
              !activeCatId
                ? 'bg-brand/10 text-brand-dark'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            Todos
          </Link>
          <span className="text-slate-200">|</span>
          {categorias.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalogo?categoria_id=${cat.id}`}
              className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap ${
                activeCatId === String(cat.id)
                  ? 'bg-brand/10 text-brand-dark'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat.nombre}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
