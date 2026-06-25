/**
 * Türkçe Validasyon Şemaları (Zod)
 * Form validasyonları için reusable şemalar
 */

import { z } from 'zod'

// ============================================
// ORTAK ALANLAR
// ============================================

export const telefonSchema = z.string()
  .regex(/^(\+90|0)?(5\d{2})\d{7}$/, 'Geçersiz telefon numarası')
  .optional()
  .or(z.literal(''))

export const vergiNoSchema = z.string()
  .regex(/^\d{10}$/, 'Vergi no 10 haneli olmalı')
  .optional()
  .or(z.literal(''))

export const tcknSchema = z.string()
  .regex(/^\d{11}$/, 'TC kimlik no 11 haneli olmalı')
  .optional()
  .or(z.literal(''))

export const emailSchema = z.string()
  .email('Geçersiz e-posta adresi')
  .optional()
  .or(z.literal(''))

export const decimalSchema = z.union([
  z.string().transform((val) => parseFloat(val.replace(',', '.'))),
  z.number(),
])

export const tarihSchema = z.string()
  .refine((val) => !isNaN(Date.parse(val)), 'Geçersiz tarih')

// ============================================
// CARİ KART VALIDASYON
// ============================================

export const cariCreateSchema = z.object({
  kod: z.string().optional(),
  ad: z.string().min(2, 'Ad en az 2 karakter olmalı'),
  tur: z.enum(['MUSTERI', 'TEDARIKCI', 'ALT_YUKLENICI']),
  vergiDairesi: z.string().optional(),
  vergiNo: vergiNoSchema,
  tckn: tcknSchema,
  telefon: telefonSchema,
  telefon2: telefonSchema,
  email: emailSchema,
  webSitesi: emailSchema,
  adres: z.string().optional(),
  il: z.string().optional(),
  ilce: z.string().optional(),
  limit: decimalSchema.default(0),
  acilisBakiye: decimalSchema.default(0),
  odemeAliskanligi: z.enum(['PESIN', 'KISMI', 'TAKSITLI']).default('TAKSITLI'),
  odemeGunleri: z.number().int().positive().default(30),
  notlar: z.string().optional(),
})

export const cariUpdateSchema = cariCreateSchema.partial()

// ============================================
// STOK KART VALIDASYON
// ============================================

export const stokCreateSchema = z.object({
  kod: z.string().optional(),
  ad: z.string().min(2, 'Ad en az 2 karakter olmalı'),
  grup: z.enum(['KOMBI', 'MEKANIK', 'DOGALGAZ', 'SERVIS', 'ELEKTRIK', 'DIGER']),
  altGrup: z.string().optional(),
  birim: z.string().default('ADET'),
  barkod: z.string().optional(),
  marka: z.string().optional(),
  model: z.string().optional(),
  aciklama: z.string().optional(),
  alisFiyat: decimalSchema.default(0),
  satisFiyat: decimalSchema.default(0),
  kdvOran: z.number().int().min(0).max(100).default(20),
  mevcutStok: decimalSchema.default(0),
  kritikStok: decimalSchema.default(0),
  maxStok: decimalSchema.default(0),
  depoYeri: z.string().optional(),
  rafNo: z.string().optional(),
  garantiSuresi: z.number().int().nonnegative().default(0),
  mensei: z.string().default('Türkiye'),
})

export const stokUpdateSchema = stokCreateSchema.partial()

// ============================================
// PERSONEL VALIDASYON
// ============================================

export const personelCreateSchema = z.object({
  sicilNo: z.string().min(1, 'Sicil no gerekli'),
  tc: tcknSchema.refine((val) => val && val.length === 11, 'TC kimlik no gerekli'),
  ad: z.string().min(2, 'Ad en az 2 karakter olmalı'),
  soyad: z.string().min(2, 'Soyad en az 2 karakter olmalı'),
  telefon: telefonSchema,
  email: emailSchema,
  adres: z.string().optional(),
  departman: z.string().optional(),
  pozisyon: z.string().optional(),
  iseGiris: tarihSchema,
  sgkNo: z.string().optional(),
  brutMaas: decimalSchema.default(0),
  bankaId: z.string().optional(),
  bankaHesapNo: z.string().optional(),
})

export const personelUpdateSchema = personelCreateSchema.partial()

// ============================================
// KASA HAREKET VALIDASYON
// ============================================

export const kasaCreateSchema = z.object({
  kasaTuru: z.enum(['NAKIT', 'POS', 'HAVALE', 'BANKA', 'CEK', 'SENET', 'KREDI_KARTI']),
  tarih: tarihSchema,
  islemTuru: z.enum(['GELIR', 'GIDER']),
  tutar: decimalSchema.positive('Tutar pozitif olmalı'),
  aciklama: z.string().optional(),
  evrakNo: z.string().optional(),
  cariId: z.string().optional(),
  projeId: z.string().optional(),
  kategori: z.string().optional(),
})

export const kasaUpdateSchema = kasaCreateSchema.partial()

// ============================================
// SİPARİŞ VALIDASYON
// ============================================

export const siparisCreateSchema = z.object({
  cariId: z.string().min(1, 'Müşteri seçilmeli'),
  vadeTarihi: tarihSchema.optional(),
  teslimTarihi: tarihSchema.optional(),
  durum: z.enum(['TASLAK', 'ONAY_BEKLENIYOR', 'ONAYLANDI', 'REDDEDILDI', 'ISLEME_ALINDI', 'SEVK_EDILDI', 'TAMAMLANDI']).default('TASLAK'),
  tipi: z.string().default('SATIS'),
  depo: z.string().default('ANA_DEPO'),
  aciklama: z.string().optional(),
  detaylar: z.array(z.object({
    stokId: z.string(),
    miktar: decimalSchema.positive(),
    birimFiyat: decimalSchema.positive(),
    kdvOran: z.number().int().min(0).max(100).default(20),
    iskontoOran: decimalSchema.default(0),
  })).min(1, 'En az bir ürün eklenmeli'),
})

export const siparisUpdateSchema = siparisCreateSchema.partial()

// ============================================
// FATURA VALIDASYON
// ============================================

export const faturaCreateSchema = z.object({
  cariId: z.string().min(1, 'Müşteri seçilmeli'),
  vadeTarihi: tarihSchema.optional(),
  tur: z.enum(['SATIS', 'ALIS', 'IADE', 'AVANS']),
  tipi: z.string().default('ELEKTRONIK'),
  aciklama: z.string().optional(),
  detaylar: z.array(z.object({
    stokId: z.string(),
    aciklama: z.string(),
    miktar: decimalSchema.positive(),
    birimFiyat: decimalSchema.positive(),
    kdvOran: z.number().int().min(0).max(100).default(20),
    iskontoOran: decimalSchema.default(0),
  })).min(1, 'En az bir satır eklenmeli'),
})

export const faturaUpdateSchema = faturaCreateSchema.partial()

// ============================================
// PROJE VALIDASYON
// ============================================

export const projeCreateSchema = z.object({
  projeNo: z.string().optional(),
  ad: z.string().min(2, 'Proje adı en az 2 karakter olmalı'),
  musteriId: z.string().min(1, 'Müşteri seçilmeli'),
  ihaleBedeli: decimalSchema.default(0),
  butce: decimalSchema.default(0),
  baslangic: tarihSchema,
  bitis: tarihSchema.optional(),
  yonetici: z.string().min(1, 'Proje yöneticisi gerekli'),
  tur: z.enum(['INSAAT', 'MEKANIK', 'DOGALGAZ', 'ELEKTRIK', 'TAAHHUT']),
  aciklama: z.string().optional(),
})

export const projeUpdateSchema = projeCreateSchema.partial()

// ============================================
// ÇEK/SENET VALIDASYON
// ============================================

export const cekSenetCreateSchema = z.object({
  belgeNo: z.string().min(1, 'Belge no gerekli'),
  tur: z.enum(['CEK', 'SENET']),
  cariId: z.string().min(1, 'Cari seçilmeli'),
  bankaId: z.string().optional(),
  tutar: decimalSchema.positive('Tutar pozitif olmalı'),
  duzenlemeTarihi: tarihSchema,
  vadeTarihi: tarihSchema.refine((val) => new Date(val) > new Date(), 'Vade tarihi bugünden sonra olmalı'),
  aciklama: z.string().optional(),
  portfoyDurumu: z.enum(['ALACAK', 'BORC']).default('ALACAK'),
})

export const cekSenetUpdateSchema = cekSenetCreateSchema.partial()

// ============================================
// LOGIN VALIDASYON
// ============================================

export const loginSchema = z.object({
  email: z.string().email('Geçersiz e-posta adresi'),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type CariCreateInput = z.infer<typeof cariCreateSchema>
export type StokCreateInput = z.infer<typeof stokCreateSchema>
export type PersonelCreateInput = z.infer<typeof personelCreateSchema>
export type KasaCreateInput = z.infer<typeof kasaCreateSchema>
export type SiparisCreateInput = z.infer<typeof siparisCreateSchema>
export type FaturaCreateInput = z.infer<typeof faturaCreateSchema>
export type ProjeCreateInput = z.infer<typeof projeCreateSchema>
export type CekSenetCreateInput = z.infer<typeof cekSenetCreateSchema>
