import { useState } from 'react'
import { Search } from 'lucide-react'

export default function SearchBar({ placeholder = 'Buscar...', onSearch, initialValue = '' }) {
  const [value, setValue] = useState(initialValue)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="relative flex-1">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="input pl-10"
        />
      </div>
      <button type="submit" className="btn-primary px-5">Buscar</button>
    </form>
  )
}
