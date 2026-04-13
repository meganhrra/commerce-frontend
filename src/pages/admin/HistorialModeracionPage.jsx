import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, Filter, History, ShieldAlert } from 'lucide-react'
import api from '../../api/axios'
import DataTable from '../../components/ui/DataTable'
import { formatShort } from '../../utils/formatDate'
import { imageUrl } from '../../utils/constants'

/* ─── Admin avatar ───────────────────────────────────────── */
function AdminAvatar({ name }) {
  const parts = name?.split(' ') ?? []
  const initials = `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase()
  return (
    <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold shrink-0">
      {initials || '?'}
    </div>
  )
}

export default function HistorialModeracionPage() {
  const [historial, setHistorial] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [accion, setAccion] = useState('')
  const [stats, setStats] = useState(null)

  const load = (q = search, p = page, a = accion) => {
    setLoading(true)
    const params = new URLSearchParams({ page: p, limit: 20 })
    if (q) params.set('buscar', q)
    if (a) params.set('accion', a)
    api.get(`/admin/historial/moderacion?${params}`)
      .then((r) => { setHistorial(r.data.data); setPagination(r.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    api.get('/admin/estadisticas')
      .then((r) => setStats(r.data.data))
      .catch(() => {})
  }, [])

  useEffect(() => { load() }, [page])

  const columns = [
    {
      key: 'articulo',
      label: 'Artículo',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
            {r.imagen_principal
              ? <img
                  src={imageUrl(r.imagen_principal)}
                  alt={r.titulo}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = '/placeholder.jpg' }}
                />
              : <div className="w-full h-full flex items-center justify-center">
                  <ShieldAlert size={14} className="text-slate-300" />
                </div>
            }
          </div>
          <div className="min-w-0">
            <Link
              to={`/admin/articulos/${r.articulo_id}`}
              className="text-sm font-semibold text-slate-800 hover:text-brand transition-colors truncate block leading-tight"
            >
              {r.titulo}
            </Link>
            <p className="text-xs text-slate-400 mt-0.5 truncate">{r.vendedor}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'accion',
      label: 'Acción',
      render: (r) => {
        const isApproved = r.accion === 'aprobado'
        return (
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
            isApproved ? 'text-emerald-700' : 'text-red-600'
          }`}>
            {isApproved
              ? <CheckCircle size={13} />
              : <XCircle size={13} />}
            {isApproved ? 'Aprobado' : 'Moderado'}
          </span>
        )
      },
    },
    {
      key: 'admin',
      label: 'Admin',
      render: (r) => (
        <div className="flex items-center gap-2">
          <AdminAvatar name={r.admin} />
          <span className="text-sm text-slate-600 truncate">{r.admin ?? '—'}</span>
        </div>
      ),
    },
    {
      key: 'motivo',
      label: 'Motivo',
      render: (r) => r.motivo
        ? <span className="text-xs text-slate-500 italic">"{r.motivo}"</span>
        : <span className="text-slate-300 text-sm">—</span>,
    },
    {
      key: 'fecha',
      label: 'Fecha',
      render: (r) => (
        <span className="text-sm text-slate-500 whitespace-nowrap">{formatShort(r.fecha)}</span>
      ),
    },
  ]

  const filterToolbar = (
    <div className="flex items-center gap-2 shrink-0">
      <Filter size={13} className="text-slate-400" />
      <select
        value={accion}
        onChange={(e) => { setAccion(e.target.value); setPage(1); load(search, 1, e.target.value) }}
        className="input py-1.5 text-sm w-auto"
      >
        <option value="">Todas las acciones</option>
        <option value="aprobado">Aprobados</option>
        <option value="moderado">Moderados</option>
      </select>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Historial de moderación</h2>
          <p className="text-sm text-slate-400 mt-0.5">Registro de todas las acciones de revisión sobre artículos</p>
        </div>

        {stats && (
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <CheckCircle size={13} className="text-emerald-500" />
              <span className="text-xs font-semibold text-slate-500">Publicados</span>
              <span className="text-sm font-extrabold text-slate-800">{stats.articulos_activos}</span>
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <XCircle size={13} className="text-red-400" />
              <span className="text-xs font-semibold text-slate-500">Moderados</span>
              <span className="text-sm font-extrabold text-slate-800">{stats.articulos_moderados}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Table ── */}
      <DataTable
        columns={columns}
        data={historial}
        loading={loading}
        searchPlaceholder="Buscar por artículo o vendedor..."
        onSearch={(q) => { setSearch(q); setPage(1); load(q, 1) }}
        pagination={pagination}
        onPageChange={(p) => { setPage(p); load(search, p) }}
        toolbar={filterToolbar}
      />
    </div>
  )
}
