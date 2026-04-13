import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Store, AlertTriangle } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

export default function LoginPage() {
  const { login } = useAuth()
  const [searchParams] = useSearchParams()
  const suspendido = searchParams.get('suspendido')

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')

  const validate = () => {
    const e = {}
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Email inválido'
    if (!form.password) e.password = 'La contraseña es requerida'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await login(form.email, form.password)
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Credenciales inválidas')
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm animate-fade-up">
        {/* Card */}
        <div className="card overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-brand px-8 pt-8 pb-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            />
            <div className="relative">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/30">
                <Store size={22} className="text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">Bienvenido a G8 Tech</h1>
              <p className="text-white/70 text-sm mt-1">Compra y vende tecnología con total confianza</p>
            </div>
          </div>

          {/* Body */}
          <div className="px-8 py-6 -mt-4 relative">
            {suspendido && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-danger text-sm px-4 py-3 rounded-xl mb-5">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                <span>Tu cuenta fue suspendida. Contacta al administrador.</span>
              </div>
            )}

            {authError && (
              <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-danger text-sm px-4 py-3 rounded-xl mb-5">
                <AlertTriangle size={15} className="shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  placeholder="correo@ejemplo.com"
                  autoComplete="email"
                />
                {errors.email && <p className="text-danger text-xs mt-1.5">{errors.email}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">Contraseña</label>
                  <Link to="/recuperar" className="text-xs text-brand hover:text-brand-dark transition-colors">
                    ¿Olvidaste la tuya?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={set('password')}
                    className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-danger text-xs mt-1.5">{errors.password}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center py-2.5 mt-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Ingresando...
                  </span>
                ) : 'Iniciar sesión'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-5">
              ¿No tienes cuenta?{' '}
              <Link to="/registro" className="text-brand font-semibold hover:text-brand-dark transition-colors">
                Regístrate gratis
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
