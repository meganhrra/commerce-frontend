export const API_URL = import.meta.env.VITE_API_URL
export const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL

export const imageUrl = (path) =>
  path ? `${UPLOADS_URL}/${path}` : '/placeholder.jpg'

export const ESTADO_BADGES = {
  en_revision: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En revisión' },
  activo: { bg: 'bg-green-100', text: 'text-green-800', label: 'Activo' },
  pausado: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Pausado' },
  vendido: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Vendido' },
  moderado: { bg: 'bg-red-100', text: 'text-red-800', label: 'Moderado' },
  eliminado: { bg: 'bg-gray-200', text: 'text-gray-600', label: 'Eliminado' },
}

export const ESTADO_ACCIONES_VENDEDOR = {
  activo: ['pausado', 'vendido', 'eliminado'],
  pausado: ['activo', 'eliminado'],
  vendido: ['activo', 'eliminado'],
  moderado: ['en_revision', 'eliminado'],
  en_revision: ['eliminado'],
}

export const ESTADO_LABELS_ACCION = {
  pausado: 'Pausar',
  activo: 'Reactivar',
  vendido: 'Marcar como vendido',
  en_revision: 'Reenviar a revisión',
  eliminado: 'Eliminar',
}

export const TIPO_NOTIFICACION_ICON = {
  articulo_aprobado: 'check',
  articulo_rechazado: 'x',
  articulo_moderado: 'alert',
  cuenta_suspendida: 'user-x',
  cuenta_reactivada: 'user-check',
}
