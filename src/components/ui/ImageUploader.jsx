import { useState, useRef } from 'react'
import { Star, X, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { imageUrl } from '../../utils/constants'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024

export default function ImageUploader({
  articuloId,
  imagenesActuales = [],
  maxImagenes = 5,
  onImagenSubida,
  onImagenEliminada,
  onPrincipalCambiada,
}) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Solo se permiten imágenes JPG, PNG o WEBP')
      return
    }
    if (file.size > MAX_SIZE) {
      toast.error('La imagen no puede superar 2MB')
      return
    }
    if (imagenesActuales.length >= maxImagenes) {
      toast.error(`Máximo ${maxImagenes} imágenes permitidas`)
      return
    }

    const formData = new FormData()
    formData.append('imagen', file)
    setUploading(true)
    try {
      const res = await api.post(`/mis-articulos/${articuloId}/imagenes`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      onImagenSubida?.(res.data.data)
      toast.success('Imagen subida')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al subir imagen')
    } finally {
      setUploading(false)
    }
  }

  const handleSetPrincipal = async (imagenId) => {
    try {
      await api.put(`/imagenes/${imagenId}/principal`)
      onPrincipalCambiada?.(imagenId)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar imagen principal')
    }
  }

  const handleDelete = async (imagenId) => {
    try {
      await api.delete(`/imagenes/${imagenId}`)
      onImagenEliminada?.(imagenId)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al eliminar imagen')
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {imagenesActuales.map((img) => (
          <div key={img.id} className="relative group aspect-square rounded overflow-hidden border">
            <img
              src={imageUrl(img.imagen_url)}
              alt="Imagen"
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = '/placeholder.jpg' }}
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
              <button
                type="button"
                onClick={() => handleSetPrincipal(img.id)}
                className={`p-1 rounded text-white ${img.principal ? 'text-warning' : 'hover:text-warning'}`}
                title="Hacer principal"
              >
                <Star size={16} fill={img.principal ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(img.id)}
                disabled={imagenesActuales.length <= 1}
                className="p-1 rounded text-white hover:text-danger disabled:opacity-30"
                title="Eliminar"
              >
                <X size={16} />
              </button>
            </div>
            {img.principal && (
              <span className="absolute top-1 left-1 bg-warning text-white text-xs px-1 rounded">
                Principal
              </span>
            )}
          </div>
        ))}

        {imagenesActuales.length < maxImagenes && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="aspect-square border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 hover:border-brand hover:text-brand transition-colors disabled:opacity-50"
          >
            <Upload size={20} />
            <span className="text-xs mt-1">{uploading ? 'Subiendo...' : 'Subir'}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
      <p className="text-xs text-gray-400">
        {imagenesActuales.length}/{maxImagenes} imágenes. JPG, PNG o WEBP. Máx 2MB.
      </p>
    </div>
  )
}
