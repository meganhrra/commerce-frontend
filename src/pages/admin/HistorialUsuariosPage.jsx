import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import DataTable from '../../components/ui/DataTable'
import { formatShort } from '../../utils/formatDate'

export default function HistorialUsuariosPage() {
  const [historial, setHistorial] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)

  const load = (p = page) => {
    setLoading(true)
    api
      .get(`/admin/historial/usuarios?page=${p}&limit=20`)
      .then((r) => {
        setHistorial(r.data.data)
        setPagination(r.data.pagination)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page])

  const columns = [
    {
      key: 'usuario',
      label: 'Usuario',
      render: (r) => (
        <Link to={`/admin/usuarios/${r.usuario_id}`} className="text-brand hover:underline text-sm font-medium">
          {r.nombre} {r.apellido}
        </Link>
      ),
    },
    { key: 'email', label: 'Email' },
    {
      key: 'accion',
      label: 'Acción',
      render: (r) => (
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
          r.accion === 'activado'
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {r.accion === 'activado' ? 'Reactivado' : 'Suspendido'}
        </span>
      ),
    },
    { key: 'admin', label: 'Admin' },
    { key: 'motivo', label: 'Motivo', render: (r) => r.motivo || '—' },
    { key: 'fecha', label: 'Fecha', render: (r) => formatShort(r.fecha) },
  ]

  return (
    <DataTable
      columns={columns}
      data={historial}
      loading={loading}
      pagination={pagination}
      onPageChange={(p) => { setPage(p); load(p) }}
    />
  )
}
