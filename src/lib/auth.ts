/**
 * JWT Token İşlemleri
 * jose kütüphanesi ile JWT oluşturma ve doğrulama
 */

import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const secretKey = process.env.JWT_SECRET || 'fallback-secret-key-min-32-chars'
const key = new TextEncoder().encode(secretKey)

export interface JWTPayload {
  id: string
  email: string
  ad: string
  soyad: string
  rol: string
}

/**
 * JWT Token oluştur
 */
export async function signToken(payload: JWTPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || '7d')
    .sign(key)
}

/**
 * JWT Token doğrula
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, key)
    return payload as unknown as JWTPayload
  } catch (error) {
    return null
  }
}

/**
 * Cookie'den token al
 */
export async function getTokenFromCookie(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get('token')?.value
}

/**
 * Kullanıcı oturumunu kontrol et
 */
export async function getCurrentUser(): Promise<JWTPayload | null> {
  const token = await getTokenFromCookie()
  if (!token) return null
  return await verifyToken(token)
}

/**
 * Şifre hash'le (bcryptjs)
 */
export async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import('bcryptjs')
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '10')
  return await bcrypt.hash(password, saltRounds)
}

/**
 * Şifre doğrula (bcryptjs)
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  const bcrypt = await import('bcryptjs')
  return await bcrypt.compare(password, hashedPassword)
}
