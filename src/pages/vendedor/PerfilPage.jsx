import { useState } from 'react'
import { Save, Lock, User, Shield, Mail, Phone, MapPin, Calendar, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import useAuth from '../../hooks/useAuth'
import { memberSince } from '../../utils/formatDate'

/* ─── Avatar ─────────────────────────────────────────────── */
function Avatar({ nombre, apellido, size = 'lg' }) {
  const initials = `${nombre?.[0] ?? ''}${apellido?.[0] ?? ''}`.toUpperCase()
  const sz = size === 'xl' ? 'w-20 h-20 text-2xl'
    : size === 'lg' ? 'w-16 h-16 text-xl'
    : 'w-10 h-10 text-sm'
  return (
    <div className={`${sz} rounded-2xl bg-brand/10 text-brand flex items-center justify-center font-extrabold shrink-0 border-2 border-brand/20`}>
      {initials || '?'}
    </div>
  )
}

/* ─── Role badge ──────────────────────────────────────────── */
function RoleBadge({ rol }) {
  const cfg = {
    admin:    'bg-violet-100 text-violet-700',
    vendedor: 'bg-brand/10 text-brand',
  }[rol] ?? 'bg-slate-100 text-slate-600'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${cfg}`}>
      {rol}
    </span>
  )
}

/* ─── Profile form ────────────────────────────────────────── */
function ProfileForm({ user, onSaved, isAdmin = false }) {
  const [form, setForm] = useState({
    nombre:           user.nombre || '',
    apellido:         user.apellido || '',
    nombre_publico:   user.nombre_publico || '',
    telefono:         user.telefono || '',
    direccion:        user.direccion || '',
    mostrar_direccion: user.mostrar_direccion !== false,
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.put('/perfil', form)
      onSaved(res.data.data)
      toast.success('Perfil actualizado')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar')
    } finally { setLoading(false) }
  }

  const set = (f) => (e) => setForm((prev) => ({ ...prev, [f]: e.target.value }))

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name row */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Nombre completo</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Nombre</label>
            <input type="text" value={form.nombre} onChange={set('nombre')} className="input" placeholder="Tu nombre" />
          </div>
          <div>
            <label className="label">Apellido</label>
            <input type="text" value={form.apellido} onChange={set('apellido')} className="input" placeholder="Tu apellido" />
          </div>
        </div>
      </div>

      {/* Public name */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Identidad pública</p>
        <label className="label">
          Nombre público
          <span className="ml-1.5 text-slate-400 font-normal text-xs">(opcional)</span>
        </label>
        <input
          type="text"
          value={form.nombre_publico}
          onChange={set('nombre_publico')}
          className="input"
          placeholder="Como apareces en el catálogo"
        />
        <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
          <Eye size={11} /> Visible para otros usuarios en el catálogo.
        </p>
      </div>

      {/* Contact row */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Contacto</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Teléfono</label>
            <div className="relative">
              <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="tel"
                value={form.telefono}
                onChange={set('telefono')}
                className="input pl-9"
                placeholder="809-000-0000"
              />
            </div>
          </div>
          <div>
            <label className="label">Dirección</label>
            <div className="relative">
              <MapPin size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={form.direccion}
                onChange={set('direccion')}
                className="input pl-9"
                placeholder="Ciudad, sector..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Toggle mostrar dirección */}
      {!isAdmin && (
        <button
          type="button"
          onClick={() => setForm((prev) => ({ ...prev, mostrar_direccion: !prev.mostrar_direccion }))}
          className="w-full flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100/60 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              form.mostrar_direccion ? 'bg-brand/10' : 'bg-slate-200'
            }`}>
              {form.mostrar_direccion ? <Eye size={15} className="text-brand" /> : <EyeOff size={15} className="text-slate-400" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">Mostrar dirección en el catálogo</p>
              <p className="text-xs text-slate-400 mt-0.5">Los compradores podrán ver tu ubicación.</p>
            </div>
          </div>
          <div className={`w-10 shrink-0 rounded-full transition-colors duration-200 relative ${
            form.mostrar_direccion ? 'bg-brand' : 'bg-slate-300'
          }`} style={{ height: '22px' }}>
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
              form.mostrar_direccion ? 'translate-x-5' : 'translate-x-0.5'
            }`} />
          </div>
        </button>
      )}

      <div className="pt-1 border-t border-slate-100">
        <button type="submit" disabled={loading} className="btn-primary gap-2 mt-4">
          {loading
            ? <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Guardando...
              </span>
            : <><Save size={14} /> Guardar cambios</>}
        </button>
      </div>
    </form>
  )
}

/* ─── Password form ───────────────────────────────────────── */
function ChangePasswordForm() {
  const [form, setForm] = useState({ actual: '', nueva: '', confirmar: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.nueva.length < 6) { toast.error('Mínimo 6 caracteres'); return }
    if (form.nueva !== form.confirmar) { toast.error('Las contraseñas no coinciden'); return }
    setLoading(true)
    try {
      await api.put('/perfil/cambiar-password', { password_actual: form.actual, nueva_password: form.nueva })
      toast.success('Contraseña actualizada')
      setForm({ actual: '', nueva: '', confirmar: '' })
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar contraseña')
    } finally { setLoading(false) }
  }

  const set = (f) => (e) => setForm((prev) => ({ ...prev, [f]: e.target.value }))

  return (
    <div className="space-y-6">
      {/* Security note */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <Shield size={15} className="text-amber-600 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-amber-800">Cambia tu contraseña regularmente</p>
          <p className="text-xs text-amber-600 mt-0.5">Usa al menos 6 caracteres con letras y números.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Actualizar contraseña</p>
          <div className="space-y-4 max-w-sm">
            <div>
              <label className="label">Contraseña actual</label>
              <input type="password" value={form.actual} onChange={set('actual')} className="input" placeholder="••••••••" />
            </div>
            <div>
              <label className="label">Nueva contraseña</label>
              <input type="password" value={form.nueva} onChange={set('nueva')} className="input" placeholder="Mínimo 6 caracteres" />
            </div>
            <div>
              <label className="label">Confirmar nueva contraseña</label>
              <input type="password" value={form.confirmar} onChange={set('confirmar')} className="input" placeholder="••••••••" />
            </div>
          </div>
        </div>
        <div className="pt-1 border-t border-slate-100">
          <button type="submit" disabled={loading} className="btn-primary gap-2 mt-4">
            {loading
              ? <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Actualizando...
                </span>
              : <><Lock size={14} /> Cambiar contraseña</>}
          </button>
        </div>
      </form>
    </div>
  )
}

/* ─── Page ────────────────────────────────────────────────── */
export default function PerfilPage() {
  const { user, setUser } = useAuth()
  const [tab, setTab] = useState('perfil')

  if (!user) return null

  const tabs = [
    { id: 'perfil',   label: 'Datos personales', icon: User   },
    { id: 'password', label: 'Seguridad',         icon: Shield },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-up">

      {/* ── Page header ── */}
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-800">Mi perfil</h1>
        <p className="text-sm text-slate-500 mt-0.5">Gestiona tu información personal y seguridad</p>
      </div>

      {/* ── Two-column layout ── */}
      <div className="grid lg:grid-cols-[260px_1fr] gap-6 items-start">

        {/* ── Left: identity card ── */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm text-center">
            {/* Avatar */}
            <div className="flex justify-center mb-4">
              <Avatar nombre={user.nombre} apellido={user.apellido} size="xl" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-800 leading-tight">
              {user.nombre} {user.apellido}
            </h2>
            <div className="flex justify-center mt-1.5 mb-4">
              <RoleBadge rol={user.rol} />
            </div>

            {/* Meta info */}
            <div className="space-y-2 text-sm text-left border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2.5 text-slate-500">
                <Mail size={13} className="text-slate-400 shrink-0" />
                <span className="truncate text-xs">{user.email}</span>
              </div>
              {user.telefono && (
                <div className="flex items-center gap-2.5 text-slate-500">
                  <Phone size={13} className="text-slate-400 shrink-0" />
                  <span className="text-xs">{user.telefono}</span>
                </div>
              )}
              {user.direccion && (
                <div className="flex items-center gap-2.5 text-slate-500">
                  <MapPin size={13} className="text-slate-400 shrink-0" />
                  <span className="text-xs truncate">{user.direccion}</span>
                </div>
              )}
              {user.fecha_registro && (
                <div className="flex items-center gap-2.5 text-slate-500">
                  <Calendar size={13} className="text-slate-400 shrink-0" />
                  <span className="text-xs">{memberSince(user.fecha_registro)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick tips card */}
          <div className="bg-brand/[0.04] border border-brand/15 rounded-2xl p-4">
            <p className="text-xs font-bold text-brand mb-2">Perfil completo</p>
            {[
              { label: 'Nombre completo',     done: !!(user.nombre && user.apellido) },
              { label: 'Teléfono de contacto', done: !!user.telefono                 },
              { label: 'Nombre público',       done: !!user.nombre_publico            },
              { label: 'Dirección',            done: !!user.direccion                 },
            ].map(({ label, done }) => (
              <div key={label} className="flex items-center gap-2 py-1">
                <CheckCircle2 size={13} className={done ? 'text-brand' : 'text-slate-300'} />
                <span className={`text-xs ${done ? 'text-slate-600 font-medium' : 'text-slate-400'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: tab content ── */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

          {/* Tab bar */}
          <div className="flex border-b border-slate-200 px-6 pt-5">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 px-1 py-2.5 mr-6 text-sm font-semibold border-b-2 transition-all -mb-px ${
                  tab === id
                    ? 'border-brand text-brand'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-6">
            {tab === 'perfil'   && <ProfileForm user={user} onSaved={setUser} isAdmin={user.rol === 'admin'} />}
            {tab === 'password' && <ChangePasswordForm />}
          </div>
        </div>
      </div>
    </div>
  )
}
