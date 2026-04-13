import { useState, useEffect } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { Eye, Users, History, ChevronRight, UserCheck, UserX, Filter } from 'lucide-react'
import api from '../../api/axios'
import DataTable from '../../components/ui/DataTable'
import { formatShort } from '../../utils/formatDate'

/* ─── Avatar with initials ───────────────────────────────── */
function UserAvatar({ nombre, apellido }) {
  const initials = `${nombre?.[0] ?? ''}${apellido?.[0] ?? ''}`.toUpperCase()
  const colors = [
    'bg-violet-100 text-violet-700',
    'bg-sky-100 text-sky-700',
    'bg-emerald-100 text-emerald-700',
    'bg-amber-100 text-amber-700',
    'bg-rose-100 text-rose-700',
    'bg-indigo-100 text-indigo-700',
  ]
  const color = colors[(nombre?.charCodeAt(0) ?? 0) % colors.length]
  return (
    <div className={`w-8 h-8 rounded-full ${color} flex items-center justify-center text-xs font-bold shrink-0`}>
      {initials || '?'}
    </div>
  )
}

/* ─── Tab: Usuarios ─────────────────────────────────────── */
function TabUsuarios({ initialActivo = '' }) {
  const navigate = useNavigate()
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [activo, setActivo] = useState(initialActivo)

  const load = (q = search, p = page, a = activo) => {
    setLoading(true)
    const params = new URLSearchParams({ page: p, limit: 20 })
    if (q) params.set('buscar', q)
    if (a !== '') params.set('activo', a)
    api.get(`/admin/usuarios?${params}`)
      .then((r) => { setUsuarios(r.data.data); setPagination(r.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page])

  const columns = [
    {
      key: 'nombre',
      label: 'Usuario',
      render: (r) => (
        <div className="flex items-center gap-3">
          <UserAvatar nombre={r.nombre} apellido={r.apellido} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 leading-tight truncate">
              {r.nombre} {r.apellido}
            </p>
            <p className="text-xs text-slate-400 truncate mt-0.5">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'rol',
      label: 'Rol',
      render: (r) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 capitalize">
          {r.rol}
        </span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (r) => (
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
          r.activo ? 'text-emerald-700' : 'text-red-600'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${r.activo ? 'bg-emerald-500' : 'bg-red-400'}`} />
          {r.activo ? 'Activo' : 'Suspendido'}
        </span>
      ),
    },
    {
      key: 'total_articulos',
      label: 'Artículos',
      render: (r) => (
        <span className="text-sm text-slate-600 font-medium">{r.total_articulos ?? 0}</span>
      ),
    },
    {
      key: 'fecha_registro',
      label: 'Registro',
      render: (r) => (
        <span className="text-sm text-slate-500">{formatShort(r.fecha_registro)}</span>
      ),
    },
  ]

  const filterToolbar = (
    <div className="flex items-center gap-2 shrink-0">
      <Filter size={13} className="text-slate-400" />
      <select
        value={activo}
        onChange={(e) => { setActivo(e.target.value); setPage(1); load(search, 1, e.target.value) }}
        className="input py-1.5 text-sm w-auto"
      >
        <option value="">Todos</option>
        <option value="true">Activos</option>
        <option value="false">Suspendidos</option>
      </select>
    </div>
  )

  return (
    <DataTable
      columns={columns}
      data={usuarios}
      loading={loading}
      searchPlaceholder="Buscar por nombre o email..."
      onSearch={(q) => { setSearch(q); setPage(1); load(q, 1) }}
      pagination={pagination}
      onPageChange={(p) => { setPage(p); load(search, p) }}
      toolbar={filterToolbar}
      actions={(row) => (
        <button
          onClick={() => navigate(`/admin/usuarios/${row.usuario_id ?? row.id}`)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark transition-colors"
        >
          Ver <ChevronRight size={13} />
        </button>
      )}
    />
  )
}

/* ─── Tab: Historial de usuarios ────────────────────────── */
function TabHistorial() {
  const [historial, setHistorial] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)

  const load = (p = page) => {
    setLoading(true)
    api.get(`/admin/historial/usuarios?page=${p}&limit=20`)
      .then((r) => { setHistorial(r.data.data); setPagination(r.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page])

  const columns = [
    {
      key: 'usuario',
      label: 'Usuario',
      render: (r) => (
        <div className="flex items-center gap-3">
          <UserAvatar nombre={r.nombre} apellido={r.apellido} />
          <div className="min-w-0">
            <Link
              to={`/admin/usuarios/${r.usuario_id}`}
              className="text-sm font-semibold text-slate-800 hover:text-brand transition-colors truncate block"
            >
              {r.nombre} {r.apellido}
            </Link>
            <p className="text-xs text-slate-400 truncate mt-0.5">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'accion',
      label: 'Acción',
      render: (r) => {
        const isPositive = r.accion === 'reactivado' || r.accion === 'activado'
        return (
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
            isPositive ? 'text-emerald-700' : 'text-red-600'
          }`}>
            {isPositive
              ? <UserCheck size={13} />
              : <UserX size={13} />}
            {isPositive ? 'Reactivado' : 'Suspendido'}
          </span>
        )
      },
    },
    {
      key: 'admin',
      label: 'Por admin',
      render: (r) => (
        <span className="text-sm text-slate-600">{r.admin_nombre ?? r.admin ?? '—'}</span>
      ),
    },
    {
      key: 'motivo',
      label: 'Motivo',
      render: (r) => r.motivo
        ? <span className="text-xs text-slate-500 italic">"{r.motivo}"</span>
        : <span className="text-slate-300">—</span>,
    },
    {
      key: 'fecha',
      label: 'Fecha',
      render: (r) => (
        <span className="text-sm text-slate-500">{formatShort(r.fecha_accion ?? r.fecha)}</span>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      data={historial}
      loading={loading}
      pagination={pagination}
      onPageChange={(p) => { setPage(p); load(p) }}
    />
  )
}

/* ─── Page ──────────────────────────────────────────────── */
export default function UsuariosPage() {
  const [searchParams] = useSearchParams()
  const initialActivo = searchParams.get('activo') ?? ''
  const [tab, setTab] = useState('usuarios')
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/estadisticas')
      .then((r) => setStats(r.data.data))
      .catch(() => {})
  }, [])

  const tabs = [
    { id: 'usuarios', label: 'Usuarios', icon: Users },
    { id: 'historial', label: 'Historial de acciones', icon: History },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Usuarios</h2>
          <p className="text-sm text-slate-400 mt-0.5">Gestiona los vendedores registrados en la plataforma</p>
        </div>

        {/* Quick stats */}
        {stats && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-slate-500">Activos</span>
              <span className="text-sm font-extrabold text-slate-800">{stats.usuarios_activos}</span>
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <span className="text-xs font-semibold text-slate-500">Suspendidos</span>
              <span className="text-sm font-extrabold text-slate-800">{stats.usuarios_suspendidos}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Tab bar ── */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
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
          </button>
        ))}
      </div>

      {/* ── Tab content ── */}
      {tab === 'usuarios'
        ? <TabUsuarios initialActivo={initialActivo} />
        : <TabHistorial />}
    </div>
  )
}
