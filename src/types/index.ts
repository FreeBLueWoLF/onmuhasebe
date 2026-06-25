/**
 * TurkRenk ERP - TypeScript Types
 * Ortak tip tanımlamaları
 */

// ============================================
// ENUMS (Prisma enum'larının TS karşılıkları)
// ============================================

export type Role = 'ADMIN' | 'KULLANICI' | 'MUHASEBE' | 'SATIS' | 'DEPO' | 'YONETICI'
export type Durum = 'AKTIF' | 'PASIF' | 'SILINMIS'
export type CariTur = 'MUSTERI' | 'TEDARIKCI' | 'ALT_YUKLENICI'
export type OdemeAliskanligi = 'PESIN' | 'KISMI' | 'TAKSITLI'
export type IslemTuru = 'SATIS' | 'TAHSILAT' | 'ODEME' | 'CEK' | 'SENET' | 'IADE' | 'AVANS' | 'MAAS' | 'FATURA' | 'SIPARIS'
export type StokGrup = 'KOMBI' | 'MEKANIK' | 'DOGALGAZ' | 'SERVIS' | 'ELEKTRIK' | 'DIGER'
export type StokIslem = 'GIRIS' | 'CIKIS' | 'SAYIM' | 'TRANSFER' | 'FIRE'
export type SgkDurum = 'AKTIF' | 'MALUL' | 'EMEKLI' | 'ISTEN_AYRILDI'
export type KasaTuru = 'NAKIT' | 'POS' | 'HAVALE' | 'BANKA' | 'CEK' | 'SENET' | 'KREDI_KARTI'
export type IslemTuru2 = 'GELIR' | 'GIDER'
export type ProjeTur = 'INSAAT' | 'MEKANIK' | 'DOGALGAZ' | 'ELEKTRIK' | 'TAAHHUT'
export type ProjeDurum = 'HAZIRLIK' | 'DEVAM' | 'DURAKLATILDI' | 'TAMAMLANDI' | 'IPTAL'
export type SiparisDurum = 'TASLAK' | 'ONAY_BEKLENIYOR' | 'ONAYLANDI' | 'REDDEDILDI' | 'ISLEME_ALINDI' | 'SEVK_EDILDI' | 'TAMAMLANDI'
export type FaturaTuru = 'SATIS' | 'ALIS' | 'IADE' | 'AVANS'
export type CekSenetDurumu = 'PORTFOYDE' | 'TAHSIL_EDILDI' | 'TAHSIL_BEKLENIYOR' | 'PROTESTO' | 'IBRAZE' | 'ODENDI'

// ============================================
// USER & AUTH
// ============================================

export interface User {
  id: string
  email: string
  ad: string
  soyad: string
  rol: Role
  durum: Durum
  sonGiris?: Date
  avatar?: string
  telefon?: string
  createdAt: Date
  updatedAt: Date
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface Session {
  user: User
  token: string
  expiresAt: Date
}

// ============================================
// CARİ
// ============================================

export interface CariKart {
  id: string
  kod: string
  ad: string
  tur: CariTur
  vergiDairesi?: string
  vergiNo?: string
  tckn?: string
  telefon?: string
  telefon2?: string
  email?: string
  webSitesi?: string
  adres?: string
  il?: string
  ilce?: string
  limit: number
  acilisBakiye: number
  bakiye: number
  riskSkoru: number
  odemeAliskanligi: OdemeAliskanligi
  odemeGunleri: number
  durum: Durum
  createdAt: Date
  updatedAt: Date
}

export interface CariHareket {
  id: string
  cariId: string
  tarih: Date
  vadeTarihi?: Date
  islemTuru: IslemTuru
  borc: number
  alacak: number
  bakiye: number
  aciklama?: string
  evrakNo?: string
  olusturan: string
  createdAt: Date
}

export interface CariEkstre {
  cari: CariKart
  hareketler: CariHareket[]
  baslangicBakiye: number
  bitisBakiye: number
  toplamBorc: number
  toplamAlacak: number
}

// ============================================
// STOK
// ============================================

export interface StokKart {
  id: string
  kod: string
  ad: string
  grup: StokGrup
  altGrup?: string
  birim: string
  barkod?: string
  marka?: string
  model?: string
  alisFiyat: number
  satisFiyat: number
  kdvOran: number
  mevcutStok: number
  kritikStok: number
  maxStok: number
  durum: Durum
  createdAt: Date
  updatedAt: Date
}

export interface StokHareket {
  id: string
  stokId: string
  tarih: Date
  saat: string
  islemTuru: StokIslem
  miktar: number
  birimFiyat: number
  toplamTutar: number
  depo: string
  aciklama?: string
  evrakNo?: string
  olusturan: string
  createdAt: Date
}

// ============================================
// FINANS
// ============================================

export interface KasaHareket {
  id: string
  kasaTuru: KasaTuru
  tarih: Date
  saat: string
  islemTuru: IslemTuru2
  tutar: number
  aciklama?: string
  evrakNo?: string
  cariId?: string
  projeId?: string
  kategori?: string
  olusturan: string
  createdAt: Date
}

export interface BankaHesap {
  id: string
  kod: string
  bankaAdi: string
  subeAdi: string
  hesapNo: string
  iban: string
  hesapAdi: string
  paraBirimi: string
  bakiye: number
  limit: number
  durum: Durum
  createdAt: Date
  updatedAt: Date
}

export interface CekSenet {
  id: string
  belgeNo: string
  tur: 'CEK' | 'SENET'
  cariId: string
  tutar: number
  vadeTarihi: Date
  duzenlemeTarihi: Date
  durum: CekSenetDurumu
  portfoyDurumu: 'ALACAK' | 'BORC'
  aciklama?: string
  createdAt: Date
  updatedAt: Date
}

// ============================================
// PERSONEL
// ============================================

export interface Personel {
  id: string
  sicilNo: string
  tc: string
  ad: string
  soyad: string
  telefon?: string
  email?: string
  departman?: string
  pozisyon?: string
  iseGiris: Date
  istenCikis?: Date
  sgkNo?: string
  sgkDurum: SgkDurum
  brutMaas: number
  netMaas: number
  durum: Durum
  createdAt: Date
  updatedAt: Date
}

export interface Bordro {
  id: string
  personelId: string
  donem: string
  yil: number
  ay: number
  brut: number
  sgkIsci: number
  sgkIsveren: number
  gelirVergisi: number
  damgaVergisi: number
  avansKesinti: number
  net: number
  odendi: boolean
  createdAt: Date
}

// ============================================
// PROJE
// ============================================

export interface Proje {
  id: string
  projeNo: string
  ad: string
  musteriId: string
  ihaleBedeli: number
  butce: number
  baslangic: Date
  bitis?: Date
  yonetici: string
  tur: ProjeTur
  durum: ProjeDurum
  yuzde: number
  createdAt: Date
  updatedAt: Date
}

export interface ProjeMaliyet {
  id: string
  projeId: string
  tarih: Date
  tur: string
  aciklama: string
  tutar: number
  createdAt: Date
}

export interface ProjeGelir {
  id: string
  projeId: string
  tarih: Date
  aciklama: string
  tutar: number
  odendiMi: boolean
  createdAt: Date
}

// ============================================
// DASHBOARD & RAPORLAMA
// ============================================

export interface DashboardKPI {
  toplamCari: number
  aktifCari: number
  toplamStok: number
  kritikStok: number
  gunlukKasa: number
  gunlukSatis: number
  bekleyenTahsilat: number
  vadesiGecen: number
  acikProjeler: number
  personelSayisi: number
}

export interface ChartData {
  label: string
  value: number
  [key: string]: string | number
}

// ============================================
// ORTAK
// ============================================

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasMore: boolean
}

export interface APIResponse<T> {
  success: boolean
  message?: string
  data: T
  pagination?: PaginationMeta
  errors?: Array<{ field: string; message: string }>
}
