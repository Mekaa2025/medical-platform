import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function localized(item, key, lang) {
  if (!item) return ''
  return item[`${key}_${lang}`] || item[`${key}_en`] || item[`${key}_ar`] || ''
}

export function formatDate(value, lang = 'ar') {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  } catch {
    return value
  }
}

export function whatsappLink(number, text = '') {
  const normalized = String(number || '').replace(/[^0-9]/g, '')
  if (!normalized) return '#'
  return `https://wa.me/${normalized}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
