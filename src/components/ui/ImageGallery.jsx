import { useState } from 'react'
import { imageUrl } from '../../utils/constants'

export default function ImageGallery({ imagenes = [] }) {
  const [activeIdx, setActiveIdx] = useState(0)

  if (!imagenes.length) {
    return (
      <div className="aspect-square bg-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-400 gap-2">
        <div className="w-14 h-14 rounded-2xl bg-slate-200 flex items-center justify-center">
          <span className="text-3xl">📷</span>
        </div>
        <p className="text-sm">Sin imágenes</p>
      </div>
    )
  }

  const active = imagenes[activeIdx]

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div className="aspect-square overflow-hidden rounded-2xl bg-slate-50 shadow-sm flex items-center justify-center">
        <img
          src={imageUrl(active?.imagen_url)}
          alt="Imagen del artículo"
          className="w-full h-full object-contain transition-all duration-300"
          onError={(e) => { e.target.src = '/placeholder.jpg' }}
        />
      </div>

      {/* Thumbnails */}
      {imagenes.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {imagenes.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`shrink-0 w-18 h-14 rounded-xl overflow-hidden border-2 transition-all duration-150 ${
                i === activeIdx
                  ? 'border-brand shadow-sm scale-105'
                  : 'border-transparent hover:border-slate-300 opacity-60 hover:opacity-100'
              }`}
              style={{ width: '72px', height: '56px' }}
            >
              <img
                src={imageUrl(img.imagen_url)}
                alt={`Vista ${i + 1}`}
                className="w-full h-full object-contain"
                onError={(e) => { e.target.src = '/placeholder.jpg' }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
