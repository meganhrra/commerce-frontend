import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, UserCheck, UserX } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import ConfirmModal from '../../components/ui/ConfirmModal'
import { formatShort, memberSince } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'

export default function UsuarioDetallePage() {
  const { id } = useParams()
  const [usuario, setUsuario] = useState(null)
  const [articulos, setArticulos] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmType, setConfirmType] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const [uRes, aRes] = await Promise.all([
          api.get(`/admin/usuarios/${id}`),
          api.get(`/admin/usuarios/${id}/articulos`),
        ])
        setUsuario(uRes.data.data)
        setArticulos(aRes.data.data || [])
      } catch {}
      finally { setLoading(false) }
    }
    load()
  }, [id])

  const openConfirm = (type) => { setConfirmType(type); setConfirmOpen(true) }

  const handleAction = async () => {
    setActionLoading(true)
    try {
      if (confirmType === 'suspend') {
        await api.patch(`/admin/usuarios/${id}/suspender`)
        setUsuario((u) => ({ ...u, activo: false }))
        toast.success('Usuario suspendido')
      } else if (confirmType === 'activate') {
        await api.patch(`/admin/usuarios/${id}/activar`)
        setUsuario((u) => ({ ...u, activo: true }))
        toast.success('Usuario reactivado')
      }
      setConfirmOpen(false)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al procesar')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!usuario) return <div className="text-center py-20 text-slate-400">Usuario no encontrado.</div>

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <Link to="/admin/usuarios" className="inline-flex items-center gap-1.5 text-brand text-sm font-medium hover:underline">
        <ArrowLeft size={15} /> Volver a usuarios
      </Link>

      {/* ── Perfil card ── */}
      <div className="card p-6">
        <div className="flex items-start justify-between gap-6 flex-wrap">

          {/* Avatar + datos principales */}
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center shrink-0">
              <span className="text-xl font-bold text-brand">
                {usuario.nombre?.[0]?.toUpperCase()}
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-800 leading-tight">
                {usuario.nombre} {usuario.apellido}
              </h2>
              <p className="text-sm text-slate-500">{usuario.email}</p>
              <p className="text-xs text-slate-400">{memberSince(usuario.fecha_registro)}</p>
              <div className="flex gap-2 pt-1 flex-wrap">
                <span className="capitalize text-xs bg-slate-100 text-slate-600 font-medium px-2.5 py-1 rounded-full">
                  {usuario.rol}
                </span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  usuario.activo
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {usuario.activo ? 'Activo' : 'Suspendido'}
                </span>
              </div>
            </div>
          </div>

          {/* Acción */}
          <div className="shrink-0">
            {usuario.activo ? (
              <button type="button" onClick={() => openConfirm('suspend')} className="btn-danger">
                <UserX size={15} /> Suspender
              </button>
            ) : (
              <button type="button" onClick={() => openConfirm('activate')} className="btn-success">
                <UserCheck size={15} /> Reactivar
              </button>
            )}
          </div>
        </div>

        {/* Datos secundarios */}
        {(usuario.nombre_publico || usuario.telefono || usuario.direccion) && (
          <div className="mt-5 pt-5 border-t border-slate-200 grid sm:grid-cols-2 gap-3">
            {usuario.nombre_publico && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Nombre público</p>
                <p className="text-sm text-slate-700">{usuario.nombre_publico}</p>
              </div>
            )}
            {usuario.telefono && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Teléfono</p>
                <p className="text-sm text-slate-700">{usuario.telefono}</p>
              </div>
            )}
            {usuario.direccion && (
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Dirección</p>
                <p className="text-sm text-slate-700">{usuario.direccion}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Artículos card ── */}
      {articulos.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-bold text-slate-800 text-sm">
              Artículos publicados
              <span className="ml-2 text-xs font-normal text-slate-400">({articulos.length})</span>
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {articulos.map((art) => (
              <div key={art.id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-surface transition-colors">
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/admin/articulos/${art.id}`}
                    className="font-medium text-sm text-brand hover:underline truncate block"
                  >
                    {art.titulo}
                  </Link>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatPrice(art.precio)} · {formatShort(art.fecha_publicacion)}
                  </p>
                </div>
                <Badge estado={art.estado} />
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleAction}
        loading={actionLoading}
        title={confirmType === 'suspend' ? 'Suspender usuario' : 'Reactivar usuario'}
        message={
          confirmType === 'suspend'
            ? `¿Deseas suspender a ${usuario.nombre} ${usuario.apellido}? No podrá iniciar sesión.`
            : `¿Deseas reactivar a ${usuario.nombre} ${usuario.apellido}?`
        }
        confirmText={confirmType === 'suspend' ? 'Suspender' : 'Reactivar'}
        confirmColor={confirmType === 'suspend' ? 'btn-danger' : 'btn-success'}
      />
    </div>
  )
}
