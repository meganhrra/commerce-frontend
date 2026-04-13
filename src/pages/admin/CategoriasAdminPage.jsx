import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Tag, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Modal from '../../components/ui/Modal'
import ConfirmModal from '../../components/ui/ConfirmModal'

const EMPTY = { nombre: '', descripcion: '' }

/* ─── Color palette for category icons ──────────────────── */
const PALETTES = [
  { bg: 'bg-violet-100', icon: 'text-violet-600' },
  { bg: 'bg-sky-100',    icon: 'text-sky-600'    },
  { bg: 'bg-emerald-100',icon: 'text-emerald-600'},
  { bg: 'bg-amber-100',  icon: 'text-amber-600'  },
  { bg: 'bg-rose-100',   icon: 'text-rose-600'   },
  { bg: 'bg-indigo-100', icon: 'text-indigo-600' },
  { bg: 'bg-teal-100',   icon: 'text-teal-600'   },
]
const palette = (idx) => PALETTES[idx % PALETTES.length]

export default function CategoriasAdminPage() {
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading]       = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [editCat, setEditCat]       = useState(null)
  const [deleteCat, setDeleteCat]   = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [formLoading, setFormLoading]     = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const load = () => {
    setLoading(true)
    api.get('/categorias')
      .then((r) => setCategorias(r.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setForm(EMPTY); setCreateOpen(true) }
  const openEdit   = (cat) => { setEditCat(cat); setForm({ nombre: cat.nombre, descripcion: cat.descripcion || '' }) }
  const closeForm  = () => { setCreateOpen(false); setEditCat(null) }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim()) { toast.error('El nombre es requerido'); return }
    setFormLoading(true)
    try {
      if (editCat) {
        await api.put(`/admin/categorias/${editCat.id}`, form)
        toast.success('Categoría actualizada')
      } else {
        await api.post('/admin/categorias', form)
        toast.success('Categoría creada')
      }
      closeForm(); load()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar')
    } finally { setFormLoading(false) }
  }

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await api.delete(`/admin/categorias/${deleteCat.id}`)
      toast.success('Categoría eliminada')
      setDeleteCat(null); load()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al eliminar')
    } finally { setDeleteLoading(false) }
  }

  const totalArticulos = categorias.reduce((s, c) => s + (c.total_articulos ?? 0), 0)

  const CatForm = (
    <form onSubmit={handleSave} className="space-y-4">
      <div>
        <label className="label">Nombre *</label>
        <input
          type="text"
          value={form.nombre}
          onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
          className="input"
          placeholder="Ej. Celulares"
          autoFocus
        />
      </div>
      <div>
        <label className="label">
          Descripción <span className="text-slate-400 font-normal">(opcional)</span>
        </label>
        <textarea
          value={form.descripcion}
          onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
          rows={3}
          className="input resize-none"
          placeholder="Describe brevemente esta categoría..."
        />
      </div>
      <div className="flex justify-end gap-3 pt-1">
        <button type="button" onClick={closeForm} className="btn-outline whitespace-nowrap">
          Cancelar
        </button>
        <button type="submit" disabled={formLoading} className="btn-primary whitespace-nowrap min-w-[120px]">
          {formLoading
            ? <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Guardando...
              </span>
            : editCat ? 'Guardar cambios' : 'Crear categoría'}
        </button>
      </div>
    </form>
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Categorías</h2>
          <p className="text-sm text-slate-400 mt-0.5">Organiza el catálogo agrupando artículos por tipo</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick stats */}
          {!loading && (
            <>
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
                <Tag size={13} className="text-brand" />
                <span className="text-xs font-semibold text-slate-500">Categorías</span>
                <span className="text-sm font-extrabold text-slate-800">{categorias.length}</span>
              </div>
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
                <Package size={13} className="text-emerald-500" />
                <span className="text-xs font-semibold text-slate-500">Artículos activos</span>
                <span className="text-sm font-extrabold text-slate-800">{totalArticulos}</span>
              </div>
            </>
          )}
          <button onClick={openCreate} className="btn-primary gap-2">
            <Plus size={15} /> Nueva categoría
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner /></div>
      ) : categorias.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center">
          <div className="w-14 h-14 bg-brand/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Tag size={24} className="text-brand" />
          </div>
          <p className="font-semibold text-slate-700 text-lg">Sin categorías aún</p>
          <p className="text-sm text-slate-400 mt-1">Crea la primera para organizar los artículos.</p>
          <button onClick={openCreate} className="btn-primary mt-5 mx-auto gap-2">
            <Plus size={14} /> Nueva categoría
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_2fr_auto_auto] items-center px-6 py-3 border-b border-slate-200 bg-slate-50/60">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Nombre</span>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Descripción</span>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center pr-8">Artículos</span>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">Acciones</span>
          </div>

          {/* Rows */}
          <div className="divide-y divide-slate-100">
            {categorias.map((cat, idx) => {
              const { bg, icon } = palette(idx)
              return (
                <div
                  key={cat.id}
                  className="grid grid-cols-[1fr_2fr_auto_auto] items-center px-6 py-4 hover:bg-slate-50/60 transition-colors group"
                >
                  {/* Name */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                      <Tag size={14} className={icon} />
                    </div>
                    <span className="text-sm font-semibold text-slate-800 truncate">{cat.nombre}</span>
                  </div>

                  {/* Description */}
                  <span className="text-sm text-slate-500 pr-8 line-clamp-1">
                    {cat.descripcion || <span className="text-slate-300 italic text-xs">Sin descripción</span>}
                  </span>

                  {/* Article count */}
                  <div className="flex justify-center pr-8">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      (cat.total_articulos ?? 0) > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      <Package size={11} />
                      {cat.total_articulos ?? 0}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand hover:bg-brand/8 px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <Pencil size={12} /> Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCat(cat)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-danger hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <Trash2 size={12} /> Eliminar
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Modals ── */}
      <Modal isOpen={createOpen} onClose={closeForm} title="Nueva categoría" size="md">
        {CatForm}
      </Modal>
      <Modal isOpen={!!editCat} onClose={closeForm} title="Editar categoría" size="md">
        {CatForm}
      </Modal>
      <ConfirmModal
        isOpen={!!deleteCat}
        onClose={() => setDeleteCat(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Eliminar categoría"
        message={`¿Deseas eliminar "${deleteCat?.nombre}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        confirmColor="btn-danger"
      />
    </div>
  )
}
