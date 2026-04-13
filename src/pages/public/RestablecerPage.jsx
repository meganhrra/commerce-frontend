import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'

export default function RestablecerPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') || ''

  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (form.password.length < 8) e.password = 'Mínimo 8 caracteres'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Las contraseñas no coinciden'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!token) { toast.error('Token inválido'); return }
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await api.post('/auth/restablecer-password', { token, nueva_password: form.password })
      toast.success('¡Contraseña actualizada!')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Token inválido o expirado')
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => { setForm((f) => ({ ...f, [field]: e.target.value })); setErrors((er) => ({ ...er, [field]: '' })) }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="card p-8">
          <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center mb-5">
            <KeyRound size={18} className="text-brand" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 mb-1">Nueva contraseña</h1>
          <p className="text-sm text-slate-400 mb-6">Elige una contraseña segura de al menos 8 caracteres.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Nueva contraseña</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')}
                  className={`input pr-10 ${errors.password ? 'input-error' : ''}`} placeholder="Mínimo 8 caracteres" />
                <button type="button" onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-danger text-xs mt-1.5">{errors.password}</p>}
            </div>

            <div>
              <label className="label">Confirmar contraseña</label>
              <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')}
                className={`input ${errors.confirmPassword ? 'input-error' : ''}`} placeholder="••••••••" />
              {errors.confirmPassword && <p className="text-danger text-xs mt-1.5">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Guardando...
                </span>
              ) : 'Guardar contraseña'}
            </button>
          </form>

          <Link to="/login" className="block text-center text-sm text-slate-400 hover:text-slate-600 mt-5 transition-colors">
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  )
}
