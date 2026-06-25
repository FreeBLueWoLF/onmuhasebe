/**
 * Dashboard KPI API Endpoint
 * GET /api/dashboard - Ana sayfa istatistikleri
 */

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/api-response'

// ============================================
// GET - Dashboard KPI Verileri
// ============================================
export async function GET(request: NextRequest) {
  try {
    // Kullanıcı kontrolü
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Yetkisiz erişim', null).then(r => new Response(r.body, { status: 401 }))
    }
    
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    
    // Parallel queries for performance
    const [
      toplamCari,
      aktifCari,
      toplamStok,
      kritikStok,
      gunlukKasa,
      aylikSatis,
      bekleyenTahsilat,
      vadesiGecen,
      acikProjeler,
      personelSayisi,
      cekSenetVade,
      faturaToplam,
    ] = await Promise.all([
      // Toplam Cari
      prisma.cariKart.count({
        where: { durum: 'AKTIF' },
      }),
      
      // Aktif Cari (hareketi olan)
      prisma.cariKart.count({
        where: {
          durum: 'AKTIF',
          hareketler: {
            some: {},
          },
        },
      }),
      
      // Toplam Stok Değeri
      prisma.stokKart.aggregate({
        where: { durum: 'AKTIF' },
        _sum: {
          mevcutStok: true,
        },
      }),
      
      // Kritik Stok Sayısı
      prisma.stokKart.count({
        where: {
          durum: 'AKTIF',
          mevcutStok: {
            lte: prisma.stokKart.fields.kritikStok,
          },
        },
      }),
      
      // Günlük Kasa Hareketi (Bugün)
      prisma.kasaHareket.aggregate({
        where: {
          tarih: { gte: today },
        },
        _sum: {
          tutar: true,
        },
      }),
      
      // Aylık Satış (Bu ayki siparişler)
      prisma.siparis.aggregate({
        where: {
          createdAt: { gte: monthStart },
          durum: { in: ['ONAYLANDI', 'SEVK_EDILDI', 'TAMAMLANDI'] },
        },
        _sum: {
          toplamTutar: true,
        },
      }),
      
      // Bekleyen Tahsilat (Vadesi gelmemiş cari borçlar)
      prisma.cariHareket.aggregate({
        where: {
          vadeTarihi: { gte: now },
          borc: { gt: 0 },
        },
        _sum: {
          borc: true,
        },
      }),
      
      // Vadesi Geçen (90 gün içinde vadesi geçen)
      prisma.cariHareket.count({
        where: {
          vadeTarihi: {
            lt: now,
            gte: ninetyDaysAgo,
          },
          borc: { gt: 0 },
        },
      }),
      
      // Açık Projeler
      prisma.proje.count({
        where: {
          durum: { in: ['HAZIRLIK', 'DEVAM'] },
        },
      }),
      
      // Personel Sayısı
      prisma.personel.count({
        where: {
          durum: 'AKTIF',
          istenCikis: null,
        },
      }),
      
      // Çek/Senet Vadesi Gelenler (7 gün içinde)
      prisma.cekSenet.count({
        where: {
          vadeTarihi: {
            lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
            gte: now,
          },
          durum: { not: 'TAHSIL_EDILDI' },
        },
      }),
      
      // Fatura Toplamı (Bu ay)
      prisma.fatura.aggregate({
        where: {
          createdAt: { gte: monthStart },
        },
        _sum: {
          netTutar: true,
        },
      }),
    ])
    
    // Son 7 günlük satış grafiği
    const son7GunSatis = await prisma.$queryRaw`
      SELECT 
        DATE("createdAt") as tarih,
        SUM("toplamTutar") as toplam
      FROM "Siparis"
      WHERE "createdAt" >= NOW() - INTERVAL '7 days'
        AND "durum" IN ('ONAYLANDI', 'SEVK_EDILDI', 'TAMAMLANDI')
      GROUP BY DATE("createdAt")
      ORDER BY tarih ASC
    `
    
    // Cari tür dağılımı
    const cariDagilim = await prisma.cariKart.groupBy({
      by: ['tur'],
      where: { durum: 'AKTIF' },
      _count: { id: true },
    })
    
    // Stok grup dağılımı
    const stokDagilim = await prisma.stokKart.groupBy({
      by: ['grup'],
      where: { durum: 'AKTIF' },
      _count: { id: true },
      _sum: { mevcutStok: true },
    })
    
    // En çok hareketli cariler (top 5)
    const enCokHareketliCariler = await prisma.cariHareket.groupBy({
      by: ['cariId'],
      where: {
        tarih: { gte: monthStart },
      },
      _count: { id: true },
      orderBy: {
        _count: { id: 'desc' },
      },
      take: 5,
    })
    
    const enCokHareketliCarilerWithDetails = await Promise.all(
      enCokHareketliCariler.map(async (item) => {
        const cari = await prisma.cariKart.findUnique({
          where: { id: item.cariId },
          select: { ad: true, kod: true, bakiye: true },
        })
        return {
          cariId: item.cariId,
          hareketSayisi: item._count.id,
          ...cari,
        }
      })
    )
    
    // Son işlemler (log)
    const sonIslemler = await prisma.log.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            ad: true,
            soyad: true,
            email: true,
          },
        },
      },
    })
    
    // KPI verilerini döndür
    return successResponse({
      kpi: {
        toplamCari,
        aktifCari,
        toplamStokDegeri: Number(toplamStok._sum.mevcutStok || 0),
        kritikStokSayisi: kritikStok,
        gunlukKasa: Number(gunlukKasa._sum.tutar || 0),
        aylikSatis: Number(aylikSatis._sum.toplamTutar || 0),
        bekleyenTahsilat: Number(bekleyenTahsilat._sum.borc || 0),
        vadesiGecenSayi: vadesiGecen,
        acikProjeler,
        personelSayisi,
        yaklasanCekSenet: cekSenetVade,
        aylıkFaturaToplami: Number(faturaToplam._sum.netTutar || 0),
      },
      grafikler: {
        son7GunSatis: son7GunSatis.map((s: any) => ({
          tarih: new Date(s.tarih).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
          toplam: Number(s.toplam || 0),
        })),
        cariDagilim: cariDagilim.map((d: any) => ({
          tur: d.tur,
          adet: d._count.id,
        })),
        stokDagilim: stokDagilim.map((d: any) => ({
          grup: d.grup,
          adet: d._count.id,
          stokMiktari: Number(d._sum.mevcutStok || 0),
        })),
      },
      listeler: {
        enCokHareketliCariler: enCokHareketliCarilerWithDetails,
        sonIslemler: sonIslemler.map((log) => ({
          id: log.id,
          islem: log.islem,
          aciklama: log.aciklama,
          kullanici: `${log.user.ad} ${log.user.soyad}`,
          tarih: log.createdAt,
        })),
      },
      guncellemeTarihi: now,
    })
    
  } catch (error) {
    console.error('Dashboard KPI error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}
