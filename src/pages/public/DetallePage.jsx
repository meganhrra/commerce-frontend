import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { MapPin, Eye, Tag, ArrowLeft, Pencil, Share2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import ImageGallery from '../../components/ui/ImageGallery'
import ContactCard from '../../components/ui/ContactCard'
import { SkeletonList } from '../../components/ui/LoadingSpinner'
import { formatPrice } from '../../utils/formatPrice'
import { timeAgo } from '../../utils/formatDate'
import useAuth from '../../hooks/useAuth'

export default function DetallePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [articulo, setArticulo] = useState(null)
  const [imagenes, setImagenes] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const vistaRegistrada = useRef(false)

  useEffect(() => {
    vistaRegistrada.current = false
    setLoading(true)
    api.get(`/catalogo/${id}`)
      .then((r) => { setArticulo(r.data.data.articulo); setImagenes(r.data.data.imagenes) })
      .catch((err) => { if (err.response?.status === 404) setNotFound(true) })
      .finally(() => setLoading(false))
  }, [id])

  // Register view exactly once per article visit
  useEffect(() => {
    if (!articulo || vistaRegistrada.current) return
    vistaRegistrada.current = true
    api.post(`/catalogo/${id}/vista`).catch(() => {})
  }, [articulo, id])

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href)
      .then(() => toast.success('Enlace copiado'))
      .catch(() => {})
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="skeleton h-5 w-24 rounded-lg mb-6" />
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="skeleton aspect-[4/3] rounded-2xl" />
          <div className="space-y-4">
            <div className="skeleton h-7 w-3/4 rounded-xl" />
            <div className="skeleton h-5 w-1/2 rounded-lg" />
            <div className="skeleton h-10 w-1/3 rounded-xl" />
            <div className="skeleton h-32 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">🔍</span>
        </div>
        <p className="text-xl font-semibold text-slate-700 mb-2">Artículo no disponible</p>
        <p className="text-slate-400 mb-6">Este artículo no existe o fue retirado del catálogo.</p>
        <Link to="/catalogo" className="btn-primary">Ver catálogo</Link>
      </div>
    )
  }

  if (!articulo) return null

  const esDueno = user && (
    String(articulo.vendedor_id) === String(user.id) ||
    String(articulo.usuario_id) === String(user.id)
  )

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-up">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="btn-ghost gap-1.5 text-slate-500"
        >
          <ArrowLeft size={15} /> Volver
        </button>
        <button onClick={handleShare} className="btn-ghost text-slate-500">
          <Share2 size={15} /> Compartir
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <ImageGallery imagenes={imagenes} />

        <div className="space-y-5">
          {/* Category */}
          <Link
            to={`/catalogo?categoria_id=${articulo.categoria_id}`}
            className="inline-flex items-center text-xs font-semibold text-brand bg-brand/10 hover:bg-brand/15 px-3 py-1.5 rounded-full transition-colors"
          >
            {articulo.categoria}
          </Link>

          {/* Title & price */}
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">{articulo.titulo}</h1>

            <div className="mt-3">
              {articulo.es_oferta && articulo.precio_anterior ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-400 line-through">{formatPrice(articulo.precio_anterior)}</span>
                  <span className="inline-flex items-center gap-1 bg-warning/10 text-warning text-xs font-bold px-2 py-0.5 rounded-full">
                    <Tag size={10} /> OFERTA
                  </span>
                </div>
              ) : null}
              <p className="text-3xl font-bold text-brand-dark mt-1">{formatPrice(articulo.precio)}</p>
            </div>
          </div>

          {/* Description */}
          {articulo.descripcion && (
            <div className="card p-4">
              <p className="text-sm text-slate-600 leading-relaxed">{articulo.descripcion}</p>
            </div>
          )}

          {/* Meta */}
          <div className="flex flex-wrap gap-3">
            {articulo.ubicacion && (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                <MapPin size={11} /> {articulo.ubicacion}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
              <Eye size={11} /> {articulo.vistas} vistas
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
              Publicado {timeAgo(articulo.fecha_publicacion)}
            </span>
          </div>

          {/* Owner actions or Contact */}
          {esDueno ? (
            <div className="bg-brand/5 border border-brand/20 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 bg-brand rounded-full shrink-0" />
                <p className="text-sm font-semibold text-slate-700">Este es tu artículo</p>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Puedes editar el título, precio, imágenes y demás detalles desde tu panel de vendedor.
              </p>
              <div className="flex gap-2">
                <Link
                  to={`/mis-articulos?editar=${id}`}
                  className="btn-primary gap-2 flex-1 justify-center"
                >
                  <Pencil size={13} /> Editar artículo
                </Link>
                <Link
                  to="/mis-articulos"
                  className="btn-outline gap-2 px-4"
                >
                  Mis artículos
                </Link>
              </div>
            </div>
          ) : (
            <ContactCard
              vendedor={articulo.vendedor}
              telefono={articulo.contacto_telefono}
              email={articulo.contacto_email}
              direccion={articulo.mostrar_direccion ? articulo.direccion : null}
            />
          )}
        </div>
      </div>
    </div>
  )
}
