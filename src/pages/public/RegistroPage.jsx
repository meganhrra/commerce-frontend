import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Store, Check, AlertTriangle, ShieldQuestion } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const PREGUNTAS = [
  '¿Cuál es el nombre de tu primera mascota?',
  '¿En qué ciudad naciste?',
  '¿Cuál es el nombre de soltera de tu madre?',
  '¿Cuál fue el nombre de tu primera escuela?',
  '¿Cuál es tu película favorita?',
  '¿Cuál es el modelo de tu primer auto?',
]

const INITIAL = {
  nombre: '', apellido: '', email: '', password: '', confirmPassword: '',
  nombre_publico: '', telefono: '',
  pregunta_seguridad: '', respuesta_seguridad: '',
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="text-danger text-xs mt-1.5">{error}</p>}
    </div>
  )
}

export default function RegistroPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL)
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')

  const validate = () => {
    const e = {}
    if (!form.nombre.trim()) e.nombre = 'Requerido'
    if (!form.apellido.trim()) e.apellido = 'Requerido'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Email inválido'
    if (form.password.length < 8) e.password = 'Mínimo 8 caracteres'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'No coinciden'
    if (!form.pregunta_seguridad) e.pregunta_seguridad = 'Selecciona una pregunta'
    if (!form.respuesta_seguridad.trim()) e.respuesta_seguridad = 'Requerida'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const { confirmPassword, ...body } = form
      await api.post('/auth/registro', body)
      toast.success('¡Cuenta creada! Inicia sesión.')
      navigate('/login')
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Error al crear la cuenta. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  const benefits = ['Publica tech en preventa al instante', 'Aprobación en menos de 24 horas', 'Panel de gestión completo']

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl animate-fade-up">
        <div className="grid md:grid-cols-5 gap-6">
          {/* Left panel */}
          <div className="md:col-span-2 bg-gradient-brand rounded-2xl p-8 text-white relative overflow-hidden hidden md:flex flex-col justify-between">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            />
            <div className="relative">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-5 border border-white/20">
                <Store size={18} className="text-white" />
              </div>
              <h2 className="text-2xl font-extrabold leading-tight mb-2">Únete a G8 Tech</h2>
              <p className="text-white/70 text-sm leading-relaxed">
                Vende tecnología antes de que llegue a las tiendas. Rápido, moderado y con compradores reales.
              </p>
            </div>
            <div className="relative space-y-3 mt-8">
              {benefits.map((b) => (
                <div key={b} className="flex items-center gap-2.5 text-sm text-white/90">
                  <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center shrink-0">
                    <Check size={11} />
                  </div>
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-3 card p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-1">Crear cuenta</h2>
            <p className="text-sm text-slate-400 mb-6">Todos los campos marcados con * son obligatorios</p>

            {authError && (
              <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-danger text-sm px-4 py-3 rounded-xl mb-5">
                <AlertTriangle size={15} className="shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Nombre *" error={errors.nombre}>
                  <input type="text" value={form.nombre} onChange={set('nombre')}
                    className={`input ${errors.nombre ? 'input-error' : ''}`} />
                </Field>
                <Field label="Apellido *" error={errors.apellido}>
                  <input type="text" value={form.apellido} onChange={set('apellido')}
                    className={`input ${errors.apellido ? 'input-error' : ''}`} />
                </Field>
              </div>

              <Field label="Email *" error={errors.email}>
                <input type="email" value={form.email} onChange={set('email')}
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  placeholder="correo@ejemplo.com" />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Nombre público">
                  <input type="text" value={form.nombre_publico} onChange={set('nombre_publico')}
                    className="input" placeholder="Visible en el catálogo" />
                </Field>
                <Field label="Teléfono">
                  <input type="tel" value={form.telefono} onChange={set('telefono')}
                    className="input" placeholder="809-000-0000" />
                </Field>
              </div>

              <Field label="Contraseña *" error={errors.password}>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')}
                    className={`input pr-10 ${errors.password ? 'input-error' : ''}`} placeholder="Mínimo 8 caracteres" />
                  <button type="button" onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>

              <Field label="Confirmar contraseña *" error={errors.confirmPassword}>
                <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')}
                  className={`input ${errors.confirmPassword ? 'input-error' : ''}`} />
              </Field>

              {/* Security question section */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldQuestion size={14} className="text-brand shrink-0" />
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Pregunta de seguridad</p>
                </div>
                <p className="text-xs text-slate-400 mb-3">Se usará para recuperar tu contraseña si la olvidas.</p>

                <Field label="Pregunta *" error={errors.pregunta_seguridad}>
                  <select
                    value={form.pregunta_seguridad}
                    onChange={set('pregunta_seguridad')}
                    className={`input ${errors.pregunta_seguridad ? 'input-error' : ''}`}
                  >
                    <option value="">— Selecciona una pregunta —</option>
                    {PREGUNTAS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </Field>

                <div className="mt-3">
                  <Field label="Respuesta *" error={errors.respuesta_seguridad}>
                    <input
                      type="text"
                      value={form.respuesta_seguridad}
                      onChange={set('respuesta_seguridad')}
                      className={`input ${errors.respuesta_seguridad ? 'input-error' : ''}`}
                      placeholder="Tu respuesta (no distingue mayúsculas)"
                      autoComplete="off"
                    />
                  </Field>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creando cuenta...
                  </span>
                ) : 'Crear cuenta gratis'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-5">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="text-brand font-semibold hover:text-brand-dark transition-colors">
                Iniciar sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
