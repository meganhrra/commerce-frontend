import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import api from '../../api/axios'
import ProductGrid from '../../components/ui/ProductGrid'
import Pagination from '../../components/ui/Pagination'
import { SkeletonGrid } from '../../components/ui/LoadingSpinner'

export default function BuscarPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const page = parseInt(searchParams.get('page') || '1')

  const [articulos, setArticulos] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(false)
  const [categorias, setCategorias] = useState([])
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    categoria_id: searchParams.get('categoria_id') || '',
    precio_min: searchParams.get('precio_min') || '',
    precio_max: searchParams.get('precio_max') || '',
    ubicacion: searchParams.get('ubicacion') || '',
    oferta: searchParams.get('oferta') || '',
  })

  useEffect(() => {
    api.get('/categorias').then((r) => setCategorias(r.data.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!q) return
    setLoading(true)
    const params = new URLSearchParams({ q, page, limit: 12 })
    if (filters.categoria_id) params.set('categoria_id', filters.categoria_id)
    if (filters.precio_min) params.set('precio_min', filters.precio_min)
    if (filters.precio_max) params.set('precio_max', filters.precio_max)
    if (filters.ubicacion) params.set('ubicacion', filters.ubicacion)
    if (filters.oferta) params.set('oferta', filters.oferta)

    api.get(`/catalogo/buscar?${params}`)
      .then((r) => { setArticulos(r.data.data); setPagination(r.data.pagination) })
      .catch(() => { setArticulos([]); setPagination(null) })
      .finally(() => setLoading(false))
  }, [q, page, filters])

  const applyFilters = () => {
    const p = new URLSearchParams({ q })
    Object.entries(filters).forEach(([k, v]) => { if (v) p.set(k, v) })
    setSearchParams(p)
    setShowFilters(false)
  }

  const clearFilters = () => {
    setFilters({ categoria_id: '', precio_min: '', precio_max: '', ubicacion: '', oferta: '' })
    setSearchParams({ q })
  }

  const hasFilters = Object.values(filters).some(Boolean)
  const setPage = (p) => setSearchParams((prev) => { const sp = new URLSearchParams(prev); sp.set('page', p); return sp })

  if (!q) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">🔍</span>
        </div>
        <p className="text-slate-500 font-medium">Ingresa un término en la barra de búsqueda.</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Resultados para <span className="text-brand">&ldquo;{q}&rdquo;</span>
          </h1>
          {pagination && (
            <p className="text-sm text-slate-400 mt-0.5">{pagination.total} artículos encontrados</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`btn-outline gap-2 ${showFilters ? 'border-brand text-brand' : ''}`}
          >
            <SlidersHorizontal size={14} /> Filtros
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost text-danger gap-1.5">
              <X size={13} /> Limpiar
            </button>
          )}
        </div>
      </div>

      {showFilters && (
        <div className="card p-5 mb-6 animate-scale-in">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label">Categoría</label>
              <select value={filters.categoria_id} onChange={(e) => setFilters((f) => ({ ...f, categoria_id: e.target.value }))}
                className="input">
                <option value="">Todas las categorías</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Precio mínimo</label>
              <input type="number" value={filters.precio_min}
                onChange={(e) => setFilters((f) => ({ ...f, precio_min: e.target.value }))}
                className="input" placeholder="RD$ 0" min="0" />
            </div>
            <div>
              <label className="label">Precio máximo</label>
              <input type="number" value={filters.precio_max}
                onChange={(e) => setFilters((f) => ({ ...f, precio_max: e.target.value }))}
                className="input" placeholder="Sin límite" min="0" />
            </div>
            <div>
              <label className="label">Ubicación</label>
              <input type="text" value={filters.ubicacion}
                onChange={(e) => setFilters((f) => ({ ...f, ubicacion: e.target.value }))}
                className="input" placeholder="Ciudad o sector..." />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div className={`w-10 h-5 rounded-full transition-colors duration-200 relative ${filters.oferta === 'true' ? 'bg-brand' : 'bg-slate-200'}`}
                  onClick={() => setFilters((f) => ({ ...f, oferta: f.oferta === 'true' ? '' : 'true' }))}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${filters.oferta === 'true' ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm font-medium text-slate-700">Solo ofertas</span>
              </label>
            </div>
            <div className="flex items-end">
              <button onClick={applyFilters} className="btn-primary w-full justify-center">Aplicar filtros</button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={12} />
      ) : articulos.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">😕</span>
          </div>
          <p className="text-slate-500 font-medium">Sin resultados para &ldquo;{q}&rdquo;</p>
          <p className="text-sm text-slate-400 mt-1">Intenta con otros términos o menos filtros.</p>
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
