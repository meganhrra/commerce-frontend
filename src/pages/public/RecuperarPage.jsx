import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldQuestion, ArrowLeft, ArrowRight, KeyRound } from 'lucide-react'
import api from '../../api/axios'

export default function RecuperarPage() {
  const navigate = useNavigate()

  // step 1 = enter email, step 2 = answer security question
  const [step, setStep]           = useState(1)
  const [email, setEmail]         = useState('')
  const [pregunta, setPregunta]   = useState('')
  const [respuesta, setRespuesta] = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  /* ── Step 1: fetch security question ── */
  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) { setError('Email inválido'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/recuperar-password', { email })
      if (!res.data.found) {
        // Generic message to avoid email enumeration
        setError('Si el correo está registrado y tiene pregunta de seguridad configurada, podrás continuar.')
        return
      }
      setPregunta(res.data.pregunta)
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al buscar la cuenta')
    } finally {
      setLoading(false)
    }
  }

  /* ── Step 2: verify answer and get token ── */
  const handleRespuestaSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!respuesta.trim()) { setError('La respuesta es requerida'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/verificar-seguridad', { email, respuesta })
      navigate(`/restablecer?token=${res.data.token}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Respuesta incorrecta')
    } finally {
      setLoading(false)
    }
  }

  /* ── Step 1 UI ── */
  if (step === 1) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="card p-8">
            <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center mb-5">
              <ShieldQuestion size={18} className="text-brand" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-1">Recuperar contraseña</h1>
            <p className="text-sm text-slate-400 mb-6">
              Ingresa tu email y te mostraremos tu pregunta de seguridad.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-danger text-sm px-4 py-3 rounded-xl mb-5">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError('') }}
                  className={`input ${error ? 'input-error' : ''}`}
                  placeholder="correo@ejemplo.com"
                  autoComplete="email"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Buscando...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Continuar <ArrowRight size={14} />
                  </span>
                )}
              </button>
            </form>

            <Link
              to="/login"
              className="flex items-center justify-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 mt-5 transition-colors"
            >
              <ArrowLeft size={13} /> Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </div>
    )
  }

  /* ── Step 2 UI ── */
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="card p-8">
          <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center mb-5">
            <KeyRound size={18} className="text-brand" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 mb-1">Pregunta de seguridad</h1>
          <p className="text-sm text-slate-400 mb-6">
            Responde correctamente para continuar.
          </p>

          {/* Question display */}
          <div className="bg-brand/[0.05] border border-brand/20 rounded-xl px-4 py-3 mb-5">
            <p className="text-xs font-semibold text-brand/70 uppercase tracking-wide mb-1">Tu pregunta</p>
            <p className="text-sm font-semibold text-slate-700">{pregunta}</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-danger text-sm px-4 py-3 rounded-xl mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleRespuestaSubmit} className="space-y-4">
            <div>
              <label className="label">Tu respuesta</label>
              <input
                type="text"
                value={respuesta}
                onChange={(e) => { setRespuesta(e.target.value); setError('') }}
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="Escribe tu respuesta..."
                autoComplete="off"
                autoFocus
              />
              <p className="text-xs text-slate-400 mt-1.5">No distingue entre mayúsculas y minúsculas.</p>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verificando...
                </span>
              ) : 'Verificar respuesta'}
            </button>
          </form>

          <button
            onClick={() => { setStep(1); setError(''); setRespuesta('') }}
            className="flex items-center justify-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 mt-5 w-full transition-colors"
          >
            <ArrowLeft size={13} /> Usar otro email
          </button>
        </div>
      </div>
    </div>
  )
}
