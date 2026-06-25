/**
 * Cari Ekstre PDF API Endpoint
 * GET /api/cari/[id]/ekstre - PDF ekstre oluştur
 */

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { successResponse, errorResponse, notFoundResponse } from '@/lib/api-response'
import { formatTL, formatDate } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

// ============================================
// GET - Cari Ekstre (PDF için HTML)
// ============================================
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    
    // Kullanıcı kontrolü
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Yetkisiz erişim', null).then(r => new Response(r.body, { status: 401 }))
    }
    
    // Query parametreleri
    const searchParams = request.nextUrl.searchParams
    const baslangic = searchParams.get('baslangic')
    const bitis = searchParams.get('bitis')
    const format = searchParams.get('format') || 'html' // html, json
    
    // Cari kartı getir
    const cari = await prisma.cariKart.findUnique({
      where: { id },
      include: {
        hareketler: {
          where: {
            tarih: {
              gte: baslangic ? new Date(baslangic) : undefined,
              lte: bitis ? new Date(bitis) : undefined,
            },
          },
          orderBy: { tarih: 'asc' },
        },
      },
    })
    
    if (!cari) {
      return notFoundResponse('Cari kart bulunamadı')
    }
    
    // Hareketleri filtrele
    let hareketler = cari.hareketler
    
    if (baslangic) {
      hareketler = hareketler.filter(h => new Date(h.tarih) >= new Date(baslangic))
    }
    if (bitis) {
      hareketler = hareketler.filter(h => new Date(h.tarih) <= new Date(bitis))
    }
    
    // Özet hesaplamalar
    const baslangicBakiye = cari.acilisBakiye
    const toplamBorc = hareketler.reduce((sum, h) => sum + Number(h.borc), 0)
    const toplamAlacak = hareketler.reduce((sum, h) => sum + Number(h.alacak), 0)
    const bitisBakiye = baslangicBakiye + toplamBorc - toplamAlacak
    
    const ekstreData = {
      cari: {
        kod: cari.kod,
        ad: cari.ad,
        tur: cari.tur,
        vergiNo: cari.vergiNo,
        vergiDairesi: cari.vergiDairesi,
        telefon: cari.telefon,
        email: cari.email,
        adres: cari.adres,
      },
      donem: {
        baslangic: baslangic ? formatDate(baslangic) : 'Tüm Zamanlar',
        bitis: bitis ? formatDate(bitis) : 'Bugün',
      },
      ozet: {
        baslangicBakiye,
        toplamBorc,
        toplamAlacak,
        bitisBakiye,
      },
      hareketler: hareketler.map(h => ({
        tarih: formatDate(h.tarih),
        vadeTarihi: h.vadeTarihi ? formatDate(h.vadeTarihi) : '-',
        islemTuru: h.islemTuru,
        evrakNo: h.evrakNo || '-',
        aciklama: h.aciklama || '-',
        borc: Number(h.borc),
        alacak: Number(h.alacak),
        bakiye: Number(h.bakiye),
      })),
    }
    
    // JSON formatında döndür
    if (format === 'json') {
      return successResponse(ekstreData)
    }
    
    // HTML formatında döndür (PDF için)
    const html = generateEkstreHTML(ekstreData)
    
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    })
    
  } catch (error) {
    console.error('Cari ekstre error:', error)
    return errorResponse('Bir hata oluştu', error)
  }
}

// ============================================
// Helper: Ekstre HTML Oluştur
// ============================================
function generateEkstreHTML(data: any): string {
  return `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cari Ekstre - ${data.cari.ad}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; background: #f5f5f5; }
    .container { max-width: 900px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 20px; margin-bottom: 20px; }
    .header h1 { color: #1e40af; font-size: 24px; margin-bottom: 5px; }
    .header p { color: #6b7280; font-size: 14px; }
    .info-section { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
    .info-box { background: #f9fafb; padding: 15px; border-radius: 6px; }
    .info-box h3 { color: #374151; font-size: 14px; margin-bottom: 10px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; }
    .info-box p { color: #6b7280; font-size: 13px; margin: 3px 0; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
    .summary-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px; border-radius: 6px; text-align: center; }
    .summary-card.blue { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); }
    .summary-card.green { background: linear-gradient(135deg, #10b981 0%, #047857 100%); }
    .summary-card.red { background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%); }
    .summary-card label { font-size: 12px; opacity: 0.9; display: block; margin-bottom: 5px; }
    .summary-card .value { font-size: 18px; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th { background: #1e40af; color: white; padding: 12px 8px; text-align: left; font-size: 13px; font-weight: 600; }
    td { padding: 10px 8px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
    tr:nth-child(even) { background: #f9fafb; }
    tr:hover { background: #f3f4f6; }
    .borc { color: #dc2626; font-weight: 600; }
    .alacak { color: #16a34a; font-weight: 600; }
    .footer { margin-top: 30px; padding-top: 20px; border-top: 2px solid #e5e7eb; text-align: center; color: #9ca3af; font-size: 12px; }
    @media print {
      body { background: white; padding: 0; }
      .container { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>CARİ HESAP EKSTRESİ</h1>
      <p>${data.donem.baslangic} - ${data.donem.bitis}</p>
    </div>
    
    <div class="info-section">
      <div class="info-box">
        <h3>Cari Bilgileri</h3>
        <p><strong>Kod:</strong> ${data.cari.kod}</p>
        <p><strong>Ad:</strong> ${data.cari.ad}</p>
        <p><strong>Tür:</strong> ${data.cari.tur}</p>
        <p><strong>Vergi No:</strong> ${data.cari.vergiNo || '-'}</p>
        <p><strong>Vergi Dairesi:</strong> ${data.cari.vergiDairesi || '-'}</p>
      </div>
      <div class="info-box">
        <h3>İletişim</h3>
        <p><strong>Telefon:</strong> ${data.cari.telefon || '-'}</p>
        <p><strong>E-posta:</strong> ${data.cari.email || '-'}</p>
        <p><strong>Adres:</strong> ${data.cari.adres || '-'}</p>
      </div>
    </div>
    
    <div class="summary">
      <div class="summary-card">
        <label>Başlangıç Bakiyesi</label>
        <div class="value">${formatTL(data.ozet.baslangicBakiye)}</div>
      </div>
      <div class="summary-card blue">
        <label>Toplam Borç</label>
        <div class="value">${formatTL(data.ozet.toplamBorc)}</div>
      </div>
      <div class="summary-card green">
        <label>Toplam Alacak</label>
        <div class="value">${formatTL(data.ozet.toplamAlacak)}</div>
      </div>
      <div class="summary-card red">
        <label>Bitiş Bakiyesi</label>
        <div class="value">${formatTL(data.ozet.bitisBakiye)}</div>
      </div>
    </div>
    
    <table>
      <thead>
        <tr>
          <th>Tarih</th>
          <th>Vade</th>
          <th>İşlem Türü</th>
          <th>Evrak No</th>
          <th>Açıklama</th>
          <th style="text-align: right;">Borç</th>
          <th style="text-align: right;">Alacak</th>
          <th style="text-align: right;">Bakiye</th>
        </tr>
      </thead>
      <tbody>
        ${data.hareketler.map((h: any) => `
          <tr>
            <td>${h.tarih}</td>
            <td>${h.vadeTarihi}</td>
            <td>${h.islemTuru}</td>
            <td>${h.evrakNo}</td>
            <td>${h.aciklama}</td>
            <td class="borc" style="text-align: right;">${h.borc > 0 ? formatTL(h.borc) : '-'}</td>
            <td class="alacak" style="text-align: right;">${h.alacak > 0 ? formatTL(h.alacak) : '-'}</td>
            <td style="text-align: right; font-weight: 600;">${formatTL(h.bakiye)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    
    <div class="footer">
      <p>Bu belge elektronik ortamda oluşturulmuştur.</p>
      <p>Oluşturma Tarihi: ${formatDate(new Date())}</p>
    </div>
  </div>
</body>
</html>
  `
}
