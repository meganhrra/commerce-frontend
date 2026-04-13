import { useState, useEffect, useCallback, useRef } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Sparkles, Zap, ShieldCheck, Tag,
  SlidersHorizontal, X, ChevronDown, ArrowUpDown,
  LayoutGrid, Percent, Flame, Store, Package,
} from 'lucide-react'
import api from '../../api/axios'
import { imageUrl } from '../../utils/constants'
import ProductCard from '../../components/ui/ProductCard'
import ProductGrid from '../../components/ui/ProductGrid'
import Pagination from '../../components/ui/Pagination'
import { SkeletonGrid } from '../../components/ui/LoadingSpinner'
import useAuth from '../../hooks/useAuth'

const EMOJI_MAP = {
  default: '📦',
  celular: '📱', teléfono: '📱', smartphone: '📱', iphone: '📱', android: '📱',
  laptop: '💻', computadora: '💻', pc: '💻', notebook: '💻',
  audio: '🎧', auricular: '🎧', bocina: '🔊', parlante: '🔊',
  tv: '📺', televisor: '📺', televisión: '📺',
  zapato: '👟', tenis: '👟', zapatilla: '👟', calzado: '👟',
  ropa: '👕', camisa: '👔', pantalón: '👖',
  sofá: '🛋️', silla: '🪑', mesa: '🪑', mueble: '🛋️',
  carro: '🚗', auto: '🚗', moto: '🏍️', bicicleta: '🚲',
  consola: '🎮', videojuego: '🎮', playstation: '🎮', xbox: '🎮', nintendo: '🎮',
  cámara: '📷', foto: '📷',
  tablet: '📱', ipad: '📱',
}

function getEmoji(titulo = '', categoria = '') {
  const text = `${titulo} ${categoria}`.toLowerCase()
  for (const [key, emoji] of Object.entries(EMOJI_MAP)) {
    if (text.includes(key)) return emoji
  }
  return EMOJI_MAP.default
}

function formatPrice(n) {
  return `RD$ ${Number(n).toLocaleString('es-DO')}`
}

/* ─── Hero ─────────────────────────────────────────────── */
function HeroBanner({ isAuthenticated, isVendedor, isAdmin, user }) {
  const publishTo = isAuthenticated
    ? isAdmin ? '/admin' : '/mis-articulos'
    : '/registro'

  const [heroProducts, setHeroProducts] = useState([])
  const [heroLoading, setHeroLoading] = useState(true)

  useEffect(() => {
    api.get('/catalogo?limit=3&orden=recientes')
      .then((r) => setHeroProducts(r.data.data?.slice(0, 3) ?? []))
      .catch(() => {})
      .finally(() => setHeroLoading(false))
  }, [])

  return (
    <div className="bg-gradient-brand relative overflow-hidden">
      {/* Texture */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)',
          backgroundSize: '18px 18px',
        }}
      />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 py-10 sm:py-14">
        <div className="grid lg:grid-cols-2 gap-10 items-center">

          {/* ── Left: copy ── */}
          <div>
            {isVendedor ? (
              <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white/90 text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-white/20">
                <Store size={11} /> Panel de vendedor
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white/90 text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-white/20">
                <Sparkles size={11} /> Preventa exclusiva de tecnología
              </span>
            )}

            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight mb-3">
              {isVendedor
                ? <>Hola, {user?.nombre ?? 'vendedor'} 👋<br /><span className="text-white/70">tu tienda tech te espera</span></>
                : <>Compra y vende<br /><span className="text-white/70">con total confianza</span></>
              }
            </h1>

            <p className="text-white/60 text-base mb-7 leading-relaxed max-w-md">
              {isVendedor
                ? 'Gestiona tu inventario, revisa el estado de tus publicaciones y llega a compradores que buscan lo que ofreces.'
                : 'Descubre los mejores artículos tech en preventa. Vendedores verificados, precios reales y sin sorpresas.'
              }
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 bg-white text-brand-dark font-bold px-5 py-2.5 rounded-xl hover:bg-white/90 transition-all shadow-lg active:scale-[0.97] text-sm"
              >
                {isVendedor ? 'Ver catálogo' : 'Explorar catálogo'} <ArrowRight size={14} />
              </a>
              <Link
                to={publishTo}
                className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-white/25 transition-all border border-white/30 text-sm"
              >
                {isVendedor ? 'Mis artículos' : isAuthenticated ? 'Mis artículos' : 'Vender ahora'}
              </Link>
            </div>

            {/* Trust stats */}
            <div className="mt-8 flex gap-6 flex-wrap">
              {[
                { value: '+500', label: 'Artículos tech'     },
                { value: '+120', label: 'Vendedores activos' },
                { value: '24h',  label: 'Aprobación'         },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-extrabold text-white">{value}</p>
                  <p className="text-white/55 text-xs mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: live product cards ── */}
          <div className="hidden lg:flex flex-col gap-3">
            {heroLoading ? (
              /* Skeleton while loading */
              [0, 1, 2].map((i) => (
                <div key={i} className="bg-white/10 border border-white/15 rounded-2xl p-4 flex items-center gap-4 animate-pulse">
                  <div className="w-14 h-14 rounded-xl bg-white/15 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-white/15 rounded w-3/4" />
                    <div className="h-2.5 bg-white/10 rounded w-1/2" />
                  </div>
                  <div className="space-y-1 text-right">
                    <div className="h-3 bg-white/15 rounded w-20" />
                    <div className="h-2.5 bg-white/10 rounded w-12 ml-auto" />
                  </div>
                </div>
              ))
            ) : heroProducts.length === 0 ? null : (
              heroProducts.map((p, i) => (
                <Link
                  key={p.articulo_id}
                  to={`/catalogo/${p.articulo_id}`}
                  className={`group flex items-center gap-4 rounded-2xl p-4 border transition-all shadow-lg hover:shadow-xl hover:scale-[1.01] ${
                    i === 1
                      ? 'bg-white/18 border-white/30 shadow-xl scale-[1.02]'
                      : 'bg-white/10 border-white/20'
                  }`}
                >
                  {/* Product image */}
                  <div className="w-14 h-14 rounded-xl bg-white/20 overflow-hidden shrink-0">
                    {p.imagen_principal ? (
                      <img
                        src={imageUrl(p.imagen_principal)}
                        alt={p.titulo}
                        className="w-full h-full object-contain"
                        onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.innerHTML = '<span class="w-full h-full flex items-center justify-center text-2xl">📦</span>' }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm truncate group-hover:text-white/90">
                      {p.titulo}
                    </p>
                    <p className="text-white/50 text-xs mt-0.5 truncate">
                      {p.categoria ?? 'Sin categoría'}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    {p.precio_anterior && (
                      <p className="text-white/40 text-xs line-through">
                        {formatPrice(p.precio_anterior)}
                      </p>
                    )}
                    <p className="text-white font-bold text-sm">{formatPrice(p.precio)}</p>
                    {p.es_oferta ? (
                      <span className="text-[10px] bg-amber-400/25 text-amber-200 px-2 py-0.5 rounded-full font-medium">Oferta</span>
                    ) : (
                      <span className="text-[10px] bg-green-400/20 text-green-300 px-2 py-0.5 rounded-full font-medium">Nuevo</span>
                    )}
                  </div>
                </Link>
              ))
            )}

            <p className="text-center text-white/35 text-xs mt-1 flex items-center justify-center gap-1.5">
              <ShieldCheck size={11} /> Cada artículo pasa revisión antes de aparecer en el catálogo
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}

/* ─── Feature bar ───────────────────────────────────────── */
function FeatureBar() {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap justify-center gap-6 sm:gap-10">
        {[
          { icon: ShieldCheck, text: 'Cada artículo pasa revisión antes de publicarse' },
          { icon: Zap,         text: 'Aprobaciones en menos de 24 horas'             },
          { icon: Tag,         text: 'Precios de preventa, siempre competitivos'      },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-2 text-slate-600 text-xs font-semibold">
            <Icon size={13} className="text-brand shrink-0" />
            {text}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── My articles bar (vendor-only) ─────────────────────── */
function MyArticlesBar({ userId, filters }) {
  const [misArticulos, setMisArticulos] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    if (!userId) return
    api.get('/mis-articulos?limit=20').then((r) => {
      const activos = (r.data.data || []).filter((a) => a.estado === 'activo')
      setMisArticulos(activos)
    }).catch(() => {})
  }, [userId])

  // Apply active filters client-side
  const visible = misArticulos.filter((a) => {
    if (filters.categoriaId && String(a.categoria_id) !== String(filters.categoriaId)) return false
    if (filters.precioMin && a.precio < Number(filters.precioMin)) return false
    if (filters.precioMax && a.precio > Number(filters.precioMax)) return false
    if (filters.soloOfertas && !a.es_oferta) return false
    return true
  })

  if (!visible.length) return null

  // Convert mis-articulos format to catalog format for ProductCard
  const toCard = (a) => ({
    articulo_id: a.id,
    titulo: a.titulo,
    precio: a.precio,
    precio_anterior: a.precio_anterior,
    es_oferta: a.es_oferta,
    ubicacion: a.ubicacion,
    categoria: a.categoria,
    categoria_id: a.categoria_id,
    imagen_principal: a.imagen_principal,
    vendedor: '',
  })

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand/10 flex items-center justify-center shrink-0">
            <Store size={16} className="text-brand" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-800 leading-tight">Tus artículos en venta</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-semibold text-brand">{visible.length}</span> artículo{visible.length !== 1 ? 's' : ''} activo{visible.length !== 1 ? 's' : ''}
              {(filters.categoriaId || filters.precioMin || filters.precioMax || filters.soloOfertas) && ' · filtrados'}
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/mis-articulos')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark transition-colors"
        >
          Administrar <ArrowRight size={13} />
        </button>
      </div>

      {/* Cards */}
      <div className="bg-brand/[0.03] border border-brand/15 rounded-2xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visible.slice(0, 4).map((a) => (
            <ProductCard key={a.id} articulo={toCard(a)} showEdit />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 mt-8">
        <div className="flex-1 h-px bg-slate-200" />
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] px-1 flex items-center gap-1.5">
          <Package size={10} /> Catálogo general
        </span>
        <div className="flex-1 h-px bg-slate-200" />
      </div>
    </div>
  )
}

/* ─── Discovery section header ──────────────────────────── */
function SectionRow({ icon: Icon, iconBg, iconColor, title, subtitle, actionLabel, onAction }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
          <Icon size={17} className={iconColor} />
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-slate-800 leading-tight">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {actionLabel && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark transition-colors shrink-0"
        >
          {actionLabel} <ArrowRight size={13} />
        </button>
      )}
    </div>
  )
}

/* ─── Discovery view (no filters active) ────────────────── */
function DiscoveryView({ userId, userRol, setSearchParams, categorias, todos, todosPagination, loadingTodos, page }) {
  const [ofertas, setOfertas]   = useState([])
  const [loadingO, setLoadingO] = useState(true)

  useEffect(() => {
    const exclude = (data) =>
      (userId && userRol === 'vendedor')
        ? data.filter((a) => a.vendedor_id !== userId)
        : data

    api.get('/catalogo?oferta=true&limit=4&orden=recientes')
      .then((r) => setOfertas(exclude(r.data.data ?? [])))
      .catch(() => {})
      .finally(() => setLoadingO(false))
  }, [userId, userRol])

  const goFilter = (key, val) =>
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev)
      p.set(key, val)
      p.delete('page')
      return p
    })

  return (
    <div className="space-y-2">

      {/* ── Ofertas ── */}
      {(loadingO || ofertas.length > 0) && (
        <>
          <div className="pb-2">
            <SectionRow
              icon={Flame}
              iconBg="bg-amber-50"
              iconColor="text-amber-500"
              title="Ofertas del momento"
              subtitle="Artículos con precio rebajado"
              actionLabel="Ver todas"
              onAction={() => goFilter('oferta', 'true')}
            />
            {loadingO ? (
              <SkeletonGrid count={4} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ofertas.slice(0, 4).map((a) => (
                  <ProductCard key={a.articulo_id} articulo={a} />
                ))}
              </div>
            )}
          </div>
          <div className="py-4">
            <div className="h-px bg-slate-200" />
          </div>
        </>
      )}

      {/* ── Todos los productos (paginated) ── */}
      <div>
        <SectionRow
          icon={LayoutGrid}
          iconBg="bg-slate-100"
          iconColor="text-slate-600"
          title="Todos los productos"
          subtitle={todosPagination && !loadingTodos ? `${todosPagination.total} artículos disponibles` : undefined}
          actionLabel="Ver todos"
          onAction={() => goFilter('orden', 'recientes')}
        />
        {loadingTodos ? (
          <SkeletonGrid count={12} />
        ) : todos.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-10">No hay artículos disponibles aún.</p>
        ) : (
          <>
            <ProductGrid articulos={todos} />
            <Pagination
              page={todosPagination?.page}
              totalPages={todosPagination?.totalPages}
              onPageChange={(p) =>
                setSearchParams((prev) => { const sp = new URLSearchParams(prev); sp.set('page', p); return sp })
              }
            />
          </>
        )}
      </div>

    </div>
  )
}

/* ─── Catalog section ───────────────────────────────────── */
function CatalogSection() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [articulos, setArticulos] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [categorias, setCategorias] = useState([])
  const [showPricePanel, setShowPricePanel] = useState(false)
  const priceRef = useRef(null)

  const categoriaId = searchParams.get('categoria_id') || ''
  const orden = searchParams.get('orden') || ''
  const soloOfertas = searchParams.get('oferta') === 'true'
  const precioMin = searchParams.get('precio_min') || ''
  const precioMax = searchParams.get('precio_max') || ''
  const page = parseInt(searchParams.get('page') || '1')

  const [priceInput, setPriceInput] = useState({ min: precioMin, max: precioMax })

  // Discovery mode = no filters and no explicit order selected
  const hasFilters = categoriaId || soloOfertas || precioMin || precioMax || orden
  const isDiscovery = !hasFilters

  /* Close price panel when clicking outside */
  useEffect(() => {
    const handler = (e) => {
      if (priceRef.current && !priceRef.current.contains(e.target)) {
        setShowPricePanel(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    api.get('/categorias').then((r) => setCategorias(r.data.data)).catch(() => {})
  }, [])

  const efectiveOrden = orden || 'recientes'

  const fetchArticulos = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams({ page, limit: 12, orden: efectiveOrden })
    if (categoriaId) params.set('categoria_id', categoriaId)
    if (soloOfertas) params.set('oferta', 'true')
    if (precioMin) params.set('precio_min', precioMin)
    if (precioMax) params.set('precio_max', precioMax)
    if (user?.id && user?.rol === 'vendedor') params.set('prioridad_usuario_id', user.id)

    api.get(`/catalogo?${params}`)
      .then((r) => {
        const data = r.data.data || []
        const filtered = (user?.id && user?.rol === 'vendedor')
          ? data.filter((a) => a.vendedor_id !== user.id)
          : data
        setArticulos(filtered)
        setPagination(r.data.pagination)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [categoriaId, efectiveOrden, soloOfertas, precioMin, precioMax, page, user?.id, user?.rol, isDiscovery])

  useEffect(() => { fetchArticulos() }, [fetchArticulos])

  const setParam = (key, value) => {
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev)
      if (value) p.set(key, value)
      else p.delete(key)
      p.delete('page')
      return p
    })
  }

  const toggleOferta = () => setParam('oferta', soloOfertas ? '' : 'true')

  const applyPrices = () => {
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev)
      if (priceInput.min) p.set('precio_min', priceInput.min)
      else p.delete('precio_min')
      if (priceInput.max) p.set('precio_max', priceInput.max)
      else p.delete('precio_max')
      p.delete('page')
      return p
    })
    setShowPricePanel(false)
  }

  const clearPrices = () => {
    setPriceInput({ min: '', max: '' })
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev)
      p.delete('precio_min')
      p.delete('precio_max')
      p.delete('page')
      return p
    })
    setShowPricePanel(false)
  }

  const clearAll = () => {
    setSearchParams({})
    setPriceInput({ min: '', max: '' })
  }

  const hasPriceFilter = precioMin || precioMax
  const catActual = categorias.find((c) => String(c.id) === categoriaId)

  return (
    <section id="catalogo" className="max-w-7xl mx-auto px-4 py-6">

      {/* ── Filter bar ── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="flex items-center gap-3 flex-wrap">

          {/* Sort select */}
          <div className="flex items-center gap-2 min-w-0">
            <ArrowUpDown size={15} className="text-slate-400 shrink-0" />
            <span className="text-sm font-medium text-slate-500 shrink-0">Ordenar:</span>
            <div className="relative">
              <select
                value={efectiveOrden}
                onChange={(e) => setParam('orden', e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-3 py-2 pr-8 cursor-pointer hover:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors"
              >
                <option value="recientes">Más recientes</option>
                <option value="precio_asc">Menor precio</option>
                <option value="precio_desc">Mayor precio</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="w-px h-6 bg-slate-200 hidden sm:block" />

          {/* Price range */}
          <div className="relative" ref={priceRef}>
            <button
              onClick={() => setShowPricePanel((v) => !v)}
              className={`inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg border transition-all ${
                hasPriceFilter
                  ? 'bg-brand/5 border-brand/30 text-brand'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-brand/30 hover:text-brand hover:bg-brand/5'
              }`}
            >
              <SlidersHorizontal size={15} />
              {hasPriceFilter
                ? `RD$ ${precioMin || '0'} – ${precioMax || '∞'}`
                : 'Rango de precio'}
              <ChevronDown size={13} className={`transition-transform ${showPricePanel ? 'rotate-180' : ''}`} />
            </button>

            {showPricePanel && (
              <div className="absolute left-0 top-12 w-72 bg-white rounded-2xl shadow-modal border border-slate-200 p-5 z-30 animate-scale-in">
                <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <SlidersHorizontal size={14} className="text-brand" />
                  Rango de precio (RD$)
                </p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1.5 block">Mínimo</label>
                    <input
                      type="number"
                      value={priceInput.min}
                      onChange={(e) => setPriceInput((p) => ({ ...p, min: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1.5 block">Máximo</label>
                    <input
                      type="number"
                      value={priceInput.max}
                      onChange={(e) => setPriceInput((p) => ({ ...p, max: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors"
                      placeholder="Sin límite"
                      min="0"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={clearPrices}
                    className="flex-1 py-2 text-sm font-medium text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Limpiar
                  </button>
                  <button
                    onClick={applyPrices}
                    className="flex-1 py-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark rounded-lg transition-colors"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-slate-200 hidden sm:block" />

          {/* Offers toggle */}
          <button
            onClick={toggleOferta}
            className={`inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg border transition-all ${
              soloOfertas
                ? 'bg-amber-50 border-amber-300 text-amber-700'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50'
            }`}
          >
            <Percent size={14} />
            Solo ofertas
            {soloOfertas && <span className="w-2 h-2 rounded-full bg-amber-400 ml-0.5" />}
          </button>

          {/* Clear filters */}
          {hasFilters && (
            <>
              <div className="w-px h-6 bg-slate-200 hidden sm:block" />
              <button
                onClick={clearAll}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand transition-colors"
              >
                <X size={14} /> Quitar filtros
              </button>
            </>
          )}
        </div>

        {/* Category chips */}
        {categorias.length > 0 && (
          <>
            <div className="border-t border-slate-200 my-3" />
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 shrink-0 mr-1">
                <LayoutGrid size={14} />
                Categoría:
              </span>
              <button
                onClick={() => setParam('categoria_id', '')}
                className={`inline-flex items-center text-sm font-medium px-4 py-1.5 rounded-full border transition-all ${
                  !categoriaId
                    ? 'bg-brand text-white border-brand shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-brand/40 hover:text-brand hover:bg-brand/5'
                }`}
              >
                Todos
              </button>
              {categorias.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setParam('categoria_id', categoriaId === String(c.id) ? '' : String(c.id))}
                  className={`inline-flex items-center text-sm font-medium px-4 py-1.5 rounded-full border transition-all ${
                    categoriaId === String(c.id)
                      ? 'bg-brand text-white border-brand shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-brand/40 hover:text-brand hover:bg-brand/5'
                  }`}
                >
                  {c.nombre}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Vendor's own articles ── */}
      {user?.rol === 'vendedor' && (
        <MyArticlesBar
          userId={user.id}
          filters={{ categoriaId, precioMin, precioMax, soloOfertas }}
        />
      )}

      {/* ── Discovery mode (no filters) ── */}
      {isDiscovery ? (
        <DiscoveryView
          userId={user?.id}
          userRol={user?.rol}
          setSearchParams={setSearchParams}
          categorias={categorias}
          todos={articulos}
          todosPagination={pagination}
          loadingTodos={loading}
          page={page}
        />
      ) : (
        <>
          {/* Filtered results header */}
          <div className="flex items-end justify-between mb-5 gap-4 flex-wrap">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">
                {catActual ? catActual.nombre : soloOfertas ? 'Ofertas' : 'Productos'}
              </h2>
              {pagination && !loading && (
                <p className="text-sm text-slate-400 mt-1">{pagination.total} artículos</p>
              )}
            </div>
          </div>

          {loading ? (
            <SkeletonGrid count={12} />
          ) : articulos.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🔍</span>
              </div>
              <p className="text-slate-700 font-semibold text-lg">No hay productos con esos filtros</p>
              <p className="text-sm text-slate-400 mt-1 mb-6">Prueba cambiando la categoría o quitando algunos filtros.</p>
              <button onClick={clearAll} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-brand border border-brand/30 bg-brand/5 hover:bg-brand/10 rounded-xl transition-colors mx-auto">
                <X size={14} /> Quitar todos los filtros
              </button>
            </div>
          ) : (
            <>
              <ProductGrid articulos={articulos} />
              <Pagination
                page={pagination?.page}
                totalPages={pagination?.totalPages}
                onPageChange={(p) =>
                  setSearchParams((prev) => { const sp = new URLSearchParams(prev); sp.set('page', p); return sp })
                }
              />
            </>
          )}
        </>
      )}
    </section>
  )
}

/* ─── Page ──────────────────────────────────────────────── */
export default function HomePage() {
  const { isAuthenticated, isVendedor, isAdmin, user } = useAuth()

  return (
    <div>
      <HeroBanner
        isAuthenticated={isAuthenticated}
        isVendedor={isVendedor}
        isAdmin={isAdmin}
        user={user}
      />
      <FeatureBar />
      <CatalogSection />
    </div>
  )
}
