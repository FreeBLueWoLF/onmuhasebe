import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Tailwind CSS class birleştirme utility
 * clsx ve tailwind-merge kullanarak çakışan class'ları çözer
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Türk Lirası formatlama
 */
export function formatTL(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return '₺0,00'
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

/**
 * Tarih formatlama (Türkçe)
 */
export function formatDate(date: Date | string | null | undefined, format: 'short' | 'long' | 'date' | 'time' = 'short'): string {
  if (!date) return '-'
  
  const d = typeof date === 'string' ? new Date(date) : date
  
  switch (format) {
    case 'short':
      return new Intl.DateTimeFormat('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(d)
    case 'long':
      return new Intl.DateTimeFormat('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(d)
    case 'date':
      return new Intl.DateTimeFormat('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(d)
    case 'time':
      return new Intl.DateTimeFormat('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(d)
    default:
      return d.toLocaleDateString('tr-TR')
  }
}

/**
 * Sayı formatlama (binlik ayıraçlı)
 */
export function formatNumber(num: number | string | null | undefined): string {
  if (num === null || num === undefined) return '0'
  const n = typeof num === 'string' ? parseFloat(num) : num
  return new Intl.NumberFormat('tr-TR').format(n)
}

/**
 * Yüzde formatlama
 */
export function formatPercent(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return '%0'
  const v = typeof value === 'string' ? parseFloat(value) : value
  return `%${v.toFixed(2)}`
}

/**
 * Risk skoru renk hesaplama
 * 0-30: Yeşil | 31-70: Sarı | 71-100: Kırmızı
 */
export function getRiskColor(score: number): string {
  if (score <= 30) return 'text-green-600 bg-green-100'
  if (score <= 70) return 'text-yellow-600 bg-yellow-100'
  return 'text-red-600 bg-red-100'
}

/**
 * Risk skoru label
 */
export function getRiskLabel(score: number): string {
  if (score <= 30) return 'Düşük Risk'
  if (score <= 70) return 'Orta Risk'
  return 'Yüksek Risk'
}

/**
 * UUID oluştur (nanoid alternatifi)
 */
export function generateId(prefix: string = ''): string {
  const id = Math.random().toString(36).substring(2, 15) + 
             Math.random().toString(36).substring(2, 15)
  return prefix ? `${prefix}-${id}` : id
}

/**
 * Sipariş numarası oluştur (SIP-YYYY-XXXXX formatı)
 */
export function generateOrderNumber(year?: number): string {
  const y = year || new Date().getFullYear()
  const random = Math.floor(Math.random() * 90000) + 10000
  return `SIP-${y}-${random}`
}

/**
 * Fatura numarası oluştur (YYYY/XXXXXX formatı)
 */
export function generateInvoiceNumber(year?: number): string {
  const y = year || new Date().getFullYear()
  const random = Math.floor(Math.random() * 900000) + 100000
  return `${y}/${random}`
}

/**
 * Cari kod oluştur (C-XXXXX formatı)
 */
export function generateCariCode(): string {
  const random = Math.floor(Math.random() * 90000) + 10000
  return `C-${random}`
}

/**
 * Stok kod oluştur (S-XXXXX formatı)
 */
export function generateStokCode(): string {
  const random = Math.floor(Math.random() * 90000) + 10000
  return `S-${random}`
}

/**
 * IBAN formatlama (TRXX XXXX XXXX XXXX XXXX XXXX XX)
 */
export function formatIBAN(iban: string): string {
  const cleaned = iban.replace(/[^A-Z0-9]/g, '').toUpperCase()
  return cleaned.match(/.{1,4}/g)?.join(' ') || iban
}

/**
 * Telefon formatlama (0XXX XXX XX XX)
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.length === 10) {
    return `0${cleaned.substring(0, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6, 8)} ${cleaned.substring(8)}`
  }
  return phone
}

/**
 * Vergi no / TC kimlik validasyonu
 */
export function validateTaxNo(taxNo: string): boolean {
  if (!taxNo || taxNo.length !== 10) return false
  return /^\d{10}$/.test(taxNo)
}

export function validateTC(tc: string): boolean {
  if (!tc || tc.length !== 11) return false
  return /^\d{11}$/.test(tc)
}

/**
 * E-posta validasyonu
 */
export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

/**
 * Dosya boyutu formatlama
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * KDV hesaplama
 */
export function calculateKDV(amount: number, rate: number): number {
  return amount * (rate / 100)
}

/**
 * İskonto hesaplama
 */
export function calculateDiscount(amount: number, rate: number): number {
  return amount * (rate / 100)
}

/**
 * Net tutar hesaplama (KDV + İskonto)
 */
export function calculateNetAmount(
  amount: number,
  discountRate: number = 0,
  kdvRate: number = 20
): { araToplam: number; iskonto: number; kdv: number; net: number } {
  const araToplam = amount
  const iskonto = calculateDiscount(amount, discountRate)
  const afterDiscount = araToplam - iskonto
  const kdv = calculateKDV(afterDiscount, kdvRate)
  const net = afterDiscount + kdv
  
  return { araToplam, iskonto, kdv, net }
}
