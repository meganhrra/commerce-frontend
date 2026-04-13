import { useNavigate } from 'react-router-dom'
import { MapPin, Tag, ArrowRight, Pencil } from 'lucide-react'
import { imageUrl } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'

export default function ProductCard({ articulo, showEdit = false }) {
  const navigate = useNavigate()
  const href = `/catalogo/${articulo.articulo_id}`

  return (
    <div className="card overflow-hidden group hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200">
      {/* Image */}
      <div
        onClick={() => navigate(href)}
        className="aspect-[4/3] overflow-hidden bg-slate-50 relative flex items-center justify-center cursor-pointer"
      >
        <img
          src={imageUrl(articulo.imagen_principal)}
          alt={articulo.titulo}
          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          onError={(e) => { e.target.src = '/placeholder.jpg' }}
        />
        {!!articulo.es_oferta && (
          <span className="absolute top-2.5 left-2.5 bg-warning text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Tag size={9} /> OFERTA
          </span>
        )}
        {articulo.categoria && (
          <span className="absolute bottom-2.5 left-2.5 bg-black/40 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded-full">
            {articulo.categoria}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4" onClick={() => !showEdit && navigate(href)} style={{ cursor: showEdit ? 'default' : 'pointer' }}>
        <h3 className="font-semibold text-slate-800 text-sm leading-snug line-clamp-2 mb-1 group-hover:text-brand-dark transition-colors">
          {articulo.titulo}
        </h3>
        {!showEdit && (
          <p className="text-xs text-slate-500 mb-3 truncate">{articulo.vendedor}</p>
        )}

        <div className={`flex items-end justify-between gap-2 ${showEdit ? 'mt-1' : ''}`}>
          <div>
            {!!articulo.es_oferta && articulo.precio_anterior ? (
              <div>
                <p className="text-xs text-slate-400 line-through">{formatPrice(articulo.precio_anterior)}</p>
                <p className="text-base font-bold text-brand-dark">{formatPrice(articulo.precio)}</p>
              </div>
            ) : (
              <p className="text-base font-bold text-brand-dark">{formatPrice(articulo.precio)}</p>
            )}
          </div>

          {showEdit ? (
            <button
              onClick={() => navigate(`/mis-articulos?editar=${articulo.articulo_id}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand hover:bg-brand-dark rounded-xl transition-colors shrink-0"
            >
              <Pencil size={11} /> Editar
            </button>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-brand/10 flex items-center justify-center shrink-0 group-hover:bg-brand group-hover:text-white transition-all duration-200">
              <ArrowRight size={14} className="text-brand group-hover:text-white transition-colors" />
            </div>
          )}
        </div>

        {articulo.ubicacion && (
          <p className="flex items-center gap-1 text-xs text-slate-400 mt-2.5 pt-2.5 border-t border-slate-200">
            <MapPin size={10} className="shrink-0" /> {articulo.ubicacion}
          </p>
        )}
      </div>
    </div>
  )
}
