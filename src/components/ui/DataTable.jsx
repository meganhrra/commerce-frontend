import { useState, useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import Pagination from './Pagination'

export default function DataTable({
  columns,
  data,
  loading,
  searchPlaceholder,
  onSearch,
  pagination,
  onPageChange,
  actions,
  toolbar,
}) {
  const [searchValue, setSearchValue] = useState('')
  const debounceRef = useRef(null)

  const triggerSearch = (val) => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      onSearch?.(val)
    }, 350)
  }

  const handleChange = (e) => {
    const val = e.target.value
    setSearchValue(val)
    triggerSearch(val)
  }

  const handleClear = () => {
    setSearchValue('')
    clearTimeout(debounceRef.current)
    onSearch?.('')
  }

  useEffect(() => () => clearTimeout(debounceRef.current), [])

  return (
    <div className="card overflow-hidden">
      {(onSearch || toolbar) && (
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          {onSearch && (
            <div className="relative flex-1 min-w-48 max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchValue}
                onChange={handleChange}
                placeholder={searchPlaceholder || 'Buscar...'}
                className="input pl-9 pr-8 py-2 w-full"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}
          {toolbar}
        </div>
      )}

      {loading ? (
        <div className="py-8"><LoadingSpinner /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
                {actions && (
                  <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="px-5 py-12 text-center text-slate-400 text-sm"
                  >
                    No hay datos disponibles
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <tr key={row.id ?? row.usuario_id ?? i} className="hover:bg-slate-50 transition-colors">
                    {columns.map((col) => (
                      <td key={col.key} className="px-5 py-3.5 whitespace-nowrap text-slate-700">
                        {col.render ? col.render(row) : (row[col.key] ?? '—')}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-5 py-3.5 whitespace-nowrap">{actions(row)}</td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {pagination && (
        <div className="px-5 pb-5">
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  )
}
