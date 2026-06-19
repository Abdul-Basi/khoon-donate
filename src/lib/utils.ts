import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatWhatsAppNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('92')) {
    return `+${cleaned}`
  }
  if (cleaned.startsWith('0')) {
    return `+92${cleaned.slice(1)}`
  }
  return `+92${cleaned}`
}

export function createWhatsAppLink(phone: string, message?: string): string {
  const formatted = formatWhatsAppNumber(phone)
  const encoded = message ? encodeURIComponent(message) : ''
  return `https://wa.me/${formatted.replace('+', '')}${encoded ? `?text=${encoded}` : ''}`
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function isExpired(dateString: string): boolean {
  return new Date(dateString) < new Date()
}