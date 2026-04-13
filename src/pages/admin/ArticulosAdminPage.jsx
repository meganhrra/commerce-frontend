import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { Eye, CheckCircle, XCircle, Package, Clock, ChevronRight, Filter } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import DataTable from '../../components/ui/DataTable'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { SkeletonList } from '../../components/ui/LoadingSpinner'
import { formatShort } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { imageUrl } from '../../utils/constants'

/* ─── Tab: Todos los artículos ─────────────────────────── */
function TabTodos({ initialEstado = '' }) {
  const navigate = useNavigate()
  const [articulos, setArticulos] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [estado, setEstado] = useState(initialEstado)

  const load = useCallback((q = search, p = page, e = estado) => {
    setLoading(true)
    const params = new URLSearchParams({ page: p, limit: 20 })
    if (q) params.set('buscar', q)
    if (e) params.set('estado', e)
    api.get(`/admin/articulos?${params}`)
      .then((r) => { setArticulos(r.data.data); setPagination(r.data.pagination) })
      .catch(() => toast.error('Error al cargar artículos'))
      .finally(() => setLoading(false))
  }, [search, page, estado])

  useEffect(() => { load() }, [page])

  const columns = [
    {
      key: 'titulo',
      label: 'Artículo',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
            <img
              src={imageUrl(r.imagen_principal)}
              alt={r.titulo}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = '/placeholder.jpg' }}
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 leading-tight truncate">{r.titulo}</p>
            <p className="text-xs text-slate-400 truncate mt-0.5">{r.vendedor}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'categoria',
      label: 'Categoría',
      render: (r) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
          {r.categoria ?? '—'}
        </span>
      ),
    },
    {
      key: 'precio',
      label: 'Precio',
      render: (r) => (
        <span className="text-sm font-bold text-slate-700">{formatPrice(r.precio)}</span>
      ),
    },
    { key: 'estado', label: 'Estado', render: (r) => <Badge estado={r.estado} /> },
    {
      key: 'created_at',
      label: 'Publicado',
      render: (r) => (
        <span className="text-sm text-slate-500">{formatShort(r.created_at)}</span>
      ),
    },
  ]

  const filterToolbar = (
    <div className="flex items-center gap-2 shrink-0">
      <Filter size={13} className="text-slate-400" />
      <select
        value={estado}
        onChange={(e) => { setEstado(e.target.value); setPage(1); load(search, 1, e.target.value) }}
        className="input py-1.5 text-sm w-auto"
      >
        <option value="">Todos los estados</option>
        <option value="en_revision">En revisión</option>
        <option value="activo">Activo</option>
        <option value="pausado">Pausado</option>
        <option value="vendido">Vendido</option>
        <option value="moderado">Moderado</option>
      </select>
    </div>
  )

  return (
    <DataTable
      columns={columns}
      data={articulos}
      loading={loading}
      searchPlaceholder="Buscar por título o vendedor..."
      onSearch={(q) => { setSearch(q); setPage(1); load(q, 1) }}
      pagination={pagination}
      onPageChange={(p) => { setPage(p); load(search, p) }}
      toolbar={filterToolbar}
      actions={(row) => (
        <button
          onClick={() => navigate(`/admin/articulos/${row.id ?? row.articulo_id}`)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark transition-colors"
        >
          Ver <ChevronRight size={13} />
        </button>
      )}
    />
  )
}

/* ─── Tab: En revisión ──────────────────────────────────── */
function TabRevision({ onCountChange }) {
  const [articulos, setArticulos] = useState([])
  const [loading, setLoading] = useState(true)
  const [moderarOpen, setModerarOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [procesando, setProcesando] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/admin/articulos/en-revision?limit=50')
      .then((r) => {
        const data = r.data.data ?? []
        setArticulos(data)
        onCountChange(data.length)
      })
      .catch(() => toast.error('Error al cargar artículos en revisión'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const aprobar = async (id) => {
    setProcesando(id)
    try {
      await api.patch(`/admin/articulos/${id}/aprobar`)
      const updated = articulos.filter((a) => a.id !== id)
      setArticulos(updated)
      onCountChange(updated.length)
      toast.success('Artículo aprobado y publicado')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al aprobar')
    } finally {
      setProcesando(null)
    }
  }

  const openModerar = (id) => { setSelectedId(id); setMotivo(''); setModerarOpen(true) }

  const moderar = async () => {
    if (!motivo.trim()) { toast.error('Ingresa el motivo de moderación'); return }
    setActionLoading(true)
    try {
      await api.patch(`/admin/articulos/${selectedId}/moderar`, { motivo })
      const updated = articulos.filter((a) => a.id !== selectedId)
      setArticulos(updated)
      onCountChange(updated.length)
      setModerarOpen(false)
      toast.success('Artículo moderado')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al moderar')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <SkeletonList count={4} />

  return (
    <div className="space-y-4 animate-fade-up">
      {articulos.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={24} className="text-success" />
          </div>
          <p className="font-semibold text-slate-700 text-lg">¡Todo al día!</p>
          <p className="text-sm text-slate-400 mt-1">No hay artículos pendientes de revisión.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <Package size={16} className="text-brand" />
            <span className="font-semibold text-slate-700">
              {articulos.length} pendiente{articulos.length !== 1 ? 's' : ''} de revisión
            </span>
          </div>

          {articulos.map((art) => (
            <div key={art.id} className="card p-5 flex gap-4 hover:shadow-card-hover transition-all duration-200">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                <img
                  src={imageUrl(art.imagen_principal)}
                  alt={art.titulo}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = '/placeholder.jpg' }}
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 line-clamp-1">{art.titulo}</h3>
                <p className="text-brand-dark font-bold text-sm mt-0.5">{formatPrice(art.precio)}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  <span className="font-medium">{art.vendedor}</span>
                  {' · '}{formatShort(art.fecha_publicacion || art.created_at)}
                </p>
                {art.descripcion && (
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{art.descripcion}</p>
                )}
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <Link
                  to={`/admin/articulos/${art.id}`}
                  className="btn-ghost gap-1.5 text-xs py-1.5 px-2.5 text-slate-500"
                >
                  <Eye size={12} /> Ver detalle
                </Link>
                <button
                  onClick={() => aprobar(art.id)}
                  disabled={procesando === art.id}
                  className="btn-success gap-1.5 text-xs py-1.5 px-2.5"
                >
                  {procesando === art.id
                    ? <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                    : <CheckCircle size={12} />}
                  Aprobar
                </button>
                <button onClick={() => openModerar(art.id)} className="btn-danger gap-1.5 text-xs py-1.5 px-2.5">
                  <XCircle size={12} /> Moderar
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      <Modal isOpen={moderarOpen} onClose={() => setModerarOpen(false)} title="Moderar artículo" size="md">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            El vendedor recibirá una notificación con el motivo. El artículo quedará oculto del catálogo.
          </p>
          <div>
            <label className="label">Motivo de moderación *</label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              rows={4}
              className="input resize-none"
              placeholder="Describe por qué se modera este artículo..."
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={() => setModerarOpen(false)}
              className="btn-outline whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={moderar}
              disabled={actionLoading}
              className="btn-danger whitespace-nowrap min-w-[110px]"
            >
              {actionLoading
                ? <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Moderando...
                  </span>
                : 'Moderar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

/* ─── Page ──────────────────────────────────────────────── */
export default function ArticulosAdminPage() {
  const [searchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === 'revision' ? 'revision' : 'todos'
  const initialEstado = searchParams.get('estado') ?? ''
  const [tab, setTab] = useState(initialTab)
  const [pendingCount, setPendingCount] = useState(0)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/estadisticas')
      .then((r) => setStats(r.data.data))
      .catch(() => {})
  }, [])

  const tabs = [
    { id: 'todos', label: 'Todos los artículos', icon: Package },
    { id: 'revision', label: 'En revisión', icon: Clock, badge: pendingCount },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Artículos</h2>
          <p className="text-sm text-slate-400 mt-0.5">Gestiona y modera los artículos del catálogo</p>
        </div>

        {stats && (
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-slate-500">Publicados</span>
              <span className="text-sm font-extrabold text-slate-800">{stats.articulos_activos}</span>
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-xs font-semibold text-slate-500">En revisión</span>
              <span className="text-sm font-extrabold text-slate-800">{stats.articulos_en_revision}</span>
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <span className="text-xs font-semibold text-slate-500">Moderados</span>
              <span className="text-sm font-extrabold text-slate-800">{stats.articulos_moderados}</span>
            </div>
          </div>
        )}
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {tabs.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === id
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon size={14} />
            {label}
            {badge > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'todos'
        ? <TabTodos initialEstado={initialEstado} />
        : <TabRevision onCountChange={setPendingCount} />}

    </div>
  )
}
