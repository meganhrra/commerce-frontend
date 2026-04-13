import { useState, useEffect } from 'react'
import {
  Bell, CheckCheck, CheckCircle, XCircle,
  UserX, UserCheck, ShieldAlert, Info,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SkeletonList } from '../../components/ui/LoadingSpinner'
import Pagination from '../../components/ui/Pagination'
import { timeAgo } from '../../utils/formatDate'
import useNotifications from '../../hooks/useNotifications'

/* ─── Type metadata ──────────────────────────────────────── */
function notifStyle(tipo) {
  switch (tipo) {
    case 'articulo_aprobado':
      return { icon: CheckCircle, bg: 'bg-emerald-50',  color: 'text-emerald-600', label: 'Artículo aprobado'  }
    case 'articulo_rechazado':
      return { icon: XCircle,     bg: 'bg-red-50',      color: 'text-red-500',     label: 'Artículo rechazado' }
    case 'articulo_moderado':
      return { icon: ShieldAlert, bg: 'bg-red-50',      color: 'text-red-500',     label: 'Artículo retirado'  }
    case 'cuenta_suspendida':
      return { icon: UserX,       bg: 'bg-red-50',      color: 'text-red-500',     label: 'Cuenta suspendida'  }
    case 'cuenta_reactivada':
      return { icon: UserCheck,   bg: 'bg-emerald-50',  color: 'text-emerald-600', label: 'Cuenta reactivada'  }
    default:
      return { icon: Info,        bg: 'bg-brand/10',    color: 'text-brand',       label: 'Aviso'              }
  }
}

/* ─── Single notification card ──────────────────────────── */
function NotifCard({ n, onRead, index }) {
  const { icon: Icon, bg, color } = notifStyle(n.tipo)
  const unread = !n.leida

  return (
    <div
      onClick={() => unread && onRead(n.id)}
      style={{ animationDelay: `${index * 40}ms` }}
      className={`animate-fade-up rounded-2xl border transition-all duration-200 overflow-hidden ${
        unread
          ? 'bg-white border-brand/25 shadow-sm hover:shadow-md cursor-pointer'
          : 'bg-white border-slate-200 hover:shadow-sm opacity-75'
      }`}
    >
      <div className="flex">
        {/* Left accent bar for unread */}
        {unread && <div className="w-1 shrink-0 bg-brand rounded-l-2xl" />}

        <div className="flex items-start gap-4 px-5 py-4 flex-1 min-w-0">
          {/* Icon */}
          <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center shrink-0 mt-0.5`}>
            <Icon size={18} className={color} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                {n.titulo && (
                  <p className={`text-sm leading-snug ${unread ? 'font-bold text-slate-800' : 'font-semibold text-slate-500'}`}>
                    {n.titulo}
                  </p>
                )}
                <p className={`text-sm leading-relaxed mt-0.5 ${unread ? 'text-slate-600' : 'text-slate-400 text-xs'}`}>
                  {n.mensaje}
                </p>
              </div>
              {/* Unread dot */}
              {unread && (
                <div className="w-2.5 h-2.5 bg-brand rounded-full mt-1 shrink-0" />
              )}
            </div>

            {/* Timestamp */}
            <p className={`text-xs mt-2 ${unread ? 'text-slate-400' : 'text-slate-300'}`}>
              {timeAgo(n.fecha ?? n.created_at)}
              {unread && <span className="ml-2 text-brand/70 font-medium">· Clic para marcar como leída</span>}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────── */
export default function NotificacionesPage() {
  const { reset, decrement, count: totalUnread } = useNotifications()
  const [notificaciones, setNotificaciones] = useState([])
  const [loading, setLoading]   = useState(true)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)

  useEffect(() => {
    setLoading(true)
    api.get(`/notificaciones?page=${page}`)
      .then((r) => { setNotificaciones(r.data.data); setPagination(r.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [page])

  const markAllRead = async () => {
    try {
      await api.put('/notificaciones/leer-todas')
      setNotificaciones((n) => n.map((item) => ({ ...item, leida: true })))
      reset()
      toast.success('Todas marcadas como leídas')
    } catch { toast.error('Error al marcar notificaciones') }
  }

  const markOne = async (id) => {
    const target = notificaciones.find((n) => n.id === id)
    if (!target || target.leida) return
    try {
      await api.put(`/notificaciones/${id}/leer`)
      setNotificaciones((n) => n.map((item) => item.id === id ? { ...item, leida: true } : item))
      decrement()
    } catch {}
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-up">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Notificaciones</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {totalUnread > 0
              ? `${totalUnread} sin leer · ${pagination?.total ?? ''} en total`
              : `${pagination?.total ? `${pagination.total} notificaciones · ` : ''}Estás al día`}
          </p>
        </div>

        {totalUnread > 0 && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-brand hover:border-brand/30 transition-all shadow-sm"
          >
            <CheckCheck size={14} /> Marcar todas como leídas
          </button>
        )}
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonList count={5} />
        </div>
      ) : notificaciones.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center shadow-sm">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Bell size={24} className="text-slate-300" />
          </div>
          <p className="font-bold text-slate-700 text-lg mb-1">Sin notificaciones</p>
          <p className="text-sm text-slate-400">Te avisaremos cuando haya novedades.</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {notificaciones.map((n, i) => (
              <NotifCard key={n.id} n={n} onRead={markOne} index={i} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6">
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
