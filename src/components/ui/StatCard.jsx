const COLOR_MAP = {
  'text-brand':   { bg: 'bg-brand/8',    text: 'text-brand',      num: 'text-brand' },
  'text-success': { bg: 'bg-emerald-50', text: 'text-emerald-600', num: 'text-emerald-600' },
  'text-danger':  { bg: 'bg-red-50',     text: 'text-red-500',    num: 'text-red-500' },
  'text-warning': { bg: 'bg-amber-50',   text: 'text-amber-500',  num: 'text-amber-500' },
  'text-blue-600':{ bg: 'bg-blue-50',    text: 'text-blue-600',   num: 'text-blue-600' },
  'text-slate-500':{ bg: 'bg-slate-100', text: 'text-slate-500',  num: 'text-slate-700' },
}

export default function StatCard({ label, value, color = 'text-brand', icon: Icon, sublabel, onClick }) {
  const c = COLOR_MAP[color] ?? COLOR_MAP['text-brand']

  return (
    <div
      onClick={onClick}
      className={`bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-3 transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-center justify-between">
        {Icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.bg}`}>
            <Icon size={16} className={c.text} />
          </div>
        )}
      </div>
      <div>
        <p className={`text-3xl font-extrabold leading-none ${c.num}`}>{value ?? '—'}</p>
        <p className="text-xs font-medium text-slate-400 mt-1.5 leading-tight">{label}</p>
        {sublabel && <p className="text-xs text-slate-400 mt-0.5">{sublabel}</p>}
      </div>
    </div>
  )
}
