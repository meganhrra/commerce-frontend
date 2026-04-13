import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, Tag, MapPin, Eye, Calendar, User,
  CheckCircle, XCircle, Package,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import ImageGallery from '../../components/ui/ImageGallery'
import Modal from '../../components/ui/Modal'
import ConfirmModal from '../../components/ui/ConfirmModal'
import { formatShort } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'

/* ─── Meta row ───────────────────────────────────────────── */
function MetaRow({ icon: Icon, label, value, className = '' }) {
  if (!value && value !== 0) return null
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={13} className="text-slate-500" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 font-medium leading-none mb-0.5">{label}</p>
        <p className={`text-sm font-semibold text-slate-700 ${className}`}>{value}</p>
      </div>
    </div>
  )
}

export default function ArticuloDetalleAdminPage() {
  const { id } = useParams()
  const [articulo, setArticulo] = useState(null)
  const [imagenes, setImagenes] = useState([])
  const [loading, setLoading]   = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  /* modals */
  const [aprobarOpen, setAprobarOpen]   = useState(false)
  const [moderarOpen, setModerarOpen]   = useState(false)
  const [motivo, setMotivo]             = useState('')

  useEffect(() => {
    api.get(`/admin/articulos/${id}`)
      .then((res) => {
        setArticulo(res.data.data.articulo)
        setImagenes(res.data.data.imagenes || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  const handleAprobar = async () => {
    setActionLoading(true)
    try {
      await api.patch(`/admin/articulos/${id}/aprobar`)
      setArticulo((a) => ({ ...a, estado: 'activo' }))
      setAprobarOpen(false)
      toast.success('Artículo aprobado y publicado')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al aprobar')
    } finally { setActionLoading(false) }
  }

  const handleModerar = async () => {
    if (!motivo.trim()) { toast.error('Ingresa el motivo de moderación'); return }
    setActionLoading(true)
    try {
      await api.patch(`/admin/articulos/${id}/moderar`, { motivo })
      setArticulo((a) => ({ ...a, estado: 'moderado' }))
      setModerarOpen(false)
      toast.success('Artículo moderado')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al moderar')
    } finally { setActionLoading(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <LoadingSpinner />
    </div>
  )

  if (!articulo) return (
    <div className="flex flex-col items-center justify-center py-24 gap-3">
      <Package size={40} className="text-slate-300" />
      <p className="text-slate-500 font-semibold">Artículo no encontrado</p>
      <Link to="/admin/articulos" className="text-brand text-sm hover:underline">
        Volver a artículos
      </Link>
    </div>
  )

  const canAprobar = articulo.estado === 'en_revision'
  const canModerar = articulo.estado === 'en_revision' || articulo.estado === 'activo'

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-up">

      {/* ── Back ── */}
      <Link
        to="/admin/articulos"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand transition-colors"
      >
        <ArrowLeft size={15} /> Volver a artículos
      </Link>

      {/* ── Main grid ── */}
      <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start align-start">

        {/* Gallery */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <ImageGallery imagenes={imagenes} />
        </div>

        {/* Info panel */}
        <div className="space-y-4">

          {/* Title + badge */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl font-extrabold text-slate-800 leading-tight">{articulo.titulo}</h1>
              <Badge estado={articulo.estado} />
            </div>

            <p className="text-2xl font-extrabold text-brand leading-none">
              {formatPrice(articulo.precio)}
            </p>

            {articulo.precio_anterior && (
              <p className="text-sm text-slate-400 line-through -mt-2">
                {formatPrice(articulo.precio_anterior)}
              </p>
            )}

            {articulo.descripcion && (
              <>
                <div className="h-px bg-slate-100" />
                <p className="text-sm text-slate-600 leading-relaxed">{articulo.descripcion}</p>
              </>
            )}
          </div>

          {/* Metadata */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5">
            <MetaRow icon={Tag}      label="Categoría"  value={articulo.categoria} />
            <MetaRow icon={User}     label="Vendedor"   value={articulo.vendedor} />
            <MetaRow icon={MapPin}   label="Ubicación"  value={articulo.ubicacion} />
            <MetaRow icon={Calendar} label="Publicado"  value={formatShort(articulo.fecha_publicacion || articulo.created_at)} />
            <MetaRow icon={Eye}      label="Vistas"     value={articulo.vistas ?? 0} />
          </div>

          {/* Actions */}
          {(canAprobar || canModerar) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Acciones de moderación</p>
              <div className="flex flex-col gap-2">
                {canAprobar && (
                  <button
                    onClick={() => setAprobarOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors"
                  >
                    <CheckCircle size={15} /> Aprobar artículo
                  </button>
                )}
                {canModerar && (
                  <button
                    onClick={() => { setMotivo(''); setModerarOpen(true) }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors"
                  >
                    <XCircle size={15} /> Moderar artículo
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Aprobar modal ── */}
      <ConfirmModal
        isOpen={aprobarOpen}
        onClose={() => setAprobarOpen(false)}
        onConfirm={handleAprobar}
        loading={actionLoading}
        title="Aprobar artículo"
        message={`"${articulo.titulo}" será visible en el catálogo público.`}
        confirmText="Aprobar"
        confirmColor="btn-success"
      />

      {/* ── Moderar modal ── */}
      <Modal isOpen={moderarOpen} onClose={() => setModerarOpen(false)} title="Moderar artículo" size="md">
        <div className="space-y-4">
          <p className="text-sm text-slate-500 leading-relaxed">
            El artículo será retirado del catálogo y el vendedor recibirá una notificación con el motivo.
          </p>
          <div>
            <label className="label">Motivo de moderación *</label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              rows={4}
              className="input resize-none"
              placeholder="Describe por qué se modera este artículo..."
              autoFocus
            />
          </div>
          <div className="flex gap-3 justify-end pt-1">
            <button
              type="button"
              onClick={() => setModerarOpen(false)}
              disabled={actionLoading}
              className="btn-outline whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleModerar}
              disabled={actionLoading}
              className="btn-danger whitespace-nowrap min-w-[110px]"
            >
              {actionLoading
                ? <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Moderando...
                  </span>
                : 'Confirmar moderación'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
