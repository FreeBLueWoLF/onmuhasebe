/**
 * Login API Endpoint
 * POST /api/auth/login
 */

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, signToken } from '@/lib/auth'
import { loginSchema } from '@/lib/validations'
import { successResponse, errorResponse, badRequestResponse } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    // Request body'yi parse et
    const body = await request.json()
    
    // Validasyon
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      return badRequestResponse('Geçersiz veri', validation.error.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message
      })))
    }
    
    const { email, password } = validation.data
    
    // Kullanıcıyı bul
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })
    
    if (!user) {
      return errorResponse('E-posta veya şifre hatalı')
    }
    
    // Şifreyi doğrula
    const isValid = await verifyPassword(password, user.password)
    if (!isValid) {
      return errorResponse('E-posta veya şifre hatalı')
    }
    
    // Kullanıcı durumunu kontrol et
    if (user.durum !== 'AKTIF') {
      return errorResponse('Hesabınız aktif değil')
    }
    
    // JWT token oluştur
    const token = await signToken({
      id: user.id,
      email: user.email,
      ad: user.ad,
      soyad: user.soyad,
      rol: user.rol,
    })
    
    // Son giriş tarihini güncelle
    await prisma.user.update({
      where: { id: user.id },
      data: { sonGiris: new Date() },
    })
    
    // Log kaydı oluştur
    await prisma.log.create({
      data: {
        userId: user.id,
        islem: 'LOGIN',
        aciklama: `Kullanıcı giriş yaptı: ${user.email}`,
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })
    
    // Başarılı yanıt
    return successResponse({
      token,
      user: {
        id: user.id,
        email: user.email,
        ad: user.ad,
        soyad: user.soyad,
        rol: user.rol,
        avatar: user.avatar,
        telefon: user.telefon,
      },
    }, 'Giriş başarılı')
    
  } catch (error) {
    console.error('Login error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}
