/**
 * Cari Hareket API Endpoint
 * GET /api/cari/[id]/hareketler - Hareket listesi
 */

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from '@/lib/api-response'

interface RouteParams {
  params: Promise<{ id: string }>
}

// ============================================
// GET - Cari Hareket Listesi
// ============================================
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    
    // Kullanıcı kontrolü
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Yetkisiz erişim', null).then(r => new Response(r.body, { status: 401 }))
    }
    
    // Cari kart var mı kontrol et
    const cari = await prisma.cariKart.findUnique({ where: { id } })
    if (!cari) {
      return errorResponse('Cari kart bulunamadı').then(r => new Response(r.body, { status: 404 }))
    }
    
    // Query parametreleri
    const searchParams = request.nextUrl.searchParams
    const { page, limit, search, sortBy, sortOrder } = getPaginationParams(searchParams)
    
    // Filtreler
    const baslangic = searchParams.get('baslangic')
    const bitis = searchParams.get('bitis')
    const islemTuru = searchParams.get('islemTuru') as any || undefined
    
    // Where koşulu
    const where: any = { cariId: id }
    
    // Tarih aralığı
    if (baslangic || bitis) {
      where.tarih = {}
      if (baslangic) where.tarih.gte = new Date(baslangic)
      if (bitis) where.tarih.lte = new Date(bitis)
    }
    
    // İşlem türü
    if (islemTuru) {
      where.islemTuru = islemTuru
    }
    
    // Arama
    if (search) {
      where.OR = [
        { aciklama: { contains: search, mode: 'insensitive' } },
        { evrakNo: { contains: search, mode: 'insensitive' } },
      ]
    }
    
    // Toplam kayıt sayısı
    const total = await prisma.cariHareket.count({ where })
    
    // Hareketleri getir
    const hareketler = await prisma.cariHareket.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: sortOrder || 'desc' },
      include: {
        cari: {
          select: {
            ad: true,
            kod: true,
          }
        }
      },
    })
    
    // Bakiye hesaplama
    let runningBalance = cari.acilisBakiye
    
    // Ters sırada sırala (eskiden yeniye) bakiye hesaplamak için
    const sortedHareketler = [...hareketler].sort((a, b) => 
      new Date(a.tarih).getTime() - new Date(b.tarih).getTime()
    )
    
    const hareketlerWithBalance = sortedHareketler.map(h => {
      runningBalance += h.borc - h.alacak
      return {
        ...h,
        calculatedBakiye: runningBalance,
      }
    })
    
    // Orijinal sıraya geri döndür
    const result = hareketlerWithBalance.sort((a, b) => 
      sortOrder === 'asc' 
        ? new Date(a.tarih).getTime() - new Date(b.tarih).getTime()
        : new Date(b.tarih).getTime() - new Date(a.tarih).getTime()
    )
    
    // Özet bilgiler
    const ozet = {
      toplamBorc: hareketler.reduce((sum, h) => sum + Number(h.borc), 0),
      toplamAlacak: hareketler.reduce((sum, h) => sum + Number(h.alacak), 0),
      netBakiye: cari.bakiye,
      baslangicBakiye: cari.acilisBakiye,
    }
    
    return paginatedResponse(
      result, 
      total, 
      { page, limit, search, sortBy, sortOrder }
    ).then(res => {
      const json = res.json as any
      return Response.json({
        success: true,
        data: json().data,
        pagination: json().pagination,
        ozet,
        cari: {
          kod: cari.kod,
          ad: cari.ad,
          tur: cari.tur,
          limit: cari.limit,
          mevcutLimit: cari.limit - Math.max(0, cari.bakiye),
        }
      })
    })
    
  } catch (error) {
    console.error('Cari hareket list error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}
