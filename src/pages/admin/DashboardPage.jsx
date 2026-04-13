import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, Package, Clock, CheckCircle, ShieldAlert,
  Tag, ArrowRight, TrendingUp, Eye,
  CheckCircle2, XCircle, UserCheck,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SkeletonList } from '../../components/ui/LoadingSpinner'
import { formatShort } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { imageUrl } from '../../utils/constants'
import useAuth from '../../hooks/useAuth'

/* ── Stat card ───────────────────────────────────── */
function StatCard({ label, value, sub, icon: Icon, color = 'slate', to }) {
  const cfg = {
    slate: { bg: 'bg-slate-100',   icon: 'text-slate-500',   val: 'text-slate-800', border: 'border-slate-200' },
    green: { bg: 'bg-emerald-50',  icon: 'text-emerald-600', val: 'text-emerald-700', border: 'border-emerald-100' },
    red:   { bg: 'bg-red-50',      icon: 'text-red-500',     val: 'text-red-600', border: 'border-red-100' },
    amber: { bg: 'bg-amber-50',    icon: 'text-amber-600',   val: 'text-amber-700', border: 'border-amber-100' },
    brand: { bg: 'bg-brand/8',     icon: 'text-brand',       val: 'text-brand', border: 'border-brand/15' },
  }[color]

  const content = (
    <div className={`bg-white border ${cfg.border} rounded-2xl p-5 flex items-center gap-4 hover:shadow-md transition-all duration-200 group h-full`}>
      <div className={`w-11 h-11 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
        <Icon size={19} className={cfg.icon} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">{label}</p>
        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-extrabold leading-none ${cfg.val}`}>{value ?? '—'}</span>
          {sub && <span className="text-xs text-slate-400">{sub}</span>}
        </div>
      </div>
      {to && <ArrowRight size={14} className="text-slate-300 group-hover:text-brand transition-colors shrink-0" />}
    </div>
  )
  return to ? <Link to={to} className="block">{content}</Link> : content
}

/* ── Section header ──────────────────────────────── */
function SectionHeader({ title, icon: Icon, action }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={15} className="text-slate-400" />}
        <h3 className="text-sm font-bold text-slate-700">{title}</h3>
      </div>
      {action && (
        <Link to={action.to} className="text-xs font-semibold text-brand hover:text-brand-dark flex items-center gap-1 transition-colors">
          {action.label} <ArrowRight size={11} />
        </Link>
      )}
    </div>
  )
}

/* ── Pending article row ─────────────────────────── */
function PendingRow({ art, onAprobar, procesando }) {
  return (
    <div className="flex items-center gap-3 py-3.5 border-b border-slate-200 last:border-0 group">
      <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
        <img
          src={imageUrl(art.imagen_principal)}
          alt={art.titulo}
          className="w-full h-full object-contain"
          onError={(e) => { e.target.src = '/placeholder.jpg' }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate leading-tight">{art.titulo}</p>
        <p className="text-xs text-slate-400 mt-0.5 truncate">
          {art.vendedor}
          {art.categoria && <span className="text-slate-300"> · {art.categoria}</span>}
        </p>
        <p className="text-xs font-bold text-brand mt-0.5">{formatPrice(art.precio)}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Link
          to={`/admin/articulos/${art.id}`}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title="Ver detalle"
        >
          <Eye size={14} />
        </Link>
        <button
          type="button"
          onClick={() => onAprobar(art.id)}
          disabled={procesando === art.id}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition-colors disabled:opacity-40"
          title="Aprobar"
        >
          {procesando === art.id
            ? <span className="w-3.5 h-3.5 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin block" />
            : <CheckCircle2 size={15} />}
        </button>
        <Link
          to={`/admin/articulos/${art.id}`}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
          title="Moderar"
        >
          <XCircle size={15} />
        </Link>
      </div>
    </div>
  )
}

/* ── Main page ───────────────────────────────────── */
export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats]         = useState(null)
  const [pending, setPending]     = useState([])
  const [historial, setHistorial] = useState([])
  const [loadingPending, setLoadingPending] = useState(true)
  const [loadingHist, setLoadingHist]       = useState(true)
  const [procesando, setProcesando] = useState(null)

  useEffect(() => {
    api.get('/admin/estadisticas').then((r) => setStats(r.data.data)).catch(() => {})
    api.get('/admin/articulos/en-revision?limit=5')
      .then((r) => setPending(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingPending(false))
    api.get('/admin/historial?limit=6')
      .then((r) => setHistorial(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingHist(false))
  }, [])

  const aprobar = async (id) => {
    setProcesando(id)
    try {
      await api.patch(`/admin/articulos/${id}/aprobar`)
      setPending((p) => p.filter((a) => a.id !== id))
      setStats((s) => s ? {
        ...s,
        articulos_en_revision: Math.max(0, s.articulos_en_revision - 1),
        articulos_activos: s.articulos_activos + 1,
      } : s)
      toast.success('Artículo aprobado')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al aprobar')
    } finally { setProcesando(null) }
  }

  const today = new Date().toLocaleDateString('es-DO', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-up">

      {/* ── Greeting ── */}
      <div className="pt-1">
        <h2 className="text-2xl font-extrabold text-slate-800">
          Hola, {user?.nombre ?? 'Admin'} 👋
        </h2>
        <p className="text-sm text-slate-400 mt-1 capitalize">{today}</p>
      </div>

      {/* ── Overview stats ── */}
      <div>
        <SectionHeader title="Resumen general" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Vendedores"  value={stats?.total_usuarios}       sub={`${stats?.usuarios_activos ?? 0} activos`}  icon={UserCheck}   color="slate" to="/admin/usuarios?activo=true" />
          <StatCard label="Suspendidos" value={stats?.usuarios_suspendidos}                                                   icon={ShieldAlert}  color="red"   to="/admin/usuarios?activo=false" />
          <StatCard label="Artículos"   value={stats?.total_articulos}      sub={`${stats?.articulos_activos ?? 0} activos`} icon={Package}     color="slate" to="/admin/articulos" />
          <StatCard label="Categorías"  value={stats?.total_categorias}                                                       icon={Tag}         color="brand" to="/admin/categorias" />
        </div>
      </div>

      {/* ── Article status ── */}
      <div>
        <SectionHeader title="Estado de artículos" action={{ label: 'Ver todos', to: '/admin/articulos' }} />
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Publicados"  value={stats?.articulos_activos}     icon={CheckCircle} color="green" to="/admin/articulos?estado=activo" />
          <StatCard label="En revisión" value={stats?.articulos_en_revision} icon={Clock}       color="amber" to="/admin/articulos?tab=revision" />
          <StatCard label="Moderados"   value={stats?.articulos_moderados}   icon={ShieldAlert} color="red"   to="/admin/articulos?estado=moderado" />
        </div>
      </div>

      {/* ── Bottom: Activity + Pending ── */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">

        {/* Activity feed (3/5) */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <TrendingUp size={15} className="text-slate-400" />
              <span className="text-sm font-bold text-slate-700">Actividad reciente</span>
            </div>
            <Link to="/admin/historial" className="text-xs font-semibold text-brand hover:text-brand-dark flex items-center gap-1 transition-colors">
              Ver historial <ArrowRight size={11} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {loadingHist ? (
              <div className="p-6"><SkeletonList count={4} /></div>
            ) : historial.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-12">Sin actividad reciente</p>
            ) : historial.map((h) => (
              <div key={h.id} className="px-6 py-4 flex items-start gap-4 hover:bg-slate-50 transition-colors">
                <div className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  h.accion === 'aprobado' ? 'bg-emerald-100' : 'bg-red-100'
                }`}>
                  {h.accion === 'aprobado'
                    ? <CheckCircle size={13} className="text-emerald-600" />
                    : <XCircle size={13} className="text-red-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-800 leading-snug">
                    <span className="font-semibold">{h.titulo}</span>
                    <span className="text-slate-500">
                      {' '}— {h.accion === 'aprobado' ? 'aprobado' : 'moderado'} por {h.admin}
                    </span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {h.vendedor} · {formatShort(h.fecha)}
                  </p>
                  {h.motivo && h.accion !== 'aprobado' && (
                    <p className="text-xs text-slate-500 mt-1 italic bg-slate-50 rounded-lg px-3 py-1.5">
                      "{h.motivo}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending reviews (2/5) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Clock size={15} className="text-amber-500" />
              <span className="text-sm font-bold text-slate-700">En revisión</span>
              {stats?.articulos_en_revision > 0 && (
                <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {stats.articulos_en_revision}
                </span>
              )}
            </div>
            <Link to="/admin/articulos?tab=revision" className="text-xs font-semibold text-brand hover:text-brand-dark flex items-center gap-1 transition-colors">
              Ver todos <ArrowRight size={11} />
            </Link>
          </div>

          <div className="px-5">
            {loadingPending ? (
              <div className="py-6"><SkeletonList count={3} /></div>
            ) : pending.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2 size={32} className="text-emerald-400 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-700">¡Todo al día!</p>
                <p className="text-xs text-slate-400 mt-1">No hay artículos pendientes.</p>
              </div>
            ) : (
              <>
                {pending.map((art) => (
                  <PendingRow
                    key={art.id}
                    art={art}
                    onAprobar={aprobar}
                    procesando={procesando}
                  />
                ))}
                {stats?.articulos_en_revision > 5 && (
                  <Link
                    to="/admin/articulos?tab=revision"
                    className="flex items-center justify-center gap-1.5 text-xs text-brand font-semibold py-4 hover:text-brand-dark border-t border-slate-200 transition-colors"
                  >
                    Ver {stats.articulos_en_revision - 5} más <ArrowRight size={11} />
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
