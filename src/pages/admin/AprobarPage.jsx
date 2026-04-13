import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, Eye, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SkeletonList } from '../../components/ui/LoadingSpinner'
import Modal from '../../components/ui/Modal'
import { formatShort } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { imageUrl } from '../../utils/constants'

export default function AprobarPage() {
  const [articulos, setArticulos] = useState([])
  const [loading, setLoading] = useState(true)
  const [moderarOpen, setModerarOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [procesando, setProcesando] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/admin/articulos/en-revision')
      .then((r) => setArticulos(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const aprobar = async (id) => {
    setProcesando(id)
    try {
      await api.patch(`/admin/articulos/${id}/aprobar`)
      setArticulos((prev) => prev.filter((a) => a.id !== id))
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
      setArticulos((prev) => prev.filter((a) => a.id !== selectedId))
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
          <div className="flex items-center gap-2 mb-4">
            <Package size={16} className="text-brand" />
            <span className="font-semibold text-slate-700">{articulos.length} pendiente{articulos.length !== 1 ? 's' : ''} de revisión</span>
          </div>

          {articulos.map((art) => (
            <div key={art.id} className="card p-5 flex gap-4 hover:shadow-card-hover transition-all duration-200">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                <img src={imageUrl(art.imagen_principal)} alt={art.titulo}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = '/placeholder.jpg' }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-bold text-slate-800 line-clamp-1">{art.titulo}</h3>
                    <p className="text-brand-dark font-bold text-sm mt-0.5">{formatPrice(art.precio)}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      <span className="font-medium">{art.vendedor}</span> · {formatShort(art.fecha_publicacion || art.created_at)}
                    </p>
                  </div>
                </div>
                {art.descripcion && (
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{art.descripcion}</p>
                )}
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <Link to={`/admin/articulos/${art.id}`}
                  className="btn-ghost gap-1.5 text-xs py-1.5 px-2.5 text-slate-500">
                  <Eye size={12} /> Ver detalle
                </Link>
                <button
                  onClick={() => aprobar(art.id)}
                  disabled={procesando === art.id}
                  className="btn-success gap-1.5 text-xs py-1.5 px-2.5"
                >
                  {procesando === art.id ? (
                    <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                  ) : <CheckCircle size={12} />}
                  Aprobar
                </button>
                <button onClick={() => openModerar(art.id)}
                  className="btn-danger gap-1.5 text-xs py-1.5 px-2.5">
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
            <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={4}
              className="input resize-none"
              placeholder="Describe por qué se modera este artículo..." />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModerarOpen(false)} className="btn-outline whitespace-nowrap">Cancelar</button>
            <button type="button" onClick={moderar} disabled={actionLoading} className="btn-danger whitespace-nowrap min-w-[110px]">
              {actionLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Moderando...
                </span>
              ) : 'Moderar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
