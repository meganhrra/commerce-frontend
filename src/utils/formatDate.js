import { formatDistanceToNow, format } from 'date-fns'
import { es } from 'date-fns/locale'

/**
 * Parses a date value from the API, ensuring UTC interpretation.
 * MySQL datetime strings (e.g. "2026-04-12T05:00:00.000Z") are ISO UTC.
 * If the string lacks a timezone suffix, we append 'Z' to force UTC parsing.
 */
function parseDate(date) {
  if (!date) return null
  if (date instanceof Date) return date
  const str = String(date)
  // If it already has timezone info, use as-is; otherwise treat as UTC
  const normalized = /Z$|[+-]\d{2}:\d{2}$/.test(str) ? str : str.replace(' ', 'T') + 'Z'
  return new Date(normalized)
}

export const timeAgo = (date) => {
  const d = parseDate(date)
  if (!d) return ''
  return formatDistanceToNow(d, { addSuffix: true, locale: es })
}

export const formatFull = (date) => {
  const d = parseDate(date)
  if (!d) return ''
  return format(d, "d 'de' MMMM 'de' yyyy", { locale: es })
}

export const memberSince = (date) => {
  const d = parseDate(date)
  if (!d) return ''
  return `Miembro desde ${format(d, 'MMMM yyyy', { locale: es })}`
}

export const formatShort = (date) => {
  const d = parseDate(date)
  if (!d) return ''
  return format(d, 'dd/MM/yyyy', { locale: es })
}
