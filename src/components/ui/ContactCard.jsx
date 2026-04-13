import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react'

/* Formats a phone number for WhatsApp (wa.me needs digits + country code) */
function toWhatsApp(raw = '') {
  const digits = raw.replace(/\D/g, '')
  // Dominican Republic numbers: 10 digits starting with 809/829/849 → add +1
  if (digits.length === 10 && ['809','829','849'].includes(digits.slice(0, 3))) {
    return `1${digits}`
  }
  // Already has country code (11 digits starting with 1)
  if (digits.length === 11 && digits.startsWith('1')) return digits
  // International or unknown — use as-is
  return digits
}

function WhatsAppIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}

export default function ContactCard({ vendedor, telefono, email, direccion }) {
  const waNumber = telefono ? toWhatsApp(telefono) : null
  const waLink   = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent('Hola, vi tu artículo tech en G8 Tech y me interesa. ¿Está disponible para preventa?')}` : null
  const smsLink  = telefono ? `sms:${telefono}` : null

  return (
    <div className="card p-5 space-y-4">
      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
        <MessageCircle size={15} className="text-brand" />
        Contactar al vendedor
      </h3>

      {/* Vendor name */}
      {vendedor && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand/10 flex items-center justify-center text-sm font-bold text-brand">
            {vendedor[0]?.toUpperCase()}
          </div>
          <p className="text-sm font-semibold text-slate-700">{vendedor}</p>
        </div>
      )}

      {/* Contact info */}
      <div className="space-y-2">
        {telefono && (
          <a
            href={`tel:${telefono}`}
            className="flex items-center gap-3 text-sm text-slate-600 hover:text-brand transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-brand/10 flex items-center justify-center transition-colors shrink-0">
              <Phone size={13} className="text-slate-400 group-hover:text-brand transition-colors" />
            </div>
            {telefono}
          </a>
        )}
        {email && (
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-3 text-sm text-slate-600 hover:text-brand transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-brand/10 flex items-center justify-center transition-colors shrink-0">
              <Mail size={13} className="text-slate-400 group-hover:text-brand transition-colors" />
            </div>
            {email}
          </a>
        )}
        {direccion && (
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
              <MapPin size={13} className="text-slate-400" />
            </div>
            {direccion}
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-2 pt-1">
        {/* WhatsApp — primary CTA */}
        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <WhatsAppIcon size={16} />
            Enviar mensaje por WhatsApp
          </a>
        )}

        {/* Secondary: Call + Email side by side */}
        <div className="flex gap-2">
          {telefono && (
            <a href={`tel:${telefono}`} className="btn-primary flex-1 justify-center">
              <Phone size={14} /> Llamar
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="btn-outline flex-1 justify-center">
              <Mail size={14} /> Correo
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
