import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Package, Eye, Tag, CalendarDays, ChevronDown, Image as ImageIcon, Search, X, SlidersHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SkeletonList } from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ConfirmModal from '../../components/ui/ConfirmModal'
import ImageUploader from '../../components/ui/ImageUploader'
import Pagination from '../../components/ui/Pagination'
import { formatPrice } from '../../utils/formatPrice'
import { formatShort } from '../../utils/formatDate'
import { ESTADO_ACCIONES_VENDEDOR, ESTADO_LABELS_ACCION, imageUrl } from '../../utils/constants'

const EMPTY_FORM = {
  titulo: '', descripcion: '', precio: '', precio_anterior: '',
  es_oferta: false, categoria_id: '', ubicacion: '',
}

function ArticuloForm({ form, setForm, categorias, errors }) {
  const set = (f) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [f]: val }))
  }
  return (
    <div className="space-y-4">
      <div>
        <label className="label">Título *</label>
        <input type="text" value={form.titulo} onChange={set('titulo')} maxLength={200}
          className={`input ${errors?.titulo ? 'input-error' : ''}`} placeholder="Ej: iPhone 14 Pro 256GB..." />
        {errors?.titulo && <p className="text-danger text-xs mt-1.5">{errors.titulo}</p>}
      </div>
      <div>
        <label className="label">Descripción</label>
        <textarea value={form.descripcion} onChange={set('descripcion')} rows={3}
          className="input resize-none" placeholder="Describe el estado, características importantes..." />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Precio *</label>
          <input type="number" value={form.precio} onChange={set('precio')} min="0" step="0.01"
            className={`input ${errors?.precio ? 'input-error' : ''}`} placeholder="0.00" />
          {errors?.precio && <p className="text-danger text-xs mt-1.5">{errors.precio}</p>}
        </div>
        <div>
          <label className="label">Precio anterior</label>
          <input type="number" value={form.precio_anterior} onChange={set('precio_anterior')} min="0" step="0.01"
            className="input" placeholder="Para mostrar descuento" />
        </div>
      </div>
      <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-surface transition-colors">
        <input type="checkbox" checked={form.es_oferta} onChange={set('es_oferta')} className="w-4 h-4 accent-brand rounded" />
        <div>
          <p className="text-sm font-medium text-slate-700">Marcar como oferta</p>
          <p className="text-xs text-slate-400">Aparecerá con etiqueta de descuento.</p>
        </div>
      </label>
      <div>
        <label className="label">Categoría *</label>
        <select value={form.categoria_id} onChange={set('categoria_id')}
          className={`input ${errors?.categoria_id ? 'input-error' : ''}`}>
          <option value="">Seleccionar categoría...</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        {errors?.categoria_id && <p className="text-danger text-xs mt-1.5">{errors.categoria_id}</p>}
      </div>
      <div>
        <label className="label">Ubicación</label>
        <input type="text" value={form.ubicacion} onChange={set('ubicacion')}
          className="input" placeholder="Ciudad, sector..." />
      </div>
    </div>
  )
}

const ESTADO_FILTER_OPTS = [
  { value: '',            label: 'Todos'       },
  { value: 'activo',      label: 'Activo'      },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'pausado',     label: 'Pausado'     },
  { value: 'moderado',    label: 'Moderado'    },
  { value: 'vendido',     label: 'Vendido'     },
]

export default function MisArticulosPage() {
  const [searchParams] = useSearchParams()
  const autoEditId = searchParams.get('editar')
  const autoEditTriggered = useRef(false)

  const [articulos, setArticulos] = useState([])
  const [loading, setLoading] = useState(true)
  const [categorias, setCategorias] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)

  // Search & filter state
  const [buscarInput, setBuscarInput] = useState('')
  const [buscar, setBuscar] = useState('')          // debounced value sent to API
  const [estadoFilter, setEstadoFilter] = useState('')
  const [categoriaFilter, setCategoriaFilter] = useState('')
  const debounceRef = useRef(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [createStep, setCreateStep] = useState(1)       // 1=form 2=images
  const [newArticuloId, setNewArticuloId] = useState(null)
  const [newImagenes, setNewImagenes] = useState([])
  const [editArticulo, setEditArticulo] = useState(null)
  const [changeEstadoTarget, setChangeEstadoTarget] = useState(null)
  const [createForm, setCreateForm] = useState(EMPTY_FORM)
  const [createErrors, setCreateErrors] = useState({})
  const [createLoading, setCreateLoading] = useState(false)
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [editErrors, setEditErrors] = useState({})
  const [editLoading, setEditLoading] = useState(false)
  const [imagenesEditArticulo, setImagenesEditArticulo] = useState([])
  const [nuevoEstado, setNuevoEstado] = useState('')
  const [estadoLoading, setEstadoLoading] = useState(false)

  useEffect(() => {
    api.get('/categorias').then((r) => setCategorias(r.data.data)).catch(() => {})
  }, [])

  // Debounce search input → set buscar after 350ms
  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setBuscar(buscarInput)
      setPage(1)
    }, 350)
    return () => clearTimeout(debounceRef.current)
  }, [buscarInput])

  const loadArticulos = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams({ page })
    if (buscar) params.set('buscar', buscar)
    if (estadoFilter) params.set('estado', estadoFilter)
    if (categoriaFilter) params.set('categoria_id', categoriaFilter)
    api.get(`/mis-articulos?${params}`)
      .then((r) => { setArticulos(r.data.data); setPagination(r.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [page, buscar, estadoFilter, categoriaFilter])

  useEffect(() => { loadArticulos() }, [loadArticulos])

  const clearFilters = () => {
    setBuscarInput('')
    setBuscar('')
    setEstadoFilter('')
    setCategoriaFilter('')
    setPage(1)
  }

  const hasFilters = buscar || estadoFilter || categoriaFilter

  // Auto-open edit modal when navigated with ?editar=<id>
  useEffect(() => {
    if (!autoEditId || loading || autoEditTriggered.current) return
    const art = articulos.find((a) => String(a.id) === String(autoEditId))
    if (art) {
      autoEditTriggered.current = true
      openEdit(art)
    }
  }, [autoEditId, articulos, loading])

  const validateForm = (form) => {
    const e = {}
    if (!form.titulo.trim()) e.titulo = 'Requerido'
    if (!form.precio || Number(form.precio) <= 0) e.precio = 'Precio inválido'
    if (!form.categoria_id) e.categoria_id = 'Requerido'
    return e
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    const errs = validateForm(createForm)
    if (Object.keys(errs).length) { setCreateErrors(errs); return }
    setCreateLoading(true)
    try {
      const res = await api.post('/mis-articulos', {
        ...createForm,
        precio: Number(createForm.precio),
        precio_anterior: createForm.precio_anterior ? Number(createForm.precio_anterior) : null,
        categoria_id: Number(createForm.categoria_id),
      })
      const artId = res.data.data?.id
      toast.success('Artículo guardado. Ahora agrega las imágenes.')
      setNewArticuloId(artId)
      setNewImagenes([])
      setCreateStep(2)
      loadArticulos()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear')
    } finally {
      setCreateLoading(false)
    }
  }

  const resetCreateModal = () => {
    setCreateOpen(false)
    setCreateStep(1)
    setNewArticuloId(null)
    setNewImagenes([])
    setCreateForm(EMPTY_FORM)
    setCreateErrors({})
  }

  const closeCreateModal = async () => {
    // In step 2: always discard the draft and clean up uploaded images
    if (createStep === 2 && newArticuloId) {
      try {
        // Delete each uploaded image (removes DB record + physical file)
        await Promise.allSettled(
          newImagenes.map((img) => api.delete(`/imagenes/${img.id}`))
        )
        await api.patch(`/mis-articulos/${newArticuloId}/estado`, { estado: 'eliminado' })
        toast('Artículo descartado.', { icon: '🗑️' })
        loadArticulos()
      } catch {
        // silently ignore
      }
    }
    resetCreateModal()
  }

  const openEdit = async (art) => {
    setEditArticulo(art)
    setEditForm({
      titulo: art.titulo || '', descripcion: art.descripcion || '',
      precio: art.precio || '', precio_anterior: art.precio_anterior || '',
      es_oferta: !!art.es_oferta, categoria_id: String(art.categoria_id || ''),
      ubicacion: art.ubicacion || '',
    })
    setEditErrors({})
    /* Load images inline */
    try {
      const res = await api.get(`/mis-articulos/${art.id}/imagenes`)
      setImagenesEditArticulo(res.data.data ?? [])
    } catch {
      setImagenesEditArticulo([])
    }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    const errs = validateForm(editForm)
    if (Object.keys(errs).length) { setEditErrors(errs); return }
    setEditLoading(true)
    try {
      const wasActivo = editArticulo.estado === 'activo'
      const contentChanged = editForm.titulo !== editArticulo.titulo ||
        editForm.descripcion !== editArticulo.descripcion ||
        editForm.precio !== String(editArticulo.precio)
      await api.put(`/mis-articulos/${editArticulo.id}`, {
        ...editForm,
        precio: Number(editForm.precio),
        precio_anterior: editForm.precio_anterior ? Number(editForm.precio_anterior) : null,
        categoria_id: Number(editForm.categoria_id),
      })
      if (wasActivo && contentChanged) {
        toast('Artículo enviado a revisión nuevamente.', { icon: 'ℹ️' })
      } else {
        toast.success('Artículo actualizado')
      }
      setEditArticulo(null); loadArticulos()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar')
    } finally {
      setEditLoading(false)
    }
  }

  const handleEstadoChange = async () => {
    if (!nuevoEstado || !changeEstadoTarget) return
    setEstadoLoading(true)
    try {
      await api.patch(`/mis-articulos/${changeEstadoTarget.id}/estado`, { estado: nuevoEstado })
      toast.success('Estado actualizado')
      setChangeEstadoTarget(null); setNuevoEstado(''); loadArticulos()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar estado')
    } finally {
      setEstadoLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Mis artículos</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {pagination
              ? `${pagination.total} artículo${pagination.total !== 1 ? 's' : ''}${hasFilters ? ' encontrados' : ' publicados'}`
              : 'Cargando...'}
          </p>
        </div>
        <button
          onClick={() => { setCreateForm(EMPTY_FORM); setCreateErrors({}); setCreateStep(1); setNewArticuloId(null); setNewImagenes([]); setCreateOpen(true) }}
          className="btn-primary gap-2"
        >
          <Plus size={15} /> Nuevo artículo
        </button>
      </div>

      {/* ── Search & filter bar ── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm space-y-3">
        {/* Search input */}
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={buscarInput}
            onChange={(e) => setBuscarInput(e.target.value)}
            placeholder="Buscar por título o descripción..."
            className="w-full pl-9 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors"
          />
          {buscarInput && (
            <button
              onClick={() => setBuscarInput('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter row */}
        <div className="flex items-start gap-4 flex-wrap">
          {/* Estado pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 shrink-0">Estado:</span>
            {ESTADO_FILTER_OPTS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setEstadoFilter(opt.value); setPage(1) }}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                  estadoFilter === opt.value
                    ? 'bg-brand text-white border-brand shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-brand/40 hover:text-brand hover:bg-brand/5'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Category pills */}
          {categorias.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 shrink-0 flex items-center gap-1">
                <SlidersHorizontal size={11} /> Categoría:
              </span>
              {categorias.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { setCategoriaFilter(categoriaFilter === String(c.id) ? '' : String(c.id)); setPage(1) }}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                    categoriaFilter === String(c.id)
                      ? 'bg-slate-700 text-white border-slate-700 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-800'
                  }`}
                >
                  {c.nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active filters summary */}
        {hasFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 flex-wrap">
              {buscar && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-brand/10 text-brand px-2.5 py-1 rounded-full">
                  "{buscar}" <button onClick={() => setBuscarInput('')}><X size={10} /></button>
                </span>
              )}
              {estadoFilter && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                  {ESTADO_FILTER_OPTS.find(o => o.value === estadoFilter)?.label}
                  <button onClick={() => setEstadoFilter('')}><X size={10} /></button>
                </span>
              )}
              {categoriaFilter && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                  {categorias.find(c => String(c.id) === categoriaFilter)?.nombre}
                  <button onClick={() => setCategoriaFilter('')}><X size={10} /></button>
                </span>
              )}
            </div>
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-slate-400 hover:text-brand transition-colors flex items-center gap-1"
            >
              <X size={11} /> Quitar todo
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : articulos.length === 0 && !hasFilters ? (
        <div className="card p-16 text-center animate-fade-up">
          <div className="w-16 h-16 bg-brand/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package size={28} className="text-brand" />
          </div>
          <p className="font-bold text-slate-700 text-lg mb-1">Sin artículos aún</p>
          <p className="text-slate-400 text-sm mb-6">Publica tu primer artículo y llega a miles de compradores.</p>
          <button onClick={() => setCreateOpen(true)} className="btn-primary gap-2 mx-auto">
            <Plus size={15} /> Publicar ahora
          </button>
        </div>
      ) : articulos.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center animate-fade-up">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Search size={22} className="text-slate-400" />
          </div>
          <p className="font-semibold text-slate-700 mb-1">Sin resultados</p>
          <p className="text-slate-400 text-sm mb-5">No encontramos artículos con esos filtros.</p>
          <button onClick={clearFilters} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-dark transition-colors">
            <X size={13} /> Quitar filtros
          </button>
        </div>
      ) : (
        <div className="space-y-3 animate-fade-up">
          {articulos.map((art, i) => (
            <div
              key={art.id}
              style={{ animationDelay: `${i * 40}ms` }}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
            >
              <div className="flex">
                {/* Image */}
                <div className="w-32 h-32 shrink-0 bg-slate-50 border-r border-slate-200">
                  <img
                    src={imageUrl(art.imagen_principal)}
                    alt={art.titulo}
                    className="w-full h-full object-contain p-1"
                    onError={(e) => { e.target.src = '/placeholder.jpg' }}
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 px-5 py-4 flex flex-col justify-between gap-3">

                  {/* Top: title + badge */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-bold text-slate-800 text-base leading-snug line-clamp-1">
                        {art.titulo}
                      </h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-brand font-extrabold text-lg">{formatPrice(art.precio)}</span>
                        {art.precio_anterior && (
                          <span className="text-sm text-slate-400 line-through">{formatPrice(art.precio_anterior)}</span>
                        )}
                        {!!art.es_oferta && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
                            <Tag size={10} /> Oferta
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 pt-0.5">
                      <Badge estado={art.estado} />
                    </div>
                  </div>

                  {/* Bottom: meta + actions */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    {/* Meta */}
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} className="text-slate-400" />
                        {formatShort(art.fecha_publicacion)}
                      </span>
                      {art.vistas > 0 && (
                        <span className="flex items-center gap-1.5">
                          <Eye size={13} className="text-slate-400" />
                          {art.vistas} {art.vistas === 1 ? 'vista' : 'vistas'}
                        </span>
                      )}
                      {art.categoria && (
                        <span className="hidden sm:block text-slate-400">
                          {art.categoria}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {(ESTADO_ACCIONES_VENDEDOR[art.estado] || []).length > 0 && (
                        <div className="relative">
                          <select
                            onChange={(e) => {
                              const val = e.target.value
                              if (val) { setChangeEstadoTarget(art); setNuevoEstado(val) }
                              e.target.value = ''
                            }}
                            className="appearance-none pl-3.5 pr-8 py-2 text-sm font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none"
                            defaultValue=""
                          >
                            <option value="" disabled>Cambiar estado</option>
                            {(ESTADO_ACCIONES_VENDEDOR[art.estado] || []).map((s) => (
                              <option key={s} value={s}>{ESTADO_LABELS_ACCION[s]}</option>
                            ))}
                          </select>
                          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                      )}
                      <button
                        onClick={() => openEdit(art)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition-colors"
                      >
                        <Pencil size={13} /> Editar
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          ))}
          <Pagination page={pagination?.page} totalPages={pagination?.totalPages} onPageChange={(p) => setPage(p)} />
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createOpen}
        onClose={closeCreateModal}
        title={createStep === 1 ? 'Nuevo artículo' : 'Agregar imágenes'}
        size="lg"
      >
        {createStep === 1 ? (
          <form onSubmit={handleCreate}>
            <ArticuloForm form={createForm} setForm={setCreateForm} categorias={categorias} errors={createErrors} />
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
              <button type="button" onClick={resetCreateModal} className="btn-outline">Cancelar</button>
              <button type="submit" disabled={createLoading} className="btn-primary">
                {createLoading
                  ? <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Guardando...</span>
                  : 'Continuar →'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
              <p className="text-sm font-semibold text-emerald-700">✓ Artículo guardado. Ahora agrega las imágenes.</p>
              <p className="text-xs text-slate-500 mt-0.5">Se requiere al menos 1 imagen para publicar el artículo.</p>
            </div>

            <ImageUploader
              articuloId={newArticuloId}
              imagenesActuales={newImagenes}
              onImagenSubida={(img) => setNewImagenes((p) => [...p, img])}
              onImagenEliminada={(id) => setNewImagenes((p) => p.filter((i) => i.id !== id))}
              onPrincipalCambiada={(id) => setNewImagenes((p) => p.map((i) => ({ ...i, principal: i.id === id })))}
            />

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={closeCreateModal}
                className="text-sm text-slate-400 hover:text-danger transition-colors"
              >
                Descartar artículo
              </button>
              <button
                type="button"
                disabled={newImagenes.length === 0}
                onClick={resetCreateModal}
                className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {newImagenes.length > 0
                  ? `Publicar (${newImagenes.length} imagen${newImagenes.length !== 1 ? 'es' : ''})`
                  : 'Publicar artículo'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal — includes inline image uploader */}
      <Modal isOpen={!!editArticulo} onClose={() => { setEditArticulo(null); setImagenesEditArticulo([]) }} title="Editar artículo" size="lg">
        <form onSubmit={handleEdit}>
          <ArticuloForm form={editForm} setForm={setEditForm} categorias={categorias} errors={editErrors} />

          {/* ── Inline image section ── */}
          <div className="mt-5 pt-5 border-t border-slate-200">
            <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <ImageIcon size={15} className="text-brand" />
              Imágenes
              <span className="text-xs font-normal text-slate-400">({imagenesEditArticulo.length}/5)</span>
            </p>
            {editArticulo && (
              <ImageUploader
                articuloId={editArticulo.id}
                imagenesActuales={imagenesEditArticulo}
                onImagenSubida={(img) => setImagenesEditArticulo((prev) => [...prev, img])}
                onImagenEliminada={(id) => setImagenesEditArticulo((prev) => prev.filter((i) => i.id !== id))}
                onPrincipalCambiada={(id) => setImagenesEditArticulo((prev) => prev.map((i) => ({ ...i, principal: i.id === id })))}
              />
            )}
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
            <button type="button" onClick={() => { setEditArticulo(null); setImagenesEditArticulo([]) }} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={editLoading} className="btn-primary">
              {editLoading ? (
                <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Guardando...</span>
              ) : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Change Estado */}
      <ConfirmModal
        isOpen={!!changeEstadoTarget}
        onClose={() => { setChangeEstadoTarget(null); setNuevoEstado('') }}
        onConfirm={handleEstadoChange}
        loading={estadoLoading}
        title="Cambiar estado del artículo"
        message={`¿Confirmas el cambio a "${ESTADO_LABELS_ACCION[nuevoEstado] || nuevoEstado}"?`}
        confirmText="Confirmar"
        confirmColor={nuevoEstado === 'eliminado' ? 'btn-danger' : 'btn-primary'}
      />
    </div>
  )
}
