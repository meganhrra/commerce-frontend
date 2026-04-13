import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import api from '../../api/axios'
import ProductGrid from '../../components/ui/ProductGrid'
import Pagination from '../../components/ui/Pagination'
import { SkeletonGrid } from '../../components/ui/LoadingSpinner'

export default function CatalogoPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [articulos, setArticulos] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [categorias, setCategorias] = useState([])

  const categoriaId = searchParams.get('categoria_id') || ''
  const orden = searchParams.get('orden') || 'recientes'
  const page = parseInt(searchParams.get('page') || '1')

  useEffect(() => {
    api.get('/categorias').then((r) => setCategorias(r.data.data)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams({ page, limit: 12, orden })
    if (categoriaId) params.set('categoria_id', categoriaId)
    api.get(`/catalogo?${params}`)
      .then((r) => { setArticulos(r.data.data); setPagination(r.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [categoriaId, orden, page])

  const setOrden = (v) => setSearchParams((prev) => {
    const p = new URLSearchParams(prev); p.set('orden', v); p.delete('page'); return p
  })
  const setPage = (p) => setSearchParams((prev) => {
    const sp = new URLSearchParams(prev); sp.set('page', p); return sp
  })

  const catNombre = categorias.find((c) => String(c.id) === categoriaId)?.nombre

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {catNombre || 'Todos los artículos'}
          </h1>
          {pagination && (
            <p className="text-sm text-slate-400 mt-0.5">{pagination.total} artículos encontrados</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-slate-400" />
          <select
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
            className="input py-2 pr-8 text-sm w-auto"
          >
            <option value="recientes">Más recientes</option>
            <option value="precio_asc">Precio: menor a mayor</option>
            <option value="precio_desc">Precio: mayor a menor</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      {categorias.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setSearchParams({})}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
              !categoriaId ? 'bg-brand text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-brand/40'
            }`}
          >
            Todos
          </button>
          {categorias.map((c) => (
            <button
              key={c.id}
              onClick={() => setSearchParams({ categoria_id: c.id })}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                categoriaId === String(c.id)
                  ? 'bg-brand text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-brand/40'
              }`}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={12} />
      ) : articulos.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🔍</span>
          </div>
          <p className="text-slate-500 font-medium">No hay artículos en esta categoría.</p>
        </div>
      ) : (
        <>
          <ProductGrid articulos={articulos} />
          <Pagination page={pagination?.page} totalPages={pagination?.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
