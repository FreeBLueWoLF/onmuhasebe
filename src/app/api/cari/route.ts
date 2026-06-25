/**
 * Cari API Endpoints
 * GET /api/cari - Liste
 * POST /api/cari - Yeni kayıt
 */

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { cariCreateSchema } from '@/lib/validations'
import { successResponse, errorResponse, badRequestResponse, paginatedResponse, getPaginationParams } from '@/lib/api-response'
import { generateCariCode } from '@/lib/utils'

// ============================================
// GET - Cari Listesi
// ============================================
export async function GET(request: NextRequest) {
  try {
    // Kullanıcı kontrolü
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Yetkisiz erişim', null).then(r => new Response(r.body, { status: 401 }))
    }

    // Query parametreleri
    const searchParams = request.nextUrl.searchParams
    const { page, limit, search, sortBy, sortOrder } = getPaginationParams(searchParams)
    
    // Filtreler
    const tur = searchParams.get('tur') as any || undefined
    const durum = searchParams.get('durum') as any || 'AKTIF'
    
    // Where koşulu
    const where: any = { durum }
    
    if (search) {
      where.OR = [
        { ad: { contains: search, mode: 'insensitive' } },
        { kod: { contains: search, mode: 'insensitive' } },
        { vergiNo: { contains: search, mode: 'insensitive' } },
        { telefon: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    }
    
    if (tur) {
      where.tur = tur
    }
    
    // Toplam kayıt sayısı
    const total = await prisma.cariKart.count({ where })
    
    // Kayıtları getir
    const cariler = await prisma.cariKart.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        _count: {
          select: { hareketler: true }
        }
      },
    })
    
    return paginatedResponse(cariler, total, { page, limit, search, sortBy, sortOrder })
    
  } catch (error) {
    console.error('Cari list error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}

// ============================================
// POST - Yeni Cari Kart
// ============================================
export async function POST(request: NextRequest) {
  try {
    // Kullanıcı kontrolü
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Yetkisiz erişim', null).then(r => new Response(r.body, { status: 401 }))
    }

    // Yetki kontrolü
    if (!['ADMIN', 'MUHASEBE', 'SATIS', 'YONETICI'].includes(user.rol)) {
      return errorResponse('Bu işlem için yetkiniz yok').then(r => new Response(r.body, { status: 403 }))
    }
    
    // Request body'yi parse et
    const body = await request.json()
    
    // Validasyon
    const validation = cariCreateSchema.safeParse(body)
    if (!validation.success) {
      return badRequestResponse('Geçersiz veri', validation.error.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message
      })))
    }
    
    const data = validation.data
    
    // Kod otomatik oluştur
    const kod = data.kod || generateCariCode()
    
    // Aynı kod var mı kontrol et
    const existing = await prisma.cariKart.findUnique({ where: { kod } })
    if (existing) {
      return badRequestResponse('Bu kodda bir cari zaten mevcut')
    }
    
    // Transaction ile kayıt
    const result = await prisma.$transaction(async (tx) => {
      // Cari kart oluştur
      const cari = await tx.cariKart.create({
        data: {
          ...data,
          kod,
          bakiye: data.acilisBakiye,
          riskSkoru: 0, // Başlangıçta risksiz
        },
      })
      
      // Açılış bakiyesi varsa hareket oluştur
      if (data.acilisBakiye !== 0) {
        await tx.cariHareket.create({
          data: {
            cariId: cari.id,
            tarih: new Date(),
            islemTuru: 'AVANS',
            borc: data.acilisBakiye > 0 ? data.acilisBakiye : 0,
            alacak: data.acilisBakiye < 0 ? Math.abs(data.acilisBakiye) : 0,
            bakiye: data.acilisBakiye,
            aciklama: 'Açılış bakiyesi',
            evrakNo: 'ACILIS-' + Date.now(),
            olusturan: user.email,
          },
        })
      }
      
      // Log kaydı
      await tx.log.create({
        data: {
          userId: user.id,
          islem: 'CARI_CREATE',
          aciklama: `Yeni cari kart oluşturuldu: ${cari.ad} (${cari.kod})`,
          ip: request.headers.get('x-forwarded-for') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
        },
      })
      
      return cari
    })
    
    return successResponse(result, 'Cari kart başarıyla oluşturuldu', { kod: result.kod })
    
  } catch (error) {
    console.error('Cari create error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}
