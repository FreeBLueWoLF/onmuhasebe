/**
 * Prisma Client Singleton
 * Veritabanı bağlantısını yönetir
 */

import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

/**
 * Yardımcı fonksiyon: Decimal'i number'a çevir
 */
export function decimalToNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null
  return Number(value)
}

/**
 * Yardımcı fonksiyon: Tarih formatlama (TR)
 */
export function formatDateTR(date: Date | string): string {
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

/**
 * Yardımcı fonksiyon: Para formatlama (TL)
 */
export function formatCurrency(amount: number | string | null): string {
  if (amount === null || amount === undefined) return '₺0,00'
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(Number(amount))
}
