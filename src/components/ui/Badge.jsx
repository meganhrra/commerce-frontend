import { ESTADO_BADGES } from '../../utils/constants'

const VARIANTS = {
  en_revision: 'bg-amber-50 text-amber-700 border-amber-200',
  activo: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pausado: 'bg-slate-100 text-slate-600 border-slate-200',
  vendido: 'bg-blue-50 text-blue-700 border-blue-200',
  moderado: 'bg-red-50 text-red-700 border-red-200',
  eliminado: 'bg-slate-100 text-slate-400 border-slate-200',
}

export default function Badge({ estado }) {
  const config = ESTADO_BADGES[estado] || { label: estado }
  const variant = VARIANTS[estado] || 'bg-slate-100 text-slate-600 border-slate-200'

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border ${variant}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
        estado === 'activo' ? 'bg-emerald-500' :
        estado === 'en_revision' ? 'bg-amber-500' :
        estado === 'moderado' ? 'bg-red-500' :
        estado === 'vendido' ? 'bg-blue-500' : 'bg-slate-400'
      }`} />
      {config.label || estado}
    </span>
  )
}
