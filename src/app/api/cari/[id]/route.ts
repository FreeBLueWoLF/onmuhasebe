/**
 * Cari Detay API Endpoints
 * GET /api/cari/[id] - Tek kayıt
 * PUT /api/cari/[id] - Güncelle
 * DELETE /api/cari/[id] - Sil (soft delete)
 */

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { cariUpdateSchema } from '@/lib/validations'
import { successResponse, errorResponse, badRequestResponse, notFoundResponse } from '@/lib/api-response'

interface RouteParams {
  params: Promise<{ id: string }>
}

// ============================================
// GET - Tek Cari Kart
// ============================================
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    
    // Kullanıcı kontrolü
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Yetkisiz erişim', null).then(r => new Response(r.body, { status: 401 }))
    }
    
    // Cari kartı getir
    const cari = await prisma.cariKart.findUnique({
      where: { id },
      include: {
        hareketler: {
          take: 50,
          orderBy: { tarih: 'desc' },
        },
        _count: {
          select: { 
            hareketler: true,
            siparisler: true,
            faturalar: true,
          }
        }
      },
    })
    
    if (!cari) {
      return notFoundResponse('Cari kart bulunamadı')
    }
    
    // Risk skoru hesapla
    const riskSkoru = await calculateRiskScore(cari.id)
    
    return successResponse({
      ...cari,
      riskSkoru,
    })
    
  } catch (error) {
    console.error('Cari detail error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}

// ============================================
// PUT - Cari Güncelle
// ============================================
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    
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
    const validation = cariUpdateSchema.safeParse(body)
    if (!validation.success) {
      return badRequestResponse('Geçersiz veri', validation.error.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message
      })))
    }
    
    const data = validation.data
    
    // Cari var mı kontrol et
    const existing = await prisma.cariKart.findUnique({ where: { id } })
    if (!existing) {
      return notFoundResponse('Cari kart bulunamadı')
    }
    
    // Transaction ile güncelleme
    const result = await prisma.$transaction(async (tx) => {
      // Cari kartı güncelle
      const updated = await tx.cariKart.update({
        where: { id },
        data,
      })
      
      // Log kaydı
      await tx.log.create({
        data: {
          userId: user.id,
          islem: 'CARI_UPDATE',
          aciklama: `Cari kart güncellendi: ${updated.ad} (${updated.kod})`,
          ip: request.headers.get('x-forwarded-for') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
        },
      })
      
      return updated
    })
    
    return successResponse(result, 'Cari kart başarıyla güncellendi')
    
  } catch (error) {
    console.error('Cari update error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}

// ============================================
// DELETE - Cari Sil (Soft Delete)
// ============================================
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    
    // Kullanıcı kontrolü
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Yetkisiz erişim', null).then(r => new Response(r.body, { status: 401 }))
    }

    // Yetki kontrolü (sadece admin silebilir)
    if (user.rol !== 'ADMIN') {
      return errorResponse('Bu işlem için yetkiniz yok').then(r => new Response(r.body, { status: 403 }))
    }
    
    // Cari var mı kontrol et
    const existing = await prisma.cariKart.findUnique({ 
      where: { id },
      include: {
        _count: {
          select: {
            hareketler: true,
            siparisler: true,
            faturalar: true,
          }
        }
      }
    })
    
    if (!existing) {
      return notFoundResponse('Cari kart bulunamadı')
    }
    
    // Hareketi var mı kontrol et
    if (existing._count.hareketler > 0 || existing._count.siparisler > 0 || existing._count.faturalar > 0) {
      return badRequestResponse('Bu cari kartına ait hareketler var. Silinemez.')
    }
    
    // Soft delete
    const result = await prisma.cariKart.update({
      where: { id },
      data: { durum: 'SILINMIS' },
    })
    
    // Log kaydı
    await prisma.log.create({
      data: {
        userId: user.id,
        islem: 'CARI_DELETE',
        aciklama: `Cari kart silindi: ${existing.ad} (${existing.kod})`,
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })
    
    return successResponse(result, 'Cari kart başarıyla silindi')
    
  } catch (error) {
    console.error('Cari delete error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}

// ============================================
// Helper: Risk Skoru Hesaplama
// ============================================
async function calculateRiskScore(cariId: string): Promise<number> {
  const now = new Date()
  
  // Son 90 gün hareketleri al
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
  
  const hareketler = await prisma.cariHareket.findMany({
    where: {
      cariId,
      tarih: { gte: ninetyDaysAgo },
    },
    orderBy: { tarih: 'desc' },
  })
  
  let riskSkoru = 0
  
  // Ödeme gecikme analizi (40%)
  const gecikenHareketler = hareketler.filter(h => 
    h.vadeTarihi && new Date(h.vadeTarihi) < now && h.borc > h.alacak
  )
  
  if (gecikenHareketler.length > 0) {
    const maxGecikme = Math.max(...gecikenHareketler.map(h => 
      Math.floor((now.getTime() - new Date(h.vadeTarihi!).getTime()) / (1000 * 60 * 60 * 24))
    ))
    
    // Gecikme günü bazlı skor
    if (maxGecikme > 30) riskSkoru += 40
    else if (maxGecikme > 15) riskSkoru += 25
    else if (maxGecikme > 7) riskSkoru += 15
    else riskSkoru += 5
  }
  
  // Borç yaşı analizi (30%)
  const eskiBorclar = hareketler.filter(h => 
    h.tarih < new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000) && h.borc > 0
  )
  
  if (eskiBorclar.length > 0) {
    riskSkoru += 30
  }
  
  // Çek/Senet protesto (20%)
  const cekSenetProtesto = await prisma.cekSenet.count({
    where: {
      cariId,
      durum: 'PROTESTO',
    },
  })
  
  if (cekSenetProtesto > 0) {
    riskSkoru += Math.min(20, cekSenetProtesto * 10)
  }
  
  // Limit kullanım oranı (10%)
  const cari = await prisma.cariKart.findUnique({ where: { id: cariId } })
  if (cari && cari.limit > 0) {
    const limitKullanim = (Math.abs(cari.bakiye) / cari.limit) * 100
    if (limitKullanim > 90) riskSkoru += 10
    else if (limitKullanim > 70) riskSkoru += 5
  }
  
  return Math.min(100, riskSkoru)
}
