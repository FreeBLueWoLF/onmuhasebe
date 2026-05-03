# TurkRenk ERP v2.0 - Plugin Tabanlı Ön Muhasebe Sistemi

## 🚀 Genel Bakış

TurkRenk ERP v2.0, Türkiye'deki işletmeler için geliştirilmiş, **plugin tabanlı**, sınırsız genişletilebilir bir ön muhasebe sistemidir.

### Temel Özellikler

- ✅ **Plugin Mimarisi**: Her modül bağımsız paket (npm workspace)
- ✅ **API-First Design**: REST API + GraphQL endpoint
- ✅ **Event-Driven**: RabbitMQ / Redis Pub-Sub
- ✅ **Multi-Tenant**: Her firma ayrı schema/database
- ✅ **White-Label**: Logo, renk özelleştirme
- ✅ **Türkiye Uyumlu**: KDV, ÖTV, e-Fatura, e-Arşiv, GİB entegrasyonu

---

## 📦 Modüller

### Çekirdek Modüller (8 adet - Vazgeçilmez)

| Kod | Modül | Açıklama |
|-----|-------|----------|
| CORE-01 | AUTH | Login, JWT, OAuth2, SSO, 2FA, API Key |
| CORE-02 | ROL-YETKİ | Rol yönetimi, yetki matrisi, alan bazlı yetki |
| CORE-03 | FIRMA-TANIM | Firma bilgileri, şube, para birimi, KDV oranları |
| CORE-04 | LOGLAMA-AUDIT | İşlem logu, hata logu, güvenlik logu |
| CORE-05 | BILDIRIM | E-posta, SMS, Push, Webhook, Şablon |
| CORE-06 | DOSYA-YONETIM | Upload, storage, OCR, e-imza |
| CORE-07 | RAPOR-MOTOR | 50+ rapor, dashboard widget, export |
| CORE-08 | ENTEGRASYON-HUB | REST API, GraphQL, EDI, banka, e-devlet |

### İş Modülleri (30+ adet - Eklenebilir/Çıkarılabilir)

#### Muhasebe & Finans (10 modül)
- M01: CARI-YONETIM
- M02: KASA-BANKA
- M03: FATURA
- M04: GELIR-GIDER
- M05: SENET-CEK
- M06: AMORTISMAN
- M07: MALIYET-MUHASEBE
- M08: BÜTÇE-PLANLAMA
- M09: KONSOLIDE
- M10: E-DEFTER-E-LEDGER

#### Satış & Pazarlama (6 modül)
- M11: TEKLİF
- M12: SIPARIS
- M13: SATIS
- M14: PAZAR-YERI-ENTEGRASYON
- M15: CRM
- M16: MARKA-YONETIM

#### Operasyon & Üretim (8 modül)
- M17: STOK-YONETIM
- M18: URETIM-PLANLAMA
- M19: KALITE-KONTROL
- M20: BAKIM-ONARIM
- M21: TASIMA-LOJISTIK
- M22: SATIN-ALMA
- M23: ENVANTER-SAYIM
- M24: KONSINYE

#### İnsan Kaynakları (6 modül)
- M25: PERSONEL
- M26: BORDRO-MAAS
- M27: AVANS-IZIN
- M28: PERFORMANS
- M29: EĞITIM
- M30: İŞE-ALIM

---

## 🛠️ Teknoloji Yığını

### Frontend
- **Next.js 14** (App Router, Server Components)
- **TypeScript** (strict mode)
- **Tailwind CSS** + **shadcn/ui**
- **TanStack Query** (React Query)
- **Zustand** (Client state)
- **React Hook Form** + **Zod**
- **Recharts** (Grafikler)
- **html2pdf.js** + **xlsx** (Export)
- **date-fns** (Türkçe lokal)

### Backend
- **Next.js API Routes** (Route Handlers)
- **Prisma ORM** (Tip güvenli veritabanı)
- **PostgreSQL** (Supabase veya local)
- **Supabase Auth** (JWT, rol yönetimi)
- **bcryptjs** (Şifre hash)
- **jose** (JWT imzalama)
- **Redis** (Cache, pub-sub)

### DevOps
- **Vercel** (Frontend + API)
- **Supabase** (Veritabanı + Auth + Storage)
- **Docker** (Containerization)
- **GitHub Actions** (CI/CD)

---

## 📋 Kurulum

### Gereksinimler
- Node.js 18+
- PostgreSQL 15+
- Git

### Adımlar

```bash
# 1. Repo klonla
git clone https://github.com/turkrenk/erp-v2.git
cd erp-v2

# 2. Bağımlılıkları kur
npm install

# 3. .env.local dosyası oluştur
cp .env.example .env.local

# 4. Ortam değişkenlerini düzenle
# DATABASE_URL=postgresql://user:password@localhost:5432/turkrenk_erp
# NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
# JWT_SECRET=your-secret-key

# 5. Veritabanı migration
npx prisma migrate dev

# 6. Seed data yükle
npm run db:seed

# 7. Prisma client generate
npx prisma generate

# 8. Geliştirme sunucusu
npm run dev
```

Sunucu http://localhost:3000 adresinde çalışacaktır.

---

## 📁 Proje Yapısı

```
/workspace/
├── .env.example              # Ortam değişkenleri şablonu
├── README.md                 # Bu dosya
├── package.json              # Next.js yapılandırması
├── tsconfig.json             # TypeScript ayarları
├── tailwind.config.ts        # Tailwind CSS yapılandırması
├── next.config.mjs           # Next.js yapılandırması
├── prisma/
│   ├── schema.prisma         # Veritabanı şeması (60+ tablo)
│   └── seed.ts               # Demo veri scripti
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── (auth)/           # Login, register sayfaları
│   │   ├── (dashboard)/      # Ana uygulama sayfaları
│   │   │   ├── layout.tsx    # Sidebar + Header
│   │   │   ├── page.tsx      # Dashboard
│   │   │   ├── cari/         # Cari yönetimi
│   │   │   ├── stok/         # Stok yönetimi
│   │   │   ├── finans/       # Kasa/Banka
│   │   │   ├── personel/     # Personel yönetimi
│   │   │   ├── proje/        # Proje yönetimi
│   │   │   ├── raporlar/     # Raporlama
│   │   │   └── tanimlar/     # Sistem ayarları
│   │   └── api/              # API Routes
│   │       ├── auth/         # Login, register, refresh
│   │       ├── cari/         # CRUD endpoints
│   │       ├── stok/         # CRUD endpoints
│   │       ├── finans/       # Kasa, banka, çek/senet
│   │       ├── personel/     # CRUD, bordro
│   │       ├── proje/        # CRUD, maliyet, gelir
│   │       ├── raporlar/     # Rapor endpoints
│   │       └── odeme/        # PayTR entegrasyonu
│   ├── components/           # React bileşenleri
│   │   ├── ui/               # shadcn/ui bileşenleri
│   │   ├── layout/           # Sidebar, Header, Breadcrumb
│   │   ├── data-table/       # DataTable, Pagination
│   │   ├── forms/            # Form bileşenleri
│   │   ├── modals/           # Modal bileşenleri
│   │   └── dashboard/        # KPI cards, charts
│   ├── lib/                  # Yardımcı fonksiyonlar
│   │   ├── prisma.ts         # Prisma client singleton
│   │   ├── auth.ts           # JWT, bcrypt işlemleri
│   │   ├── validations.ts    # Zod şemaları
│   │   └── api-response.ts   # API yanıt helper'ları
│   ├── hooks/                # Custom React hooks
│   ├── stores/               # Zustand stores
│   └── types/                # TypeScript tipleri
└── public/                   # Statik dosyalar
```

---

## 🔐 Güvenlik

### Authentication
- JWT token (access + refresh)
- HttpOnly cookie (XSS koruması)
- CSRF token (form işlemleri)
- Rate limiting (5 deneme, 15 dk kilit)

### Authorization
- Middleware: jwtVerify + roleCheck
- API seviyesi: Her endpoint rol kontrolü
- UI seviyesi: Gizle/göster yetki bazlı
- Veri seviyesi: Row Level Security (RLS)

### Input Validation
- Zod schema (tüm API inputları)
- SQL injection: Prisma ORM (parametreli sorgu)
- XSS: React escape (otomatik), DOMPurify (HTML editor)
- File upload: Tip kontrolü, boyut limiti, virus scan

### Logging
- Tüm CRUD işlemleri log tablosuna
- IP adresi, user agent, timestamp
- Başarısız login denemeleri
- Şüpheli hareketler (anomaly detection)

---

## 📊 Veritabanı

### Ana Tablolar (60+)

| Tablo | Açıklama |
|-------|----------|
| User | Kullanıcılar, roller, yetkiler |
| Log | İşlem logları, audit trail |
| FirmaTanim | Firma bilgileri, şubeler |
| CariKart | Müşteri, tedarikçi kartları |
| CariHareket | Cari hesap hareketleri |
| StokKart | Ürün/hizmet kartları |
| StokHareket | Stok giriş/çıkış |
| Siparis | Satın alma/satış siparişleri |
| Fatura | Giden/gelen faturalar |
| KasaHareket | Kasa giriş/çıkış |
| BankaHesap | Banka hesapları |
| CekSenet | Çek ve senet portföyü |
| Personel | Personel kartları |
| Bordro | Maaş bordroları |
| Proje | Projeler, bütçe, maliyet |
| Avans | Personel avansları |
| Izin | Personel izinleri |
| Arac | Araç takibi |
| Teklif | Müşteri teklifleri |

### İlişkiler
- Foreign keys ile referans bütünlüğü
- Cascade delete (ilişkili kayıtlar silinir)
- Indexes (performans optimizasyonu)
- Full-text search (PostgreSQL)

---

## 🔌 Plugin Mimarisi

### Plugin Nasıl Eklenir?

1. **Yeni plugin dizini oluştur**
```bash
mkdir -p plugins/m-yeni-modul
```

2. **package.json oluştur**
```json
{
  "name": "@turkrenk/plugin-yeni-modul",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "types": "./src/types.ts",
  "peerDependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0"
  }
}
```

3. **Plugin manifestosu**
```typescript
// plugins/m-yeni-modul/src/manifest.ts
export const manifest = {
  id: 'm-yeni-modul',
  name: 'Yeni Modül',
  version: '1.0.0',
  description: 'Modül açıklaması',
  author: 'TurkRenk',
  coreVersion: '>=2.0.0',
  dependencies: ['CORE-01', 'CORE-02'], // Bağımlı çekirdek modüller
  routes: [
    { path: '/yeni-modul', component: './pages/list.tsx' },
    { path: '/yeni-modul/:id', component: './pages/detail.tsx' }
  ],
  apiRoutes: [
    { method: 'GET', path: '/api/yeni-modul', handler: './api/list.ts' },
    { method: 'POST', path: '/api/yeni-modul', handler: './api/create.ts' }
  ],
  permissions: [
    { code: 'YENI_MODUL_VIEW', name: 'Görüntüleme' },
    { code: 'YENI_MODUL_CREATE', name: 'Oluşturma' },
    { code: 'YENI_MODUL_UPDATE', name: 'Güncelleme' },
    { code: 'YENI_MODUL_DELETE', name: 'Silme' }
  ]
}
```

4. **Core'a kayıt et**
```bash
npm install ./plugins/m-yeni-modul
```

---

## 🌐 API Dokümantasyonu

### Base URL
```
Production: https://erp.turkrenk.com/api
Development: http://localhost:3000/api
```

### Auth Endpoint'leri

#### POST /api/auth/login
```json
// Request
{
  "email": "admin@turkrenk.com",
  "password": "sifre123"
}

// Response
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "uuid",
      "email": "admin@turkrenk.com",
      "ad": "Admin",
      "soyad": "Kullanıcı",
      "rol": "ADMIN"
    }
  }
}
```

#### GET /api/cari
```
Query Parameters:
- page (default: 1)
- limit (default: 10)
- search (full-text search)
- tur (MUSTERI, TEDARIKCI, ALT_YUKLENICI)
- durum (AKTIF, PASIF, SILINMIS)
- sortBy (ad, kod, bakiye, createdAt)
- sortOrder (asc, desc)
```

### OpenAPI Spec
```bash
# Swagger UI
http://localhost:3000/api/docs

# JSON spec
http://localhost:3000/api/openapi.json
```

---

## 📈 Roadmap

### v2.0 (Mevcut)
- ✅ Plugin mimarisi altyapısı
- ✅ 8 çekirdek modül
- ✅ 10 muhasebe modülü
- ✅ REST API
- ✅ Multi-tenant support

### v2.1 (Q3 2024)
- [ ] GraphQL endpoint
- [ ] Mobile app (React Native)
- [ ] Offline mode (PWA)
- [ ] AI destekli tahmin (cash flow)

### v2.2 (Q4 2024)
- [ ] E-fatura entegrasyonu (GİB production)
- [ ] Banka entegrasyonları (10+ banka)
- [ ] Pazaryeri entegrasyonları (Trendyol, Hepsiburada)
- [ ] WhatsApp bildirimleri

### v3.0 (Q1 2025)
- [ ] Microservices mimarisi
- [ ] Kubernetes deployment
- [ ] Multi-language support
- [ ] Blockchain tabanlı belge doğrulama

---

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Commit yapın (`git commit -m 'feat: yeni özellik eklendi'`)
4. Push edin (`git push origin feature/yeni-ozellik`)
5. Pull Request açın

### Kod Standartları
- ESLint + Prettier kullanımı zorunlu
- TypeScript strict mode
- Test coverage %80+
- Türkçe yorum satırları

---

## 📄 Lisans

MIT License - Detaylar için [LICENSE](LICENSE) dosyasına bakınız.

---

## 📞 İletişim

- **Web**: https://turkrenk.com
- **E-posta**: info@turkrenk.com
- **Telefon**: +90 212 XXX XX XX
- **Adres**: İstanbul, Türkiye

---

## 🙏 Teşekkürler

Bu proje aşağıdaki açık kaynak kütüphanelerini kullanmaktadır:
- [Next.js](https://nextjs.org/)
- [Prisma](https://prisma.io/)
- [shadcn/ui](https://ui.shadcn.com/)
- [TanStack Query](https://tanstack.com/query)
- [Recharts](https://recharts.org/)

Tüm katkıda bulunanlara teşekkür ederiz! 🎉
