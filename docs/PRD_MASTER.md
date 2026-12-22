# MASTER PRD (PRODUCT REQUIREMENT DOCUMENT) & ARSITEKTUR SISTEM
## POS & E-COMMERCE PERCETAKAN TERPADU - SONGER CREATIVE
**Single Source of Truth (SSOT) & Technical Compass**  
**Dokumen Acuan**: `docs/PRD_MASTER.md`  
**Status Proyek**: Aktif - Tahap Pengembangan Menyeluruh  
**Terakhir Diperbarui**: 23 Desember 2026 (`v1.0.51`)  

---

> [!IMPORTANT]
> **PROTOKOL WAJIB AGENT / DEVELOPER (ATURAN MUTLAK):**
> 1. Dokumen ini adalah **KOMPAS UTAMA & SINGLE SOURCE OF TRUTH (SSOT)** proyek `D:\pos-songer-creative\`.
> 2. **SEBELUM** memulai tugas pengerjaan apa pun dan **SESUDAH** menyelesaikan tugas apa pun, developer/agent **WAJIB** membaca dokumen ini serta memperbarui status tanda centang `[x]` pada **BAGIAN 4 (Master Checklist Urutan Pengerjaan)**.
> 3. **DILARANG MERUSAK ATAU MENGUBAH FITUR STABIL**: Fitur yang bertanda `[✅ SUDAH SESUAI & STABIL]` di bawah ini tidak boleh dirombak perilakunya atau dirusak alur datanya.
> 4. **PRIORITAS MOBILE-FIRST**: Setiap perubahan antarmuka wajib dioptimalkan untuk layar ponsel (kartu `rounded-lg`, kontrol input/button `rounded-md`, touch target $\ge 44 \times 44\text{ px}$, tata letak rapat dan fluid wide tanpa horizontal scrollbar yang tidak diinginkan).
> 5. **OTOMATISASI WARNA DINAMIS**: Semua komponen interaktif (tombol CTA, badge aktif, focus ring, radio/checkbox tercentang, subnavbar aktif) **WAJIB** terikat pada CSS Variables (`--color-primary`, `--color-primary-hover`, `--color-primary-subtle`, `--color-secondary`). Dilarang memakai class Tailwind warna statis seperti `emerald-*` mentah pada elemen interaktif brand.
> 6. **ANTI-DUPLIKASI**: Dilarang membuat fungsi, state, atau event listener ganda; satukan dan manfaatkan modul inti yang telah terpasang.
> 7. **STANDAR BAHASA INDONESIA BAKU & RAMAH PENGGUNA AWAM (SAAS UX WRITING)**: Seluruh teks antarmuka (label input, judul menu, tombol, placeholder, tooltip, pesan error, hingga notifikasi toast) **WAJIB** menggunakan Bahasa Indonesia yang baku, jelas, sopan, dan langsung mudah dipahami oleh pengguna awam (pemilik toko UMKM, kasir, maupun pembeli baru). Dilarang keras menampilkan jargon koding/teknis asing yang membingungkan (*payload, callback, slug, threshold, tier, mutasi state*) pada antarmuka pengguna; gunakan padanan praktis (contoh: *"Batas Minimal Pesanan"*, *"Tautan Singkat Toko"*, *"Uang Muka (DP)"*, *"Simpan Pengaturan"*).
> 8. **OTOMATISASI CACHE BUSTING GLOBAL (`npm run bump-assets`)**: DILARANG mengedit angka query string `?v=...` secara manual satu per satu di dalam file `.html`. Setiap kali selesai memodifikasi file `.js` atau `.css`, developer/agent **WAJIB** menjalankan perintah `npm run bump-assets` (atau `node scripts/bump-version.js`) sebelum `git add .` agar seluruh 38 aset di 6 file HTML (`admin.html`, `index.html`, `product.html`, `settings.html`, `theme-editor.html`, `superadmin/superadmin.html`) otomatis diperbarui serentak ke versi timestamp WIB terbaru.

---

## DAFTAR ISI
1. [BAGIAN 1: Peta Arsitektur Aktual & Guardrails Kestabilan](#bagian-1-peta-arsitektur-aktual--guardrails-kestabilan)
2. [BAGIAN 2: Keputusan Bisnis Mutlak yang Telah Dikunci](#bagian-2-keputusan-bisnis-mutlak-yang-telah-dikunci)
3. [BAGIAN 3: Spesifikasi Detail Isi & Fungsi Setiap Menu](#bagian-3-spesifikasi-detail-isi--fungsi-setiap-menu)
   - [Menu 1: Storefront / Etalase Pembeli](#menu-1-storefront--etalase-pembeli-indexhtml--jsbuyer-storejs)
   - [Menu 2: Halaman Detail Produk / PDP & Kalkulator](#menu-2-halaman-detail-produk--pdp--kalkulator-producthtml-jspdpjs-jspricing-calculatorjs)
   - [Menu 3: Keranjang, Checkout Terpadu & Member Area](#menu-3-keranjang-checkout-terpadu--member-area-pelanggan)
   - [Menu 4: Seller Center - Form Produk, Kategori, Stok & Pesanan](#menu-4-seller-center---form-produk-kategori-stok--pesanan-adminhtml)
   - [Menu 5: Aplikasi Kasir POS](#menu-5-aplikasi-kasir-pos-view-pos-cashier-di-adminhtml--jsadmin-appjs)
   - [Menu 6: Marketing, Kupon, Affiliate & CMS Terpadu](#menu-6-marketing-kupon-affiliate-admin--cms-terpadu)
   - [Menu 7: Pengaturan Toko & Integrasi API](#menu-7-pengaturan-toko--integrasi-api-settingshtml-jssettingsjs)
   - [Menu 8: Refactoring Helper & Persiapan Migrasi Backend](#menu-8-refactoring-helper--persiapan-migrasi-backend)
4. [BAGIAN 4: Master Checklist Urutan Pengerjaan (Actionable Phases)](#bagian-4-master-checklist-urutan-pengerjaan-actionable-phases)

---

## BAGIAN 1: Peta Arsitektur Aktual & Guardrails Kestabilan

### 1.1. Inventaris Berkas Aktif (Active Project Files)
```
D:\pos-songer-creative\
├── index.html                   # Storefront utama pembeli (Katalog, Header, Banner, Floating Kupon)
├── product.html                 # Detail Produk (PDP), kalkulator harga PxL, galeri foto, ulasan
├── admin.html                   # Shell SPA Seller Center & POS Kasir (Router Hash)
├── settings.html                # Form identitas toko, tema 2 warna, logo/favicon, printer thermal
├── theme-editor.html            # Wadah kustomizer tema Shopify-style (dimuat via iframe)
├── playwright.config.js         # Konfigurasi pengujian E2E Playwright (Chromium headless)
├── superadmin/
│   ├── superadmin.html          # Panel Superadmin Multi-Tenant SaaS independen
│   ├── superadmin.js            # Logika CRUD Tenant, paket langganan, feature matrix
│   └── superadmin.css           # Styling tema cockpit superadmin
├── js/
│   ├── utils.js                 # Pustaka utilitas terpusat (formatIDR, escapeHtml, hexToRgba, generateSlug, formatDateID)
│   ├── db.js                    # Database lokal client-side (100% localStorage terenkapsulasi)
│   ├── admin-app.js             # Controller utama Admin SPA, POS kasir, pesanan, dashboard, CRM
│   ├── buyer-store.js           # Controller Storefront (pencarian autocomplete, render kartu A/B/C)
│   ├── variation-engine.js      # Engine variasi bertingkat, matriks kombinasi & kalkulasi varian
│   ├── product-form.js          # Engine form produk 2-step, live preview, kompresi foto WebP
│   ├── category-manager.js      # CRUD Kategori utama & Sub-Kategori etalase
│   ├── product-list.js          # Tabel katalog admin, search, filter status, aksi edit/hapus
│   ├── promo-manager.js         # Pengelolaan banner promo, kupon diskon, voucher
│   ├── review-manager.js        # Moderasi ulasan (approve / reject)
│   ├── customer-manager.js      # CRM pelanggan, riwayat transaksi kasir/web
│   ├── pricing-calculator.js    # Engine kalkulasi harga (PxL M², Kg, Lt, KombStep, KombF)
│   ├── pdp.js                   # Interaksi PDP, kalkulasi live, integrasi cart & checkout
│   ├── settings.js              # Sinkronisasi form pengaturan toko & printer
│   └── theme-editor.js          # Live theme preview & generator variabel CSS
├── css/
│   ├── admin.css                # CSS utama Admin, sticky subnav, radius tegas, mobile layout
│   ├── storefront.css           # Styling pendukung katalog etalase toko
│   ├── style.css                # Bridge variabel warna dual-color branding
│   └── theme-editor.css         # Styling antarmuka kustomizer tema
├── src/
│   └── lib/
│       ├── invoice/
│       │   └── invoice-generator.js # Standarisasi nomor faktur [A/B]-[Prefix]-[00001]-[MMYY]
│       ├── db-local/
│       │   └── offline-db.js        # Modul IndexedDB lokal (modul persiapan untuk transaksi offline POS, belum dimuat di HTML)
│       └── prisma/
│           └── client.js            # Singleton client Prisma (disiapkan untuk Node backend)
├── prisma/
│   ├── schema.prisma            # 16 Model tabel PostgreSQL Multi-Tenant
│   └── seed.js                  # Skrip data seeder awal tenant Songer Creative
├── scripts/
│   └── bump-version.js          # Script otomatisasi global cache busting aset HTML (timestamp WIB)
├── tests/
│   ├── fixtures/                # Server statis uji lokal & injeksi data deterministik
│   └── *.spec.js                # Suite pengujian E2E Playwright
├── docs/                        # Dokumentasi arsitektur, PRD, roadmap & laporan QA
├── schema.sql                   # Skrip DDL PostgreSQL awal
├── Buka-Aplikasi.bat            # Launcher instan Windows (index.html / admin.html)
├── Buka-Preview-HP.bat          # Launcher preview lokal jaringan Wi-Fi
└── serve.ps1                    # Server HTTP PowerShell ringan untuk pengujian mobile
```

### 1.2. Fitur-Fitur Teruji yang Wajib Dipertahankan (`[✅ SUDAH SESUAI & STABIL]`)
Dilarang memodifikasi atau menghilangkan fungsionalitas berikut:
1. **3 Varian Kartu Produk Etalase**: Model A (Standard Cetak PxL), Model B (Portofolio/Jasa 1 Baris Tebal), dan Model C (Retail/Shopee-style dengan dual-footer badge & timer).
2. **Galeri Foto 10 Slot**: Kompresi senyap HTML5 Canvas ke format WebP/JPEG (`quality: 0.8`), rasio foto 1:1 dan 4:3 instan, badge "Cover", serta tombol reordering.
3. **Subnavbar Sticky Step 2**: Menempel rapat `top: 0` persis di bawah topbar admin, membentang penuh 100% *edge-to-edge* di mobile tanpa margin/padding bocor, dengan smooth scrolling ke seksi kartu.
4. **Form Produk 2 Tahap (Progressive Gating & Kontrak Terkunci Mode Produk Fisik `v1.0.51`)**: Step 1 (`Jenis Produk *` `[Fisik] | [Non Fisik]`, custom dropdown `Detail Produk *` & `Jenis Produk Digital *` saat `Non Fisik`, custom dropdown `Saluran Penjualan *` tanpa default awal dengan pilihan `Kasir & Toko Online` (`both`, `is_active: true`) dan `Khusus Kasir (POS)` (`pos_only`, `is_active: false`), Model Kartu A/B/C saat etalase aktif, `Foto Produk` 10 slot vs `Foto Produk (Opsional)` saat POS Only, `Nama POS Kasir` selalu wajib, `Nama Etalase Toko` + saran nama saat etalase aktif, 2 Label Khusus) dan Step 2 (Produk Fisik terkunci sesuai mode saluran penjualan, auto-format harga ribuan Indonesia, error stok tunggal `Wajib Diisi`, placeholder stok variasi/extras `Input/Pilih Stok`, default Layanan Extras kosong `Jenis Input`, input gambar Variasi & Extras tampil hanya saat `is_active === true`). Rincian lengkap dikunci di [PRD_PRODUCT_MASTER.md Bagian 29](PRD_PRODUCT_MASTER.md#29-kontrak-terkunci-mode-produk-fisik-kasir--toko-online-vs-khusus-kasir-pos).
5. **Kalkulator Harga Cetak Multi-Rumus**: PxL Meter Persegi (min. 1.0 m²), Bobot Kg, Volume Liter, KombStep (kelipatan kuantitas), dan Normal/KombF.
6. **Antarmuka Kasir POS**: Touch grid katalog, filter kategori, keranjang belanja kasir, kalkulasi kembalian, cetak struk thermal 58mm/80mm, dan format invoice resmi.
7. **Kustomizer Tema Visual**: Iframe live preview editor tema Shopify-style dengan sinkronisasi variabel CSS.

### 1.3. Standar Desain Mobile-First, Sistem Warna Dinamis & Standar Bahasa SaaS UX Writing
- **Standar Desain UI/UX Acuan "Tambah Produk" (`js/product-form.js` & `css/admin.css`)**:
  * **Card, Container & Surface**:
    - Kontainer utama `#product-form-wrapper`: fluid (`w-full max-w-none`, `pb-6 sm:pb-12`).
    - Card section Step 1–2: flat putih (`bg-white rounded-lg border-0 shadow-none`, radius `8px`).
    - Sub-panel / nested box (`.variation-card-block`, `#card-extra-service`): `bg-slate-50/70 rounded-lg border border-slate-300 shadow-none`.
    - Footer aksi: `bg-white rounded-lg border-0 shadow-none` (desktop memakai CTA solid `--color-primary`).
    - Modal dialog: `bg-white rounded-lg shadow-xl border border-slate-200`.
    - Mobile bottom sheet: `bg-white rounded-t-2xl rounded-b-none shadow-2xl border-0 max-h-[88dvh]`.
    - Menghilangkan *nested double borders* (kotak di dalam kotak) pada tampilan mobile.
  * **Input, Select & Textarea**:
    - Tinggi `h-9 sm:h-10` (`36px`/`40px`), `rounded-md` (`6px`), `border border-slate-300`, focus mengikuti `--color-primary` & ring `--color-primary-subtle`.
  * **Button, Radio Card, Toggle & Chip**:
    - Primary: `btn-primary-brand rounded-md text-xs font-bold text-white shadow-none` (`42px` di mobile).
    - Secondary/Ghost: `rounded-md text-xs font-semibold`, modal secondary `border border-slate-300 text-slate-700 hover:bg-slate-50`.
    - Dashed Add: `rounded-md border border-dashed text-xs font-bold bg-white`.
    - Radio Card: `rounded-md text-xs sm:text-[13px] font-semibold border border-slate-200` (aktif: `--color-primary` & `--color-primary-subtle`).
    - Toggle Switch: `w-11 h-6 bg-slate-200 rounded-full` (ON: `--color-primary`).
    - Chip Saran: `px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-300 bg-white text-slate-700`.
  * **Tipografi & Hierarki Teks**:
    - Font sans `'Inter'`, mono `'JetBrains Mono'`.
    - Judul section `h2`: `text-base sm:text-lg font-bold` (`--color-primary`).
    - Label utama: `text-xs font-bold text-slate-800`; Sub-label: `text-xs font-semibold text-slate-700`; Helper: `text-xs text-slate-500`; Counter: `text-xs font-mono text-slate-400`; Error field: `text-[11px] font-semibold text-red-600`.
- **Token CSS & Sistem Dual-Color Branding**:
  * Token CSS aktif: `--color-primary` (`#33b589`), `--color-primary-hover`, `--color-primary-subtle`, `--color-primary-contrast`, `--color-secondary` (`#f59e0b`), `--color-base` (`#f8fafc`), `--mini-pdp-accent-color`.
  * Warna Primer (`--color-primary`): Navbar, tab aktif, tombol utama, border aktif, focus ring, judul section card.
  * Warna Sekunder / Aksen (`--color-secondary`): Tombol "Beli Sekarang", badge promo/diskon, bintang rating.
  * Warna Hover (`--color-primary-hover`, `--color-secondary-hover`) & Subtle (`--color-primary-subtle`, `--color-secondary-subtle`).
- **Standar Bahasa Indonesia Baku & Ramah Pengguna Awam (SaaS UX Writing)**:
  * Seluruh teks antarmuka pada Storefront, PDP, Admin SPA, POS Kasir, dan Pengaturan wajib menggunakan Bahasa Indonesia yang baku dan komunikatif.
  * Hindari istilah teknis koding/asing yang membingungkan orang awam; gunakan istilah bisnis/operasional yang umum di Indonesia:
    - *Slug / Permalink* -> Tautan Singkat / Alamat Web
    - *Threshold / Minimum Qty* -> Batas Minimal Pesanan
    - *Down Payment (DP)* -> Uang Muka (DP)
    - *Wholesale Tier* -> Harga Grosir Bertingkat
    - *Payload / Callback / Webhook* -> Data Transaksi / Notifikasi Otomatis
    - *Save / Submit* -> Simpan Data / Simpan Perubahan

---

## BAGIAN 2: Keputusan Bisnis Mutlak yang Telah Dikunci

Berdasarkan analisis kebutuhan operasional bisnis percetakan terpadu, keputusan berikut telah dikunci secara mutlak:

1. **Alur Pengiriman File Desain Cetak (No Heavy Upload on Web):**
   - **TIDAK ADA** formulir upload file desain berat (TIFF, CDR, PSD, PDF ratusan MB) pada saat checkout di website. Hal ini untuk mencegah kegagalan checkout akibat koneksi lambat dan beban server/kuota penyimpanan.
   - Pengiriman file cetak dilakukan oleh pelanggan **melalui WhatsApp resmi toko setelah pesanan terbentuk**, dengan wajib mencantumkan **Nomor Invoice** yang didapat saat checkout.
   - Instruksi pengiriman file ini dikirimkan secara otomatis ke nomor WhatsApp pelanggan melalui gateway Fonnte segera setelah order dibuat.

2. **Kebijakan Manajemen Stok (Finished Goods Only):**
   - Sistem stok hanya memotong kuantitas **Produk Jadi** (bukan bahan mentah per meter lari/roll).
   - Mendukung toggle **Stok Tanpa Batas (Unlimited Stock)** untuk produk cetak kustom, jasa desain, dan produk digital.
   - Setiap mutasi penambahan stok, penjualan via Web, penjualan via POS Kasir, retur, atau penyesuaian wajib tercatat dalam tabel log **Riwayat Mutasi Stok**.

3. **Down Payment (DP) Fleksibel Per-Produk:**
   - Dikonfigurasi pada Form Produk: Merchant dapat mengaktifkan opsi DP (`is_dp_enabled: true`), memilih jenis DP (Persentase `%` atau Nominal `Rp`), dan menentukan nilai minimal DP.
   - Jika suatu produk di keranjang mengizinkan DP, pelanggan di Website maupun kasir di POS dapat memilih opsi: **"Bayar Lunas (100%)"** atau **"Bayar Uang Muka (DP)"**.
   - Pelunasan sisa tagihan dapat dilakukan melalui Member Area Pelanggan (Website) atau pelunasan langsung di Kasir POS sebelum barang diambil/dikirim.

4. **Sistem Checkout Terpadu (Menggantikan Direct WA & Mock VA):**
   - Menghapus tombol direct `wa.me` sebagai tombol beli utama di PDP.
   - Menghapus simulasi statis Virtual Account dummy (`#btn-simulate-gateway-paid`).
   - Menerapkan alur **Checkout Terpadu Resmi**:
     1. Pembayaran Online Otomatis via **Payment Gateway DOKU** (QRIS Dinamis, Virtual Account Bank, E-Wallet).
     2. Pembayaran Manual via **Transfer Bank** (dengan instruksi nomor rekening resmi & konfirmasi mutasi).
     3. Pembayaran Kasir / Bayar di Tempat (**COD**) khusus kurir lokal toko yang diizinkan.

5. **Integrasi Ekspedisi Resmi (KiriminAja & Kurir Lokal Toko):**
   - Kurir Nasional Otomatis: Menggunakan agregator logistik **KiriminAja** (JNE, J&T, SiCepat, Anteraja, Pos Indonesia) dengan kalkulasi ongkos kirim otomatis berdasarkan berat riil vs berat volumetrik paket $(P \times L \times T) \div 6.000$.
   - Kurir Lokal Toko: Tarif manual per Satu Desa (flat/gratis) dan Satu Kecamatan, melayani pengantaran kilat armada toko sendiri.

6. **Sistem Komisi Affiliate Shortlink Terukur:**
   - Besaran komisi affiliate dapat diatur pada 2 tingkatan: **Per-Produk** (prioritas tertinggi) dan **Per-Kategori** (fallback), dengan default fallback global toko.
   - Cookie referral disimpan selama **30 hari** pada peramban calon pembeli.
   - **Aturan Pencairan Komisi**: Komisi referral **HANYA BERPINDAH DARI STATUS 'PENDING' KE 'ACTIVE' (DAPAT DICATAT/DITARIK)** apabila status pesanan telah mencapai **`COMPLETED` (Selesai)** dan status pembayaran **`PAID` (Lunas)**. Jika pesanan dibatalkan atau direfund, komisi otomatis hangus (`CANCELLED`).

---

## BAGIAN 3: Spesifikasi Detail Isi & Fungsi Setiap Menu

### Menu 1: Storefront / Etalase Pembeli (`index.html` & `js/buyer-store.js`)
1. **Modal Popup Promosi Interaktif (Prioritas Utama):**
   - Muncul otomatis saat pembeli mengakses toko web.
   - Dilengkapi parameter: gambar banner promo, judul, deskripsi singkat, tombol CTA menuju produk/kategori tertentu, tombol close `[✕]`, dan pengaturan waktu jeda kemunculan (`delay_seconds`).
   - Menggunakan pengaman `sessionStorage` (`has_seen_promo_popup`) agar tidak muncul berulang kali mengganggu pembeli dalam 1 sesi browsing.
2. **Modul Flash Sale Real-Time:**
   - Menampilkan countdown timer berjalan mundur (*hours : minutes : seconds*).
   - Menampilkan *progress bar* kuota stok promo (misal: "Terjual 80% - Sisa 4 slot").
   - Menampilkan harga promo coret. Ketika waktu habis atau stok habis, harga otomatis kembali normal tanpa reload halaman.
3. **Pencarian, Filter & Sorting Lengkap:**
   - Pencarian cerdas dengan autocomplete suggestion & mobile search drawer.
   - Filter bertingkat: Kategori Utama, Sub-Kategori, dan Slider/Input Rentang Harga (Harga Minimum s/d Harga Maksimum).
   - Opsi Pengurutan (*Sorting*): Produk Terbaru, Terlaris (*Sales Count*), Harga Terendah, dan Harga Tertinggi.
   - Fitur **Wishlist (Favorit)** & **Recently Viewed Products (Terakhir Dilihat)** tersimpan di `localStorage`.

### Menu 2: Halaman Detail Produk / PDP & Kalkulator (`product.html`, `js/pdp.js`, `js/pricing-calculator.js`)
1. **Perbaikan Engine Kalkulator (`js/pricing-calculator.js`):**
   - Mengaktifkan kembali dan menyempurnakan `price_type = 4 (Paket Promosi / Grosir Tier)`.
   - Memastikan seluruh variasi dan add-ons (wajib / multi-pilihan bebas) terkalkulasi presisi tanpa bug pembulatan desimal.
2. **Penyesuaian Antarmuka PDP untuk 4 Tipe Produk:**
   - **`FISIK_CETAK`**: Menampilkan konfigurator PxL, bahan, finishing, peringatan berat pengiriman, dan kotak informasi instruksi: *"File desain dikirimkan via WhatsApp setelah invoice diterbitkan"*.
   - **`DIGITAL`**: Menyembunyikan form ukuran/berat pengiriman; menampilkan badge *"Produk Digital - Tautan unduhan instan aktif setelah pembayaran terverifikasi"*.
   - **`JASA`**: Menampilkan form input teks/catatan instruksi kustom pekerjaan dari pelanggan.
   - **`SUBSCRIPTION`**: Menampilkan radio pilihan siklus tagihan (Bulanan vs Tahunan) dengan kalkulasi diskon periode.
3. **Badge Opsi Down Payment (DP):**
   - Jika produk memiliki `is_dp_enabled: true`, PDP menampilkan badge informasi: *"Bisa DP Mulai Rp ... / ...%"*.
4. **Tombol Beli Mengarah ke Checkout Terpadu:**
   - Tombol "+ Keranjang" menambahkan item ke Cart Drawer.
   - Tombol "Beli Sekarang" langsung membuka halaman/modal Checkout Terpadu dengan rincian item terpilih (bukan lagi tautan `wa.me`).

### Menu 3: Keranjang, Checkout Terpadu & Member Area Pelanggan
1. **Alur Keranjang & Checkout Terpadu:**
   - Manajemen Multi-Alamat: Pembeli dapat memilih alamat tersimpan atau input alamat baru (Provinsi, Kota/Kabupaten, Kecamatan, Kode Pos).
   - Logika Kondisional Kurir: Jika seluruh keranjang berisi produk `DIGITAL` atau `JASA`, bagian pilihan ekspedisi otomatis disembunyikan (*free shipping non-fisik*).
   - Opsi Ekspedisi: Memilih layanan kurir otomatis via KiriminAja (JNE, J&T, SiCepat) atau Kurir Lokal Toko (Satu Desa / Kecamatan) beserta ongkir real-time.
   - Kupon Voucher: Form input kode voucher belanja dengan validasi minimal belanja, masa berlaku, dan kuota pemakaian.
   - Perhitungan Pajak (PPN %): Otomatis ditambahkan ke ringkasan tagihan jika toko mengaktifkan PPN.
   - Opsi Pembayaran: Radio pilihan **"Bayar Lunas (100%)"** atau **"Bayar DP (Uang Muka)"** (jika produk memenuhi syarat), dilanjutkan pemilihan metode pembayaran DOKU / Transfer Bank / QRIS.
2. **Member Area Pelanggan (Customer Portal):**
   - Sistem Otentikasi: Login via Email/Password dan opsi Login Cepat via Google OAuth.
   - Riwayat Pesanan: Daftar pesanan aktif, pelacakan resi ekspedisi, dan tombol **"Pelunasan Sisa DP"** jika pesanan berstatus `DP_PAID`.
   - Halaman Unduhan Digital: Tautan unduhan aman untuk produk bertipe `DIGITAL` dengan pembatasan kuota unduhan (*download limit*).
   - Kelola Subscription: Informasi masa aktif langganan dan tombol perpanjangan.
   - **Dashboard Affiliate Pelanggan**:
     * Pembuatan link referral instan (*Short URL Generator*).
     * Statistik real-time: Jumlah Klik, Konversi Pesanan, dan Total Komisi (Tertunda vs Siap Cair).
     * Form data rekening bank / e-wallet untuk pencairan dana.
     * Tombol pengajuan penarikan saldo (*Request Withdrawal*).

### Menu 4: Seller Center - Form Produk, Kategori, Stok & Pesanan (`admin.html`)
1. **Perluasan & Kontrak Terkunci Form Produk (`js/product-form.js`, `js/pos-cashier.js`, `js/product-list.js`)**:
   - **Kontrak Terkunci Mode Produk Fisik (`v1.0.51`, acuan penuh di [`docs/PRD_PRODUCT_MASTER.md` Bagian 29](PRD_PRODUCT_MASTER.md#29-kontrak-terkunci-mode-produk-fisik-kasir--toko-online-vs-khusus-kasir-pos))**:
     * **Aturan Umum (Semua Produk)**: layout **Mobile-First** & desain flat (`bg-white rounded-lg border-0 shadow-none`, tombol/input `rounded-md border border-slate-300`, aksen `var(--color-primary)`); auto-format harga ribuan Indonesia (`95.000` saat `input`/`blur`, simpan integer murni tanpa `.`/`,`/spasi); ikon default `package` (`data-lucide="package"` dalam `bg-slate-100 text-slate-400`) untuk gambar kosong/gagal muat di POS Kasir & Daftar Produk; custom dropdown **`Saluran Penjualan *`** tanpa default awal (`both` = Kasir & Toko Online / `pos_only` = Khusus Kasir POS); `Nama POS Kasir` (`#input-prod-pos-name`) selalu wajib & dapat diedit; teks error stok tunggal `Wajib Diisi`; placeholder stok Variasi & Extras `Input/Pilih Stok`; default `Layanan Extras` kosong (`Jenis Input`).
     * **Mode Produk Fisik — `Kasir & Toko Online` (`product_type === 'physical'`, `is_active === true`)**: Step 1 multi-slot foto (maks. 10), `Nama Etalase Toko` & `Nama POS Kasir` wajib (+ saran nama POS); Step 2 seluruh fitur kasir + etalase aktif (`Kategori & Sub-kategori`, `Harga Jual`, `HPP`, `Stok`, `Variasi`, `Grosir`, `PxL`, `Kelipatan Order`, `Layanan Extras`, `Panduan Ukuran`, `Sistem PO`, `Berat/Pengiriman`, `Deskripsi`, `Promo`, `Afiliasi`), termasuk input gambar **List Variasi** & **Layanan Extras**.
     * **Mode Produk Fisik — `Khusus Kasir (POS)` (`product_type === 'physical'`, `is_active === false`)**: Step 1 `Foto Produk (Opsional)` (maks. 1 foto di balik layar), `Nama Etalase Toko` & saran nama otomatis disembunyikan, hanya `Nama POS Kasir` wajib dengan sinkronisasi dua arah Step 1 ↔ Step 2 (saat diubah ke `Kasir & Toko Online`, foto ke-1 menjadi cover utama & `Nama Etalase Toko` auto-fill dari `Nama POS Kasir` jika kosong); Step 2 tetap menampilkan `Kategori & Sub-kategori`, `Harga Jual`, `HPP`, `Stok`, `Variasi`, `Grosir`, `PxL`, `Kelipatan Order`, `Layanan Extras`, serta menyembunyikan & melewati validasi `Panduan Ukuran`, `Sistem PO`, `Pengiriman`, `Deskripsi`, `Spesifikasi/Kondisi/Garansi`, `Promo`, `Afiliasi`, serta input gambar **List Variasi** & **Layanan Extras**.
     * **Proteksi Perubahan (Guardrail)**: setiap pengembangan **Produk Non-Fisik / Digital** wajib mengisolasi kondisi di balik helper mode eksplisit (mis. `product_type === 'non_physical' && digital_product_type === 'unique_code'`) tanpa mengubah perilaku kedua mode produk fisik di atas.
   - Pilihan Tipe Produk di Step 1 (`Fisik` vs `Non Fisik` → `Produk Digital` / `Jasa / Layanan`) dan `Jenis Produk Digital *` (`unique_code`, `shared_link`, `direct_topup`, `other_digital`).
   - Konfigurasi Produk Digital: Upload berkas master / input tautan aman Google Drive, serta pembatasan kuota download per transaksi.
   - Konfigurasi Down Payment (DP): Toggle aktifkan DP, jenis DP (Persen / Nominal), dan nilai minimal DP.
   - Konfigurasi Affiliate Per-Produk: Input nominal/persentase komisi khusus untuk produk tertentu.
2. **Perluasan Manajemen Kategori (`js/category-manager.js`):**
   - Input persentase Komisi Affiliate Per-Kategori (sebagai fallback komisi produk).
3. **Modul Baru: Riwayat Mutasi Stok (`#view-stock-mutation`):**
   - Tabel catatan historis pergerakan stok: Tanggal, Nama Produk/Varian, Jenis Mutasi (Masuk, Keluar Web, Keluar POS, Koreksi Stok, Retur), Kuantitas, Sisa Stok, dan Keterangan/No. Faktur.
4. **Manajemen Pesanan dengan 3 Lapis Status Terpadu (`#view-orders`):**
   - **`payment_status`**:
     * `UNPAID`: Belum ada pembayaran masuk.
     * `DP_PAID`: Uang muka sudah diterima (menampilkan rincian nominal masuk & sisa tagihan yang belum dibayar).
     * `PAID`: Pembayaran lunas 100%.
     * `REFUNDED`: Dana dikembalikan ke pelanggan.
   - **`order_status`**:
     * `PENDING` $\rightarrow$ `WAITING_PAYMENT` $\rightarrow$ `PAID` $\rightarrow$ `PROCESSING` $\rightarrow$ `SHIPPED` (dilengkapi input nomor resi pengiriman) $\rightarrow$ `DELIVERED` $\rightarrow$ `COMPLETED` (memicu pencairan komisi affiliate & membuka hak ulasan) $\rightarrow$ `CANCELLED`.
   - **`production_status` (Sub-status operasional percetakan saat `PROCESSING`):**
     * `WAITING_FILE` (Menunggu pengiriman file cetak via WA).
     * `DESIGN_QUEUE` (Pemeriksaan file / antrean desain grafis).
     * `PRINTING` (Proses cetak mesin produksi).
     * `FINISHING` (Proses laminasi, cutting, keling mata ayam, jilid).
     * `READY_TO_SHIP` (Selesai dipacking, siap dijemput kurir / diambil di toko).

### Menu 5: Aplikasi Kasir POS (`#view-pos-cashier` di `admin.html` & `js/admin-app.js`)
1. **Dukungan Pembayaran Down Payment (DP) di Kasir:**
   - Kasir dapat memilih mode "Bayar Lunas" atau "Terima Uang Muka (DP)".
   - Menghitung sisa piutang pelanggan dan mencatatnya ke dalam database faktur.
2. **Pencetakan Struk Thermal Kasir Informatif:**
   - Desain struk thermal 58mm / 80mm mencantumkan: Nomor Faktur, Nama Kasir, Rincian Item/Ukuran PxL, Nominal Pembayaran (Lunas atau DP), Sisa Tagihan (jika DP), dan QR Code verifikasi.
3. **Manajemen Pelanggan Cepat (Quick Add Customer):**
   - Tombol "+ Pelanggan Baru" langsung dari layar kasir tanpa perlu berpindah ke modul CRM.
4. **Integrasi IndexedDB & Shared Invoice Counter:**
   - Menghubungkan kasir dengan `offline-db.js` agar transaksi kasir tetap dapat berjalan lancar saat koneksi offline.
   - Format nomor faktur terpadu yang sinkron antara transaksi Web (`A-...`) dan Kasir POS (`B-...`) melalui `InvoiceGenerator`.

### Menu 6: Marketing, Kupon, Affiliate Admin & CMS Terpadu
1. **Pengaturan Modal Popup Promosi:**
   - Form upload banner, input tautan tujuan, pengaturan jeda detik, dan toggle aktif/nonaktif di `promo-manager.js`.
2. **Pengaturan Flash Sale & Kupon Voucher:**
   - Penjadwalan tanggal & jam mulai/selesai Flash Sale.
   - Generator kupon diskon (potongan flat / persen, minimal belanja, batas kuota pemakaian).
3. **Menu Manajemen Affiliate Admin & Komisi Produk:**
   - **Komisi Afiliasi Produk (Product-Level Commission)**: Pengaturan komisi khusus per-produk di menu Tambah/Edit Produk (`#section-product-affiliate-commission` di `js/product-form.js` & `js/db.js`) dengan 2 mode terpadu: **Komisi Tunggal** dengan selector unit Persen (`%`) / Nominal (`Rp`), pengaturan Minimal Jumlah Pesanan (Min. Qty) paket dengan pembagian otomatis per satuan barang, dan **Komisi Grosir** dengan pilihan unit (`%` / `Rp`), clean empty state tanpa nilai default paksa (baris 1 `Min. Qty = 1`, baris 2+ terkunci `readonly` dan otomatis rantai `Max. Qty sebelumnya + 1`), proteksi batas komisi terhadap harga produk (clamp 100% persen & nominal Rp < harga jual), proteksi kuantitas terhadap stok fisik produk yang tersedia, dilengkapi toggle aktivasi reaktif, tooltip popover profesional, syarat minimal nilai order belanja, serta ringkasan konversi setara secara real-time.
   - **Aturan Komisi Global & Fallback**: Jika komisi khusus per-produk dinonaktifkan, perhitungan komisi afiliator otomatis mengacu pada aturan komisi global di menu Marketing > Affiliate atau komisi per-kategori.
   - Tabel data affiliator, statistik performa referral per member.
   - Daftar permohonan penarikan saldo (*Withdrawal Requests*), verifikasi transfer, dan tombol persetujuan (*Approve & Mark Paid*).
4. **Modul CMS & Manajemen Konten Website:**
   - **Blog & Artikel SEO**: Editor artikel percetakan, tips desain, slug otomatis, meta title & meta description untuk optimasi Google.
   - **Banner Slider**: Pengelolaan slide banner promosi utama etalase toko.
   - **Testimoni & Portofolio**: Galeri hasil cetak dan testimoni klien terpercaya.
   - **Halaman Statis (Custom Pages)**: Editor halaman Tentang Kami, Syarat & Ketentuan Layanan, serta Kebijakan Privasi Toko.

### Menu 7: Pengaturan Toko & Integrasi API (`settings.html`, `js/settings.js`)
Menambahkan antarmuka formulir pengaturan terstruktur:
1. **Tab Payment Gateway (DOKU & Rekening Manual):**
   - Pengaturan DOKU: Client ID, Secret Key, Shared Key, Toggle Mode Sandbox vs Production.
   - Rekening Manual & QRIS: Tambah daftar rekening bank (BCA, Mandiri, BRI, BNI) dan upload file gambar QRIS toko.
2. **Tab Ekspedisi & Kurir (KiriminAja & Lokal):**
   - Pengaturan KiriminAja: API Key, Lokasi Kecamatan Asal (*Origin Code*), pilihan kurir ekspedisi yang diaktifkan.
   - Pengaturan Kurir Toko: Tarif kurir satu desa, satu kecamatan, dan toggle layanan COD.
3. **Tab Pajak Transaksi (PPN):**
   - Toggle aktifkan PPN dan persentase tarif pajak (misal: 11%).
4. **Tab WhatsApp Gateway Fonnte & Notifikasi Otomatis:**
   - Input API Token Fonnte & status koneksi device WhatsApp toko.
   - Editor 6 Template Pesan WhatsApp Otomatis:
     1. *Pesanan Dibuat (Menunggu Pembayaran / DP)*.
     2. *Instruksi Pengiriman File Desain Cetak (Khusus Produk Fisik Cetak)*.
     3. *Pembayaran Berhasil Dikonfirmasi (Lunas / DP Masuk)*.
     4. *Perubahan Status Produksi (Sedang Dicetak / Finishing)*.
     5. *Pesanan Dikirim (Disertai Nomor Resi Pelacakan)*.
     6. *Pesanan Selesai & Permintaan Ulasan Bintang*.
   - Fitur **WhatsApp Broadcast Massal**: Pengiriman pesan siaran promo berkala ke kontak pelanggan tersimpan dengan antrean (*queue*) dan jeda acak (*delay interval*) untuk mencegah pemblokiran nomor WhatsApp.

### Menu 8: Refactoring Helper & Persiapan Migrasi Backend
1. **Penyatuan Helper Duplikat (`js/utils.js`):**
   - Mengekstrak fungsi yang terduplikasi di banyak berkas (`formatIDR`, `escapeHtml`, `hexToRgba`, kalkulator persentase) ke dalam satu pustaka utilitas tunggal `js/utils.js`.
2. **Pembaruan Skema Prisma ORM (`prisma/schema.prisma`):**
   - Menambahkan kolom-kolom baru sesuai spesifikasi di atas (`product_type`, `is_dp_enabled`, `dp_type`, `dp_value`, `affiliate_commission_type`, `affiliate_commission_rate`, tabel `StockMutation`, tabel `PopupPromo`, tabel `AffiliateProfile`, tabel `AffiliateWithdrawal`, tabel `CMSArticle`, tabel `VoucherCode`).
3. **Penyusunan REST API Server / Jembatan Migrasi:**
   - Menyediakan endpoint REST API terstruktur untuk menjembatani front-end dengan database PostgreSQL/Prisma, serta menyiapkan rute migrasi bertahap menuju arsitektur Laravel 12 + React 18 (Inertia.js v2) di masa depan.

---

## BAGIAN 4: Master Checklist Urutan Pengerjaan (Actionable Phases)

> [!NOTE]
> Developer / Agent **WAJIB** mencentang `[x]` pada daftar tugas di bawah ini secara bertahap saat menyelesaikan setiap fase pengerjaan. Jangan menandai selesai sebelum verifikasi sintaks via Node.js dan git commit/push berhasil dilakukan.

- [x] **TAHAP 1: Fondasi Helper Terpusat, Pembersihan Dead Code & Bridge Warna Dinamis**
  - [x] Pembersihan file yatim: Hapus `js/app.js` dan `src/lib/pricing-calculator.js`.
  - [x] Inisialisasi dokumen master PRD kompas proyek di `docs/PRD_MASTER.md`.
  - [x] Pembuatan `js/utils.js` (helper tunggal: `formatIDR`, `escapeHtml`, `hexToRgba`, dsb.).
  - [x] Hubungkan `js/utils.js` ke seluruh file HTML aktif (`index.html`, `product.html`, `admin.html`, `settings.html`, `theme-editor.html`).
  - [x] Penguatan CSS variable bridge tema di `css/admin.css` & `css/style.css` agar 100% elemen interaktif terikat ke `--color-primary` dan `--color-secondary`.
  - [x] Perbaikan menyeluruh pengikatan warna tema dinamis (Aktif, Selected, Focus, Hover) pada Sub-Navbar, Radio Cards, Action Buttons, Margin Badges, dan Sidebar Admin.
  - [x] Sinkronisasi 15 titik kebocoran warna tema brand (Step 1, Step 2, Modal Pop-up, FAB Preview, dan Pratinjau Kartu Produk) 100% terikat ke variabel CSS (--color-primary, --color-primary-hover, --color-primary-subtle).
  - [x] Sinkronisasi total warna hover, focus, dan active pada seluruh tombol CTA dan tautan aksi dengan turunan dinamis (--color-primary-hover, color-mix 85% primary + 15% black, tanpa jatuh ke hijau default).
  - [x] Pemulihan fungsi event binding Step 2 (Variasi Produk, Layanan Extra, Variasi 2/3/4, Grosir, Kelipatan) pada modul `js/product-form.js`.
  - [x] Pemisahan tegas layout "List Variasi Produk" dan "Layanan Extras" (menghilangkan overlap negatif margin & tabrakan scrollbar), pembaharuan judul bersih "List Variasi Produk", pemindahan teks keterangan Layanan Extras ke dalam Tooltip interaktif (ikon ?), serta penghapusan total bingkai/outline ring kotak luar pada checkbox dan radio button.

- [ ] **TAHAP 2: Storefront Overhaul (Modal Popup Promosi, Flash Sale Real-Time & Filter/Sorting Lengkap)**
  - [ ] Implementasi modal pop-up promosi otomatis dengan delay detik, banner, tautan CTA, dan pengaman `sessionStorage` di `js/buyer-store.js` dan `index.html`.
  - [ ] Implementasi modul Flash Sale interaktif (countdown timer berjalan mundur, progress bar kuota, dan harga coret otomatis).
  - [ ] Penyempurnaan filter rentang harga (Min-Max) dan pengurutan (Terbaru, Terlaris, Termurah, Termahal).
  - [ ] Integrasi Wishlist (Favorit) dan Riwayat Terakhir Dilihat (*Recently Viewed*).

- [ ] **TAHAP 3: PDP & Pricing Engine Upgrade (4 Tipe Produk, Rumus Paket, Badge DP, Checkout Interaktif)**
  - [x] Perbaikan formula `price_type = 4 (Paket Promosi)` pada `js/pricing-calculator.js`.
  - [ ] Penyesuaian antarmuka PDP (`product.html` & `js/pdp.js`) untuk 4 tipe produk (`FISIK_CETAK`, `DIGITAL`, `JASA`, `SUBSCRIPTION`).
  - [ ] Penambahan badge opsi Down Payment (DP) jika produk mengizinkan DP.
  - [ ] Pengalihan tombol "Beli Sekarang" dan "+ Keranjang" dari URL `wa.me` langsung ke sistem checkout terpadu.

- [ ] **TAHAP 4: Sistem Keranjang, Checkout Terpadu (Multi-Alamat, KiriminAja, DOKU, DP) & Member Area Pelanggan**
  - [ ] Pembuatan modul keranjang belanja dan checkout multi-step di web.
  - [ ] Pengaturan multi-alamat pengiriman dan kalkulasi ongkir (KiriminAja vs Kurir Lokal).
  - [ ] Pemilihan mode pembayaran Lunas (100%) vs Bayar DP (Uang Muka).
  - [ ] Integrasi instruksi pembayaran DOKU, Transfer Bank, dan QRIS.
  - [ ] Pembuatan Member Area Pelanggan (Login OAuth, Riwayat Pesanan & Pelunasan DP, Unduhan Digital, Dashboard Affiliate).

- [ ] **TAHAP 5: Form Produk, Kategori, Riwayat Mutasi Stok & Manajemen Pesanan 3 Lapis Status**
  - [x] Penyempurnaan **Program Promo (Promo Bulanan)** di `js/product-form.js`: Pembersihan ikon dekoratif, penamaan baku "Promo Bulanan", serta kalkulasi real-time ringkasan konversi potongan nominal Rp vs persen (%) terhadap harga dasar produk.
  - [x] Implementasi & Penyempurnaan sistem **Komisi Afiliasi Produk** di `js/product-form.js`, `js/db.js`, & `css/admin.css` (2 mode: **Komisi Tunggal** & **Komisi Grosir** dengan selector unit `%` / `Rp`, minimal Qty paket & pembagian otomatis per satuan, helper text kalkulasi per pcs, baris grosir terkunci otomatis `readonly` (+1 dari baris sebelumnya), tombol tambah tingkat grosir dengan validasi baris terakhir, proteksi komisi terhadap harga produk, proteksi rentang order terhadap stok fisik tersedia, toggle aktivasi reaktif, tooltip popover informatif, syarat minimal nilai order, validasi ketat, dan auto-save draft).
  - [x] **Penyempurnaan Form Produk (Validasi Inline Komisi Grosir, Perbaikan Toggle P × L & Tooltip SaaS, Fitur Saran Ukuran Maksimal 6, dan Pemulihan Persistensi Label Khusus Step 1)**:
    - **Validasi Inline Komisi Grosir (`js/product-form.js`)**: Menghapus toast pop-up mengambang merah pada penambahan tingkat komisi grosir, digantikan dengan indikator validasi inline langsung pada input `Max. Qty` (`border-red-500 focus:border-red-500`, teks merah kecil `"Wajib diisi"` atau `"Min. ${lastMin}"`, autofocus, dan auto-clear real-time saat pengguna mengetik angka valid).
    - **Perbaikan Blok Warna Toggle P × L & Tooltip SaaS (`css/admin.css` & `js/product-form.js`)**: Memperketat selektor toggle switch di `css/admin.css` agar `var(--color-primary)` hanya mengenai track toggle switch (`div.w-9`, `div.w-10`, `div.toggle-track`, dsb.), mengisolasi `<label>` toggle terpisah dari teks judul, dan memindahkan deskripsi panjang batas minimal harga jual & HPP ke dalam Tooltip (`?`) ringkas berstandar SaaS.
    - **Fitur Saran Ukuran Cepat (Maksimal 6 Ukuran) (`js/product-form.js` & `js/db.js`)**: Menambahkan sub-fitur preset ukuran (P × L) yang sering dipesan pada Komponen Utama Ukuran P × L lengkap dengan Tooltip (`?`), counter `0 / 6`, deretan chip ukuran `[P x L] ×`, auto-lock input saat mencapai 6 item, persistensi database & draft, serta chip interaktif di Mini PDP & Drawer Uji Coba yang otomatis mengisi input P × L dan menghitung harga real-time saat diklik.
    - **Pemulihan Persistensi Label Khusus Step 1 (`js/product-form.js` & `js/db.js`)**: Memperbaiki bug reset otomatis Label Khusus saat berpindah menu admin; memastikan `syncStateFromDOM()` tidak menimpa data saat Step 1 tersembunyi, menyimpan draft seketika (`saveDraftToStorage()`) pada setiap aksi label (ketik, preset chip, hapus, toggle), memulihkan nilai label dan status kuncian chip secara 100% saat form dimuat ulang, serta membersihkan warna statis emerald menjadi variabel tema CSS (`--color-primary`, `--color-primary-subtle`).
  - [x] **Penyempurnaan Form Produk Tahap 2 (Tutup Otomatis Batas Minimal P × L Saat OFF, Banner Peringatan Uji Coba Kompak di Dalam Modal Pratinjau, Desain Pratinjau Tanpa Radius & Bottom Split Bar Baru, serta Otomatisasi Shadcn Select / Accordion di Drawer)**:
    - **Tutup Otomatis Batas Minimal P × L Saat OFF (`js/product-form.js`)**: Kontainer input batas minimal harga jual (`#container-min-price-inputs`) dan modal/HPP (`#container-min-hpp-inputs`) disembunyikan penuh dengan class `hidden` saat toggle OFF (`!checked`), dan otomatis dibuka saat toggle ON (`checked`) tanpa `opacity-40` maupun `pointer-events-none`.
    - **Peringatan Mode Uji Coba Kompak di Dalam Pratinjau (`js/product-form.js`)**: Menghapus `App.showToast(...)` yang melayang keluar menutupi header, digantikan banner peringatan inline kompak (`#preview-test-mode-alert` & `#preview-test-mode-alert-mob`) tepat di bawah tab Pratinjau / Uji Coba dengan tombol tutup `×` dan auto-hide 6 detik.
    - **Pratinjau Detail Produk (Mini PDP) Tanpa Radius & Split Bottom Bar Baru (`js/product-form.js` & `css/admin.css`)**: Menghilangkan border-radius melengkung (`rounded-none` / `border-radius: 0 !important;`) pada kontainer kartu Mini PDP, foto produk, drawer sheet, dan bottom bar. Merombak footer bar menjadi layout modern full-bleed split bar (sisi kiri 42% latar putih berisi ikon Chat WhatsApp dan Tambah Keranjang dipisah garis vertikal pendek dalam `--color-primary`, sisi kanan 58% tombol utama `Beli Sekarang` edge-to-edge dengan warna `--color-primary`).
    - **Otomatisasi Pintar Tampilan Variasi di Drawer Uji Coba (`js/product-form.js` & `css/admin.css`)**: Logika cerdas perenderan grup variasi di drawer pemilihan variasi:
      - **Kondisi 1 (Mode Shadcn UI Custom Select Popover)**: Terpicu saat 4 variasi aktif dan semua variasi memiliki > 10 opsi. Menggunakan custom trigger button + popover dropdown bersih dengan centang aktif `--color-primary`.
      - **Kondisi 2 (Mode Accordion dengan Chip Opsi)**: Terpicu saat (4 variasi aktif & semua variasi memiliki <= 10 opsi) ATAU (2–3 variasi aktif & salah satu variasi memiliki > 15 opsi). Menampilkan header baris klik (`[Nama Variasi] (Nilai Terpilih) >`) yang bisa di-toggle collapse/expand dengan body berisi tombol chip opsi asli.
      - **Kondisi Default**: Menampilkan daftar variasi dan chip opsi terbuka standar untuk kondisi lainnya.
  - [x] **Penyempurnaan Form Produk & Drawer Uji Coba Bagian 1 (`js/product-form.js`, `css/admin.css`, `admin.html`)**:
    - **Penyeragaman Tooltip & Pembersihan Native Tooltip (`js/product-form.js` & `css/admin.css`)**: Menghapus atribut HTML `title` dan `aria-label` yang memicu native browser tooltip pada Komisi Afiliasi, Min. Qty, Min. Nilai Pesanan, Layanan Extras, dan Input Ukuran P × L. Menyeragamkan seluruh pop-up tooltip (`w-56 sm:w-64`, `p-2.5`, `bg-slate-900 text-white text-[11px] leading-relaxed rounded-md shadow-lg`) identik dengan seksi Pengiriman.
    - **Zero Border & Zero Radius pada Input Ukuran dan Qty di Drawer (`js/product-form.js` & `css/admin.css`)**: Menghilangkan seluruh garis border dan sudut lengkung pada input ukuran P × L (`#input-shopee-dim-p`, `#input-shopee-dim-l`) serta stepper Qty (`#btn-shopee-qty-minus`, `#input-preview-test-qty`, `#btn-shopee-qty-plus`) menjadi flat clean surface (`border-0 !important; border-radius: 0 !important; outline: none; shadow-none;`).
    - **Perbaikan Kursor Tombol Minus Qty (`updateDrawerQtyButtonsState`)**: Menyinkronkan status `disabled` dan kursor tombol minus secara dinamis; ketika Qty > minOrderQty, class `opacity-40 cursor-not-allowed` langsung dicopot dan tombol menjadi `cursor-pointer`, serta sebaliknya jika Qty mencapai batas minimal.
    - **Sistem Accordion Variasi Single-Open & Smart Auto-Advance**: Menjadikan pembukaan akordeon variasi di drawer bersifat eksklusif (hanya maksimal 1 akordeon terbuka dalam satu waktu), serta otomatis membuka akordeon variasi berikutnya begitu salah satu opsi varian dipilih pengguna.
  - [x] **Penyempurnaan Form Produk Bagian 2: Input Spesifikasi di Step 2 & Bottom-Sheet Drawer "Spesifikasi" di Pratinjau Detail Produk (`js/product-form.js`, `js/db.js`, `css/admin.css`, `admin.html`)**:
    - **Atribut State & Input Spesifikasi di Step 2 (`js/product-form.js` & `js/db.js`)**: Menambahkan atribut state `brand`, `product_origin`, `warranty_period` (default: "Tidak Ada Garansi"), `warranty_type`, `is_preorder`, `preorder_days` pada `primaryState`, `resetFormState()`, `loadProductForEdit()`, dan `syncStateFromDOM()`. Di kartu Step 2 (`#card-step2-others`), menambahkan input teks Merek (`#input-product-brand`), dropdown Asal Produk (`#select-product-origin`), dropdown Masa Garansi (`#select-warranty-period`), dropdown kondisional Jenis Garansi (`#container-warranty-type` & `#select-warranty-type`), toggle & estimasi hari Pre-Order (`#toggle-is-preorder` & `#input-preorder-days`), serta info read-only lokasi pengiriman toko seller (`Dikirim Dari` otomatis dari `DB.getSettings()`). Seluruh data terhubung dan dipersistensikan penuh di `js/db.js` (`addProduct` dan `updateProduct`).
    - **Baris Pemicu "Spesifikasi" di Pratinjau Mini PDP (`js/product-form.js`)**: Menempatkan baris pemicu interaktif `.btn-open-spec-drawer` tepat di atas seksi Deskripsi Produk dengan label "Spesifikasi", teks ringkasan atribut `(Stok, Merek, Garansi, Dikirim Dari...)`, dan ikon chevron kanan (`bi-chevron-right`). Dapat diklik pada mode Pratinjau maupun mode Uji Coba (di desktop aside maupun mobile preview sheet).
    - **Desain & Aturan Tampil Kondisional Drawer Spesifikasi (`js/product-form.js` & `css/admin.css`)**: Membangun bottom-sheet drawer spesifikasi di dalam `#preview-scoped-modal-root` (desktop) dan `#preview-scoped-modal-root-mob` (mobile) dengan header judul rata tengah `"Spesifikasi"` dan border bawah tegas, body 2 kolom (label kiri 42% `text-slate-500`, nilai kanan 58% `text-slate-800 font-medium`, dipisahkan `divide-y divide-slate-100`) yang menampilkan secara kondisional: Stok (Tersedia vs Habis merah), Min. Pembelian (hanya jika > 1), Harga Grosir (hanya jika ada tier valid), Kelipatan Pembelian (hanya jika > 1), Merek (nilai atau "-"), Masa Garansi (pilihan seller atau "Tidak Ada Garansi"), Jenis Garansi (hanya jika masa garansi bukan "Tidak Ada Garansi"), SKU Induk (hanya jika tidak kosong), Pre-Order (hanya jika aktif), Asal Produk (nilai atau "-"), dan Dikirim Dari (kota toko seller).
    - **Footer Tombol CTA "Ok" & Animasi Halus (`js/product-form.js` & `css/admin.css`)**: Tombol penuh edge-to-edge `#btn-close-spec-drawer` berlabel `"Ok"` dengan sudut tegas `rounded-none`, warna dinamis `var(--color-primary)` (hover `var(--color-primary-hover)`), dan penutupan mulus saat tombol "Ok" atau area backdrop diklik.
  - [x] **Penyempurnaan Form Produk Bagian 3: Scoping Lebar Drawer & Modal Uji Coba Sesuai Pratinjau, Smart Tooltip Clamping Mobile, Input Manual Asal Produk & Masa Garansi, Serta Hirarki Lokasi Otomatis Seller vs Buyer (`js/product-form.js`, `js/utils.js`, `js/db.js`, `js/pdp.js`, `css/admin.css`, `admin.html`)**:
    - **Scoping Lebar Drawer & Overlay Simulasi Sesuai Lebar Kontainer Pratinjau (`js/product-form.js` & `css/admin.css`)**: Memindahkan `#preview-scoped-modal-root` (desktop) dan `#preview-scoped-modal-root-mob` (mobile) ke dalam wrapper bingkai pratinjau (`<div class="w-full max-w-[260px] relative overflow-hidden">`) berdampingan langsung dengan `#card-live-preview-box` dan `#mobile-card-preview-container`. Menerapkan aturan CSS `position: absolute !important; inset: 0 !important; width: 100% !important; max-width: 100% !important; overflow: hidden !important;` pada `#preview-scoped-modal-root`, `#preview-scoped-modal-root-mob`, `.mini-pdp-card`, serta `.mini-pdp-drawer-root`, `.spec-drawer-sheet`, dan `.mini-pdp-drawer-sheet`, sehingga di layar HP sekalipun seluruh drawer dan modal uji coba terkunci presisi 100% mengikuti lebar kartu pratinjau (tidak pernah melebar 100vw).
    - **Smart Boundary Clamping & Wrap Tooltip Mobile (`js/product-form.js` & `css/admin.css`)**: Menerapkan fungsi helper `clampTooltipToViewport` yang secara dinamis menghitung `getBoundingClientRect()` terhadap `window.innerWidth`. Menggeser posisi tooltip secara otomatis jika sisi kiri `< 12px` (`shiftX = 12 - left`) atau jika sisi kanan `> window.innerWidth - 12px` (`shiftX = (window.innerWidth - 12) - right`). Pada `css/admin.css` `@media (max-width: 640px)`, menetapkan `max-width: calc(100vw - 32px) !important; white-space: normal !important; word-break: break-word !important;` sehingga seluruh tooltip (`.admin-help-tooltip` dan `.tooltip-popover`) tidak ada yang terpotong keluar batas layar HP.
    - **Asal Produk Input Teks Manual & Masa Garansi Fleksibel (`js/product-form.js` & `js/db.js`)**:
      - Mengubah Asal Produk menjadi input teks manual (`#input-product-origin`, tinggi `h-9`, `rounded-md`, placeholder `"Contoh: Indonesia, Lokal, Impor..."`). Tampil apa adanya jika diisi seller atau `"-"` jika dikosongkan.
      - Mengubah Masa Garansi menjadi 1 baris kompak: Dropdown satuan/status (`#select-warranty-unit`: `Tidak Ada Garansi`, `Hari`, `Bulan`, `Tahun`, `Seumur Hidup`) + input angka durasi (`#input-warranty-duration`). Input durasi hanya tampil jika unit `Hari`, `Bulan`, atau `Tahun`.
      - Menyimpan `warranty_unit`, `warranty_duration`, dan gabungan `warranty_period` ke `primaryState`, `localStorage`, serta database (`createProduct` & `updateProduct`), lengkap dengan parser `parseWarrantyPeriod` saat memuat data produk lama untuk edit.
    - **Penghapusan "Dikirim Dari" di Form, Petunjuk Lokasi Toko di Pengiriman, & Hirarki Lokasi Otomatis Seller vs Buyer (`js/utils.js`, `js/product-form.js`, `js/pdp.js`, `js/db.js`)**:
      - Menghapus kotak info statis "Dikirim Dari" dari kartu `Lainnya & Konfigurasi Tambahan` (`#card-step2-others`).
      - Menambahkan baris informasi ramah pengguna di bagian atas kartu Pengiriman (`#card-step2-shipping`): *"Lokasi asal pengiriman otomatis mengikuti lokasi toko Anda. Pastikan lokasi telah diaktifkan dan dilengkapi pada menu Akun / Pengaturan Toko"* lengkap dengan link cepat menuju `settings.html`.
      - Membangun helper terpusat `Utils.formatDynamicSellerLocation(sellerLocation, buyerLocation)` di `js/utils.js` yang mengimplementasikan 6 aturan hirarki perbandingan lokasi: (1) Luar Negara Seller $\rightarrow$ Nama Negara (`"Indonesia"`), (2) Satu Negara beda Provinsi $\rightarrow$ Provinsi (`"Jawa Timur"`), (3) Satu Provinsi beda Kota/Kabupaten $\rightarrow$ Kota/Kabupaten (`"Kab. Lamongan"`), (4) Satu Kota beda Kecamatan $\rightarrow$ Kecamatan (`"Kec. Laren"`), (5) Satu Kecamatan dengan Seller $\rightarrow$ Desa/Kelurahan (`"Desa Laren"`), dan (6) Fallback default (mode pratinjau / buyer belum login) $\rightarrow$ Kota/Provinsi toko seller yang tersimpan di pengaturan.
      - Mengintegrasikan hirarki lokasi otomatis ini pada Drawer Spesifikasi Pratinjau Mini PDP (`js/product-form.js`) dan Tab Spesifikasi Pembeli (`js/pdp.js`).
    - **Cache Version Bump**: Menaikkan versi query string aset pada `admin.html` menjadi `?v=6.3`.
  - [x] **Penyempurnaan Form Produk Bagian 4 (Tahap 1): Pemisahan Kartu & Subnavbar "Spesifikasi", Perbaikan Z-Index Subnavbar Mobile, Warna Brand pada Blok Teks & Judul Kartu, serta Input Stok Tunggal Combo "Unlimited" (`js/product-form.js`, `css/admin.css`, `admin.html`)**:
    - **Pemisahan Kartu "Spesifikasi" Mandiri (`#card-step2-specs`) & Subnavbar Step 2 (`js/product-form.js`)**: Mengeluarkan seluruh field spesifikasi (*Kondisi Produk, SKU Induk, Barcode/EAN, Merek, Asal Produk, Masa Garansi, Jenis Garansi, Pre-Order*) dari `#card-step2-others` dan menjadikannya kartu seksi mandiri baru `#card-step2-specs` tepat di antara `#card-step2-description` dan `#card-step2-others`. Menghilangkan ikon lama `bi-card-checklist` dan sub-judul lama `"Spesifikasi Tambahan & Garansi"` menjadi judul kartu standar `"Spesifikasi"`. Menambahkan tombol tab `"Spesifikasi"` pada subnavbar Step 2 (`#step2-subnav-links`) serta mendaftarkan `'card-step2-specs'` ke scrollspy `handleStep2ScrollSpy()` dan observer `initStep2SubnavObserver()`.
    - **Perbaikan Hirarki Z-Index Subnavbar & Sidebar Mobile (`css/admin.css` & `admin.html`)**: Mengubah `z-index` subnavbar `#step2-subnav`, `#step2-subnav-sticky`, `#step2-subnav-fixed`, dan `.product-form-subnav` menjadi `z-index: 25 !important;` agar berada di bawah topbar dropdown, backdrop sidebar (`z-index: 60 !important;`), dan sidebar menu mobile (`z-index: 70 !important;`), sehingga subnavbar tidak lagi menembus ke depan sidebar saat menu mobile dibuka.
    - **Warna Brand Dinamis pada Blok Teks (`::selection`) & Judul Kartu Seksi (`css/admin.css` & `js/product-form.js`)**: Mengganti seleksi teks hijau statis dengan aturan CSS dinamis `::selection` menggunakan `background-color: var(--color-primary-subtle) !important; color: var(--color-primary) !important;` (selaras dengan hover menu lembut). Menerapkan warna brand dinamis (`color: var(--color-primary) !important;`) pada seluruh judul utama kartu seksi Step 1 dan Step 2.
    - **Input Stok Produk Tanpa Variasi Combo "Unlimited" Tanpa Checkbox (`js/product-form.js`)**: Menghilangkan checkbox `#chk-unlimited-stock` lama beserta labelnya. Mengubah input `#input-stock-qty` menjadi komponen custom combobox modern (acuan Shadcn UI) dengan tombol clear `×` (`#btn-clear-stock-qty`) dan popover saran cepat `"Unlimited"`. Menyinkronkan `primaryState.is_unlimited_stock` dan `primaryState.stock`, serta memperbarui `getProductStockInfo()`, `syncStateFromDOM()`, `validateSingleStock()`, dan `validateForm()`.
    - **Standarisasi Komponen Input, Select & Accordion**: Menetapkan bahwa sistem Shadcn UI Select (`https://ui.shadcn.com/docs/components/base/select`) dan Single-Open Accordion menjadi acuan desain baku tunggal bagi seluruh tipe kontrol `input & select` dan `accordion` di aplikasi agar antarmuka konsisten dan profesional.
    - **Cache Version Bump**: Menaikkan cache query string menjadi `?v=6.4` pada `admin.html`.
  - [x] **Penyempurnaan Form Produk Bagian 5 (Tahap 1): Pemisahan 7 Kartu Mandiri Step 2, Pembersihan Garis Dobel & Garis Pemisah, Kondisional Lokasi Pengiriman, Popover "Unlimited" Stok & Maks Pembelian, serta Tabel Spesifikasi Manual (`js/product-form.js`, `js/db.js`, `js/pdp.js`, `admin.html`)**:
    - **Pemisahan 7 Kartu Mandiri Sejajar Step 2 (`js/product-form.js`)**: Memastikan ke-7 bagian utama Step 2 (`#card-step2-info`, `#card-step2-sales`, `#card-step2-shipping`, `#card-step2-promo`, `#card-step2-description`, `#card-step2-specs`, `#card-step2-others`) berstatus kartu putih mandiri (`.step2-section-card bg-white rounded-lg p-4 sm:p-6`) yang berada pada level DOM sejajar (*direct siblings*) tanpa sarang kartu (*zero nested cards*). Menyeragamkan judul kartu pengiriman menjadi ringkas `"Pengiriman"` dan kartu lainnya menjadi ringkas `"Lainnya"`.
    - **Pembersihan Garis Dobel & Garis Pemisah Berlebih (`js/product-form.js` & `css/admin.css`)**: Menghilangkan garis `border-b` pada header kartu seksi Step 1 dan Step 2 serta garis `border-t` / `border-b` pada blok pertama di bawahnya sehingga tidak ada lagi garis dobel di Informasi Penjualan dan Lainnya. Menghapus `<hr class="border-slate-100" />` dan garis pemisah horizontal antar baris input di Spesifikasi dan Penjualan, serta menghapus bingkai kotak luar ber-border pada blok `Sistem Pre-Order (PO)` untuk mencapai permukaan *clean flat*.
    - **Kondisional Tampil Lokasi Pengiriman Toko (`js/product-form.js`)**: Menghilangkan kotak info besar ber-border di kartu Pengiriman. Menggantikannya dengan pengecekan reaktif lokasi toko di `DB.getSettings()`; jika lokasi telah terisi valid dan `show_location !== false`, seluruh teks/kotak disembunyikan 100%. Jika belum diatur, menampilkan baris peringatan ringkas berlabel `"Lokasi Belum Diatur"` lengkap dengan tautan cepat menuju `settings.html`.
    - **Perbaikan Popover Saran "Unlimited" Stok & Maks Order Serta Pembersihan Teks Bantuan (`js/product-form.js`)**: Menghapus teks instruksi bantuan kecil di bawah kedua input. Menyeragamkan nilai rekomendasi menjadi `"Unlimited"` dengan popover Shadcn UI (`z-50`, posisi `absolute`, `rounded-md`, bayangan lembut). Mengikat event listener melalui delegasi global (`focusin`, `click`, `input`, pemilihan item saran) sehingga mengeklik atau memfokuskan `#input-stock-qty` maupun `#input-normal-max-order` langsung memunculkan saran popover dan mengekliknya langsung mengisi `"Unlimited"`, menyinkronkan state, dan menyimpan draft.
    - **Tabel Spesifikasi Manual `[Judul] [Keterangan]` dengan Combobox Saran Cepat (`js/product-form.js`, `js/db.js`, `js/pdp.js`)**: Merampingkan field inti statis di bagian atas kartu Spesifikasi (Baris 1: Merek, Masa Garansi & Jenis Garansi; Baris 2: Kondisi Produk & Pre-Order tanpa kotak border). Membangun tabel dinamis `#custom-specs-table` (`#custom-specs-tbody`) berisi Kolom Judul (Combobox Shadcn dengan 8 pilihan saran cepat: *Dimensi P×L×T, Bahan / Material, Asal Produk, SKU Induk, Berat Bersih, Finishing / Tekstur, Ketebalan, Isi per Paket* atau input teks bebas), Kolom Keterangan (input manual), dan tombol hapus baris. Menyediakan tombol `+ Tambah Baris Spesifikasi` (maksimal 10 baris dengan counter dinamis). Data dipersistensikan pada `primaryState.custom_specs`, disinkronkan ke `localStorage` draft, disimpan di `DB` (`createProduct` & `updateProduct`), serta terintegrasi pada Drawer Spesifikasi Pratinjau Mini PDP dan Tab Spesifikasi Pembeli di `js/pdp.js`.
    - **Cache Version Bump**: Menaikkan cache query string menjadi `?v=6.5` pada `admin.html`.
  - [x] **Penyempurnaan Form Produk Bagian 6 (Tahap 2): Hotfix Pemisahan 7 Kartu Step 2 Saat Aktif, Arahkan Tautan Lokasi ke Menu Akun, Otomatisasi 5-10 Baris Drawer Spesifikasi, dan Border-Radius Atas Drawer (`js/product-form.js`, `css/admin.css`, `js/pdp.js`, `admin.html`)**:
    - **Hotfix Pemisahan 7 Kartu Mandiri Saat Aktif (`js/product-form.js` & `css/admin.css`)**: Memperbaiki unclosed tag `<div>` pada `#card-custom-dimension-pxl` di `renderCustomDimensionCard()` dan penutupan `</label>` pada `card-step2-shipping`. Memastikan ke-7 kartu (`#card-step2-info`, `#card-step2-sales`, `#card-step2-shipping`, `#card-step2-promo`, `#card-step2-description`, `#card-step2-specs`, `#card-step2-others`) berstatus direct siblings di level DOM (depth=1) baik saat belum aktif (locked) maupun saat aktif (unlocked). Menerapkan styling `margin-bottom: 1rem !important; background-color: #ffffff !important; border-radius: 0.5rem !important;`, dan parent container `#step-pane-2` / `#step2-cards-container` dengan background `#f8fafc` (`bg-slate-50`) serta `display: flex !important; flex-direction: column !important; gap: 1rem !important;`.
    - **Eliminasi `settings.html` & Integrasi Navigasi Internal Menu Akun (`js/product-form.js` & `js/pdp.js`)**: Menghapus seluruh tautan dan redirect ke `settings.html` pada `renderShippingLocationNotice()` dan `js/pdp.js`. Mengubah tautan menjadi tombol internal `.btn-goto-account-settings` yang secara otomatis memicu navigasi ke menu Akun yang sudah ada di sidebar `admin.html` via `AdminApp.navigate('account')` atau `navAccount.click()`.
    - **Otomatisasi Drawer "Spesifikasi" (Min 5, Max 10 Baris) (`js/product-form.js` & `js/pdp.js`)**: Menyusun 6 baris wajib (`Stok`: Tersedia/Habis, `Kondisi`: Baru/Bekas dari `#select-prod-condition`, `Merek`: isian atau "-", `Jenis Garansi`: jenis garansi aktif atau "Tidak Ada Garansi", `Produk Custom`: Ya jika Input Ukuran P×L atau Layanan Extra aktif, `Dikirim Dari`: kota toko seller). Baris `Masa Garansi` hanya muncul jika garansi aktif. Format baris `Pre-Order` murni durasi hari (cth: `"7 Hari"`, tanpa kata "Ya/Tidak"). Menambahkan baris-baris kondisional dan tabel `custom_specs`, serta membatasi total baris maksimal 10 baris (`.slice(0, 10)`). Logika disinkronkan secara identik ke Tab Spesifikasi `js/pdp.js`.
    - **Border-Radius Atas Drawer & Penyeragaman Tombol "Oke" (`js/product-form.js`, `css/admin.css`, `js/pdp.js`)**: Menerapkan border radius elegan pada kedua sudut atas (`border-radius: 1rem 1rem 0 0 !important;` / `rounded-t-2xl rounded-b-none`) baik pada Drawer Spesifikasi (`.spec-drawer-sheet`) maupun Drawer Beli Sekarang / Masukkan ke Keranjang (`.mini-pdp-drawer-sheet`). Menghapus aturan `border-radius: 0` pada drawer sheet dan tombol penutup di `css/admin.css`. Mengubah teks tombol penutup menjadi `"Oke"` dan menyeragamkan styling, tinggi, padding, dan efek hover/active dengan `.btn-shopee-submit`.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=6.6`.
  - [x] **Hotfix Darurat Form Produk: Penghentian Kebocoran Step 2 di Bawah Step 1 & Penyelarasan Lebar Kontainer Kartu Step 2 dengan Step 1 (`js/product-form.js`, `css/admin.css`, `admin.html`)**:
    - **Pencegahan Kebocoran Step 2 di Bawah Step 1 (`css/admin.css` & `js/product-form.js`)**: Menghapus aturan `display: flex !important;` pada `#step-pane-2` dan `#step-pane-1` yang sebelumnya menimpa class utility Tailwind `.hidden`. Menerapkan aturan strict CSS visibility `#step-pane-1.hidden, #step-pane-2.hidden, #step2-subnav-fixed.hidden, #step2-content-wrapper.hidden, .hidden { display: none !important; }` dan `#step-pane-1:not(.hidden), #step-pane-2:not(.hidden) { display: block !important; }`. Di `js/product-form.js`, memperketat `updateStepVisibility(step)` agar saat `currentStep === 1`, `#step-pane-1` berstatus tampil (`block`), sedangkan `#step-pane-2` dan `#step2-subnav-fixed` wajib tersembunyi (`hidden`) serta mengosongkan `innerHTML` Step 2 untuk proteksi ganda (*defense-in-depth*). Saat `currentStep === 2`, `#step-pane-1` disembunyikan (`hidden`) dan `#step-pane-2` dirender rapi.
    - **Penyelarasan Lebar Kontainer Kartu Step 2 dengan Step 1 (`js/product-form.js` & `css/admin.css`)**: Membungkus ke-7 kartu mandiri Step 2 (`#step2-cards-container`) dan tombol footer aksi (`#step2-footer-actions`) di dalam `#step2-content-wrapper`, terpisah dari subnavbar `#step2-subnav-fixed` yang tetap membentang penuh (*full-width edge-to-edge*). Menerapkan ukuran lebar, `max-width`, dan padding horizontal yang 100% identik dengan Step 1 (`padding: 0 1.5rem !important;` pada desktop/tablet dan `padding: 0 0.375rem !important;` pada mobile), dengan jarak antar kartu vertikal konsisten `gap: 1rem` di atas kanvas `#f8fafc`. Menghapus duplikasi padding pada `#step2-cards-container` di media query desktop sehingga kartu Step 2 sejajar lurus presisi dengan kartu Step 1.
    - **Pencegahan Reference Error `bindCustomSpecsEvents` (`js/product-form.js`)**: Mendefinisikan fungsi `bindCustomSpecsEvents()` untuk menangani aksi penambahan baris spesifikasi manual (`#btn-add-custom-spec-row`, maksimal 10 baris) dan penghapusan baris (`.btn-delete-spec-row`) beserta sinkronisasi reaktif data ke state dan draft storage.
  - [x] **Penyelarasan Presisi Lebar Kontainer Kartu Step 2 dengan Step 1 & Penyeragaman Jarak Vertikal Sub-Navbar Serta Antar-Section (`js/product-form.js`, `css/admin.css`, `admin.html`)**:
    - **Penyelarasan 100% Lebar Kontainer Kartu Step 2 dengan Step 1 (`css/admin.css` & `js/product-form.js`)**: Mengeliminasi seluruh aturan CSS `padding: 0 !important;` pada `#step2-cards-container` di media query desktop (min-width: 640px dan min-width: 1024px) yang sebelumnya menyebabkan kartu Step 2 melebar hingga tepi (48px lebih lebar dari Step 1). Menerapkan `padding-left: 1.5rem !important; padding-right: 1.5rem !important; width: 100% !important; max-width: 100% !important; margin-left: auto !important; margin-right: auto !important;` yang 100% identik antara `#step-pane-1` dan `#step2-cards-container` pada desktop, serta `padding-left: 0.375rem !important; padding-right: 0.375rem !important;` pada mobile. Memindahkan kontainer footer tombol aksi `#step2-footer-actions` ke dalam `#step2-cards-container` sehingga batas fisik kiri dan kanan kartu dan tombol Step 2 persis presisi 100% sama dengan Step 1 tanpa pergeseran lebar sedekat 1 pixel pun.
    - **Penyeragaman Jarak Vertikal Sub-Navbar & Antar-Section (`css/admin.css` & `js/product-form.js`)**: Menghilangkan margin ganda (`margin-bottom: 0 !important; margin-top: 0 !important;`) pada sub-navbar `#step2-subnav-fixed`, seluruh kartu `.step2-section-card`, dan `#step2-footer-actions`. Menerapkan jarak vertikal yang seragam dan konsisten (`gap: 0.75rem !important;` / 12px) baik sebagai `padding-top: 0.75rem !important;` pada `#step2-cards-container` (jarak dari sub-navbar fixed ke kartu pertama `Informasi Produk`) maupun sebagai flex gap vertikal antar-kartu `.step2-section-card` dan tombol footer.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=6.8`.
  - [x] **Standarisasi Custom Combobox (Shadcn UI) di Step 1 & Step 2, Integrasi Edit Produk ke Form Baru, dan Modal Konfirmasi Batal Cerdas (`js/product-form.js`, `js/admin-app.js`, `js/product-list.js`, `css/admin.css`, `admin.html`, `README.md`)**:
    - **Standarisasi Custom Combobox (Input & Pilih) Shadcn UI di Seluruh Form**: Mengeliminasi 100% elemen `<datalist>` dan atribut `list="..."` bawaan browser di Step 1 dan Step 2. Menerapkan komponen Custom Combobox seragam bergaya Shadcn UI (`rounded-md border border-slate-200 bg-white shadow-lg max-h-48 overflow-y-auto p-1 z-50` dengan scrollbar tipis halus) dengan hover & active state terikat variabel tema brand (`background-color: var(--color-primary-subtle); color: var(--color-primary);`), indikator centang aktif (`✓` / `bi-check2`), dan tombol bersihkan nilai (`×`). Seluruh opsi saran tampil lengkap saat input difokuskan/diklik dan dapat difilter secara real-time saat diketik manual. Terpasang konsisten pada Step 1 (*Label Khusus 1 & 2*) dan Step 2 (*Stok Produk, Maksimal Jumlah Pembelian, Max Order Tabel Variasi, Nama Grup Variasi 1–4, Layanan Extras, Merek, Asal Produk, dan Judul Spesifikasi*).
    - **Otomatisasi Klik Edit dari Menu Daftar Produk ke Form Baru (`ProductForm`)**: Mengintegrasikan seluruh pemicu tombol Edit (`.btn-edit-product`) pada tabel produk agar secara otomatis menyimpan menu asal (`lastActiveMenuBeforeForm = 'products'`), memuat data produk secara utuh ke dalam `primaryState` Step 1 & Step 2, membuka tampilan `view-product-form` pada Step 1, dan menyimpan snapshot kondisi awal (`initialEditSnapshot`) untuk perbandingan perubahan.
    - **Logika Tombol Batal & Modal Konfirmasi Cerdas (SaaS UX Writing)**:
      - **Skenario A (Tambah Produk Baru)**: Jika form masih kosong bersih, langsung menutup form dan membuka menu asal tanpa modal konfirmasi. Jika sudah terdapat data/nilai yang diisi, menampilkan modal konfirmasi *"Batalkan Pembuatan Produk Baru?"* dengan opsi `[Ya, Batalkan]` (membersihkan state, menghapus draft lokal `songer_add_product_draft`, dan kembali ke menu asal) serta opsi `[Tidak]` (menutup modal, seluruh data form terjaga utuh 100%).
      - **Skenario B (Edit Produk)**: Jika tidak ada perubahan nilai dari data awal produk (`!hasEditProductChanged()`), langsung keluar dan kembali ke menu Daftar Produk tanpa modal konfirmasi. Jika terdapat perubahan nilai, menampilkan modal konfirmasi *"Batalkan Perubahan Produk?"* dengan deskripsi *"Perubahan pada produk ini tidak akan disimpan."*
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=6.9`.
  - [x] **Standarisasi Popover Ramping Terkendali (`clean-datalist-popover`), Auto-Dismiss Scroll Luar, Opsi Lengkap Saat Berisi Nilai, Standar Unlimited & Tanpa Batas, serta Radius & Ikon List Variasi Produk (`js/product-form.js`, `css/admin.css`, `admin.html`, `docs/PRD_MASTER.md`, `README.md`)**:
    - **Sistem Popover Ramping Terkendali (`.clean-datalist-popover`) Bergaya Callout**:
      - Mengeliminasi 100% bug popup OS Chromium yang melayang lepas dari input saat halaman di-scroll dengan memindahkan atribut `list` ke `data-datalist-id` dan `data-datalist`, lalu menghapus atribut `list` (`input.removeAttribute('list')`) serta menyetel `autocomplete="off"`.
      - Desain popover ramping kompak (`min-w-[160px] max-w-[240px] w-max`, shadow lembut, border halus, latar putih, scrollbar tipis, dan dilengkapi segitiga penunjuk callout arrow di atas popover) tanpa header judul tambahan.
    - **Penanganan Scroll Luar (Auto-Dismiss saat Scroll Halaman)**:
      - Memasang listener `scroll` global (`passive: true, capture: true`) pada `window`, `document`, dan `#admin-main-viewport`. Jika scroll terjadi di luar `.clean-datalist-popover`, seluruh popover saran langsung ditutup seketika (`closeAllCleanDatalistPopovers()`) sehingga tidak pernah melayang atau terlepas dari posisi input. Scroll di dalam popover tetap berjalan lancar.
    - **Tampilan Seluruh Daftar Saran Saat Berisi Nilai**:
      - Saat pengguna mengeklik (`click`), memfokuskan (`focus`), atau menekan panah `▼` pada input, seluruh opsi saran tetap ditampilkan lengkap (tidak disembunyikan/difilter oleh nilai yang sudah ada) dan opsi yang cocok diberikan highlight lembut (`var(--color-primary-subtle)` & `var(--color-primary)`) beserta centang aktif (`bi-check2`).
      - Pemfilteran kata kunci hanya aktif saat pengguna mengetik huruf baru via keyboard. Jika ketikan cocok persis dengan salah satu opsi preset, seluruh opsi tetap ditampilkan di bawahnya.
    - **Seragamkan Kontrol Kanan (`▼` saat Kosong, `×` saat Berisi Nilai)**:
      - Saat input kosong (`value.trim() === ''`): Menampilkan anak panah `▼` (`.clean-datalist-arrow`) di kanan dalam input. Mengklik panah langsung memfokuskan input dan membuka menu saran lengkap.
      - Saat input berisi nilai (`value.trim() !== ''`): Panah `▼` disembunyikan otomatis dan digantikan oleh tombol silang `×` (`.btn-clear-datalist` / `.btn-clear-custom-label`).
      - Saat tombol `×` diklik: Nilai input dikosongkan, event `input` & `change` dipicu untuk sinkronisasi state/counter/chip/live preview, input kembali difokuskan, dan daftar saran lengkap langsung dibuka.
      - Terpasang seragam pada 9 elemen: Label Khusus 1 & 2, Teks Footer Model C, Stok Tanpa Variasi, Maksimal Pembelian, Max. Order Tabel Variasi, Nama Grup Variasi 1–4, Layanan Extras, Merek, Asal Produk, dan Judul Spesifikasi Manual.
    - **Kunci Nilai Saran `"Unlimited"` (Stok) & `"Tanpa Batas"` (Max. Order)**:
      - Stok Tanpa Variasi (`#input-stock-qty`): Menggunakan opsi `"Unlimited"`, tersinkronisasi dengan `primaryState.is_unlimited_stock = true` dan `primaryState.stock = null`.
      - Semua Input Max. Order (`#input-normal-max-order` dan `.combo-max-order-input`): Hanya menggunakan opsi `"Tanpa Batas"` (`#datalist-max-order-unlimited`), tersimpan akurat sebagai tanpa batas (`max_order = null`).
    - **List Variasi Produk: Sudut `rounded-md` Seragam & Bersih Tanpa Ikon**:
      - Menyeragamkan seluruh kontrol di dalam tabel List Variasi Produk (`#combination-matrix-section`) menjadi sudut tegas `rounded-md` (`border-radius: 0.375rem !important;`) pada `Min. Order`, `Max. Order`, `combo-scope-select`, `btn-open-specific-modal`, tombol `Harga Grosir`, dan tombol `Kelipatan Order`.
      - Menghapus seluruh elemen ikon (`<i class="bi ..."></i>`) pada tombol Harga Grosir (`.btn-open-wholesale-modal`) dan Kelipatan Order (`.btn-open-multiple-modal`), menyisakan teks bersih yang proporsional.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=7.4`.
  - [x] **Penyempurnaan Form Produk Bagian 7 (Tahap 2): Hapus Total Border & Radius Input di Drawer, Beri Radius Atas Drawer & Serasikan Tombol "Oke", Otomatisasi 5-10 Baris Spesifikasi, serta Bersihkan Garis Dobel Step 2 (`js/product-form.js`, `css/admin.css`, `js/pdp.js`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Hapus Tuntas Radius & Border Input di Dalam Drawer (`js/product-form.js` & `css/admin.css`)**:
      - Menghapus seluruh class `border`, `border-slate-*`, dan `rounded` pada stepper Jumlah Pesanan Utama (`#input-preview-test-qty`, `#btn-shopee-qty-minus`, `#btn-shopee-qty-plus`), input Panjang & Lebar P×L (`#input-shopee-dim-p`, `#input-shopee-dim-l`, `.dim-input-box`), dan stepper Qty Layanan Extras (`.extra-qty-stepper`, `.btn-shopee-extra-minus`, `.input-shopee-extra-qty`, `.btn-shopee-extra-plus`).
      - Menerapkan override CSS dengan spesifisitas tertinggi di `css/admin.css` (`border: 0 !important; border-radius: 0 !important; outline: none !important; box-shadow: none !important;`) dengan kontras warna latar abu-abu lembut (`bg-slate-100` pada wrapper/tombol dan `bg-slate-50` atau `bg-transparent` pada input).
    - **Border-Radius Atas Drawer (`rounded-t-xl`) & Penyeragaman Tombol "Oke" (`js/product-form.js` & `css/admin.css`)**:
      - Menerapkan border radius lengkung elegan hanya di kedua sudut atas (`border-top-left-radius: 0.75rem !important; border-top-right-radius: 0.75rem !important;` / `rounded-t-xl` / 12px) pada Drawer Spesifikasi (`.spec-drawer-sheet`), Drawer Beli Sekarang, dan Drawer Masukkan Ke Keranjang (`.mini-pdp-drawer-sheet`).
      - Mengubah teks tombol penutup di bagian bawah Drawer Spesifikasi (`#btn-close-spec-drawer`) menjadi `"Oke"` (bukan `"OK"`), dan menyeragamkan wrapper footer (`p-2.5 pt-0 shrink-0 bg-white`), tinggi tombol (`py-2.5`), font (`text-xs font-bold tracking-wide`), sudut (`rounded-xl`), serta warna latar `var(--color-primary)` dan hover `var(--color-primary-hover)` serasi 100% dengan tombol konfirmasi drawer checkout (`.btn-shopee-submit`).
    - **Otomatisasi 5–10 Baris Drawer Spesifikasi & Tabel Spesifikasi Manual (`js/product-form.js` & `js/pdp.js`)**:
      - Menyusun baris spesifikasi secara cerdas dengan aturan prioritas:
        - **Kelompok A (Wajib)**: `Stok` (Tersedia/Habis), `Merek` (isian atau "-"), `Jenis Garansi` (Garansi Toko / Tidak Ada Garansi), `Masa Garansi` (hanya tampil jika garansi aktif), `Produk Custom` ("Ya" jika custom dimension/extra service atau "Tidak"), `Dikirim Dari` (lokasi dinamis seller).
        - **Kelompok B (Kondisional & Manual)**: `Kondisi Produk` ("Baru" / "Bekas" dari `#select-prod-condition`), `Pre-Order` (durasi hari langsung tanpa "Ya/Tidak", cth: `"${days} Hari"`), `Min. Pembelian` (jika > 1), `Harga Grosir` (jika aktif), `Kelipatan Pembelian` (jika aktif), `Asal Produk`, `SKU Induk`, dan baris-baris dari Tabel Spesifikasi Manual (`custom_specs`) yang diisi oleh seller.
      - Membatasi total baris minimal 5 dan maksimal 10 baris (`rows.slice(0, 10)`). Logika disinkronkan secara identik ke Tab Spesifikasi `js/pdp.js`.
      - Tabel Input Spesifikasi Manual di kartu `#card-step2-specs`: Menggunakan `.clean-datalist-popover` (`data-datalist-id="datalist-spec-titles"`) dengan 8 saran cepat (*Dimensi (PxLxT), Bahan, Berat Bersih, Finishing, Ketebalan, Isi per Paket, Asal Produk, SKU Induk*), input keterangan, tombol `+ Tambah Baris Spesifikasi` (`#btn-add-spec-row`), dan tombol hapus per baris (`🗑`).
    - **Pembersihan Garis Dobel, Pemisah Berlebih, & Kotak Lokasi di Step 2 (`js/product-form.js`)**:
      - Memastikan 7 kartu utama Step 2 (`#card-step2-info`, `#card-step2-sales`, `#card-step2-shipping`, `#card-step2-promo`, `#card-step2-description`, `#card-step2-specs`, `#card-step2-others`) berstatus kartu putih mandiri terpisah tanpa nested cards.
      - Menghapus garis horizontal dobel di bawah judul `Informasi Penjualan` dan `Lainnya`.
      - Menghapus garis pemisah pembatas (`border-b` / `border-t`) yang mengapit textarea Deskripsi Produk dan kartu Spesifikasi, serta menghapus border kotak luar pada `Sistem Pre-Order (PO)`.
      - Mengeliminasi kotak ber-border lokasi toko di kartu Pengiriman. Jika lokasi valid, tidak menampilkan teks apa pun; jika belum diatur, menampilkan peringatan ringkas flat `"Lokasi Belum Setting"` dengan link cepat ke Pengaturan Akun.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=7.5`.
  - [x] **Penyempurnaan Form Produk Bagian 8 (Tahap 1): Pisahkan Datalist Ukuran PxL, Kunci Opsi Saran Terpakai, Perbaiki Posisi Tombol Hapus saat Muncul Error, dan Seragamkan Input Pilih Step 1 (`js/product-form.js`, `css/admin.css`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Pemisahan Datalist Khusus Ukuran PxL (`#datalist-dimension-labels`) (`js/product-form.js`)**: Memisahkan nilai saran khusus input "Nama Label Ukuran" dari daftar variasi umum (`datalist-variation-labels`), sehingga input PxL (`#input-custom-dimension-label`) kini memiliki datalist khusus beranggotakan 3 opsi presisi (*Masukkan Ukuran, Ukuran Spanduk, Ukuran Kain*) dengan placeholder informatif tanpa memicu duplikasi nama "Ukuran" dengan Variasi 1.
    - **Penguncian Opsi Saran yang Sudah Terpakai (`is-disabled-used`) (`js/product-form.js` & `css/admin.css`)**: Membangun mekanisme pendeteksi nilai aktif (`usedValues`) pada kelompok Judul Sesi Produk (Variasi 1–4, Layanan Extras, dan Label Ukuran PxL), kelompok Judul Spesifikasi Manual Step 2 (`.input-spec-title`), serta Label Khusus Step 1. Opsi yang cocok dengan nilai input aktif tetap diberi highlight tema dan centang aktif, sedangkan opsi yang sudah terpakai di input lain dalam kelompok dirender dengan class `.is-disabled-used` (`pointer-events: none; opacity: 0.45; cursor: not-allowed;` dengan teks dicoret dan badge `"Terpakai"` di sisi kanan) sehingga tidak bisa dipilih kembali.
    - **Presisi Tombol Hapus (`×`) & Panah (`▼`) Serta Perapian Pesan Error (`css/admin.css` & `js/product-form.js`)**: Mengunci posisi vertikal kontrol kanan (`.clean-datalist-arrow`, `.btn-clear-datalist`, `.btn-clear-custom-label`) pada `top: 19px !important; transform: translateY(-50%) !important;` sesuai separuh tinggi input 38px, sehingga saat pesan error validasi muncul di bawah kotak input, posisi tombol `×` dan `▼` tetap presisi 100% di tengah vertikal kotak input tanpa melorot. Merapikan tampilan pesan keterangan/error (`.label-dup-error-msg` dan `#custom-dimension-label-error`) menjadi inline bersih proporsional (`text-[11px] text-red-600 font-medium leading-tight` dengan ikon `bi-exclamation-circle`), mengeliminasi border kotak merah tebal.
    - **Penyeragaman Input Label Khusus & Footer di Step 1 (`js/product-form.js`)**: Menyeragamkan seluruh input saran di Step 1 (Label Khusus 1 & 2 `#input-custom-label-1`, `#input-custom-label-2`, serta Teks Footer Model C) ke arsitektur `.clean-datalist-popover`. Menampilkan panah `▼` saat kosong, menampilkan tombol `×` saat terisi, mengosongkan nilai serta memperbarui live preview kartu Step 1 dan membuka kembali popover saran saat `×` diklik, serta menampilkan seluruh opsi saran lengkap saat difokuskan/diklik. Mengintegrasikan pemanggilan `bindCleanDatalistPopovers` secara reaktif di akhir `renderStep1Content`.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=7.6`.
  - [x] **Penyempurnaan Form Produk Bagian 8 (Revisi Tahap 1 + Penyelesaian Tahap 2): Presisikan Posisi Vertikal Tombol Hapus Input, Bersihkan Tampilan Opsi Terpakai, Perbaiki Input Max Order & Stok Tanpa Panah & Default, Hapus Tuntas Border/Radius Drawer Pratinjau, serta Kosongkan Default Variasi 1 Opsi 1 (`js/product-form.js`, `css/admin.css`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Presisi Vertikal Tombol `×` dan Panah `▼` 100% Sejajar Teks Input (`css/admin.css` & `js/product-form.js`)**: Menghapus deklarasi statis `top: 19px !important;` dan membungkus elemen input beserta kontrol kanan ke dalam sub-wrapper `.clean-datalist-input-box` (`relative flex items-center w-full`) dengan aturan centering mutlak (`top: 0 !important; bottom: 0 !important; margin: auto !important; transform: none !important; height: 1.25rem; width: 1.25rem; display: inline-flex; align-items: center; justify-content: center;`). Mengganti icon `bi-x-lg` ke icon proporsional `bi-x text-sm leading-none flex items-center justify-center` sehingga silang `×` selalu sejajar presisi di titik tengah teks input apapun ketinggiannya (32px-38px).
    - **Pembersihan Tampilan Opsi Saran yang Sudah Terpakai (`js/product-form.js` & `css/admin.css`)**: Mengeliminasi efek coret (`line-through`) dan badge kotak `"Terpakai"`. Opsi yang telah terpakai di input lain kini ditampilkan rapi dan bersih dalam kondisi abu-abu nonaktif samar (`class="clean-datalist-item is-disabled-used w-full text-left px-3 py-1.5 text-xs text-slate-300 select-none"`) dengan aturan CSS `pointer-events: none !important; cursor: not-allowed !important; color: #cbd5e1 !important; background-color: transparent !important; text-decoration: none !important;`.
    - **Penyempurnaan Perilaku Input `Max. Order` & `Stok` (Tanpa Batas / Unlimited) (`js/product-form.js`)**: Menghilangkan paksaan nilai default `"Tanpa Batas"` pada saat inisialisasi awal produk maupun pada event `onblur`—nilai awal kini kosong murni `value=""` dengan `placeholder="Input/Pilih"`. Khusus untuk datalist 1-opsi (`datalist-max-order-unlimited` dan `datalist-stock-unlimited`), panah `▼` dan tombol silang `×` tidak lagi dirender dan menggunakan padding normal `pr-2.5`. Saran popover `"Tanpa Batas"` / `"Unlimited"` tidak pernah difilter saat user mengetik angka sehingga user bebas mengetik angka atau memilih `"Tanpa Batas"` kapan saja. Karakter non-digit otomatis dibersihkan saat pengetikan, dan nilai `"Tanpa Batas"` maupun `""` secara konsisten disimpan ke database sebagai `null`.
    - **Zero Border & Zero Radius pada Input Drawer Pratinjau Uji Coba (`css/admin.css` & `js/product-form.js`)**: Menambahkan blok aturan override spesifisitas maksimal di akhir `css/admin.css` untuk kondisi normal, `:hover`, `:focus`, `:focus-visible`, dan `:active` pada `#input-preview-test-qty`, stepper `-` `+`, `#input-shopee-dim-p`, `#input-shopee-dim-l`, `.dim-input-box`, `.extra-qty-stepper`, dan `.input-shopee-extra-qty`, menghilangkan seluruh sisa border, outline, radius melengkung, maupun ring glow hijau.
    - **Pengosongan Nilai Default Variasi 1 Opsi 1 (`js/product-form.js`)**: Menghapus penyalinan nama produk, harga jual normal, dan biaya modal normal ke Opsi 1 saat tombol `+ Variasi Produk` diaktifkan. Variasi 1 Opsi 1 dan Opsi 2 kini selalu diinisialisasi kosong murni (`name: ''`, `description: ''`, `price: ''`, `cost_price: ''`) dan menampilkan placeholder bersih (`Opsi 1`, `Keterangan`, `Harga Jual`, `Biaya Modal`) tanpa menampilkan angka `0` sebagai default jika belum diisi seller. Mengeliminasi seluruh sisa class utilitas warna statis `focus:bg-emerald-*`.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=7.7`.
  - [x] **Penyempurnaan Form Produk Bagian 9: Perbaikan Bug Ikon Panah (`▼`) & Silang (`×`) Bertumpuk, Pemosisi Fixed Popover Saran Tidak Terpotong Tabel, serta Saran 'Tanpa Batas' / 'Unlimited' Hanya Muncul Saat Input Kosong (`css/admin.css`, `js/product-form.js`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Eliminasi Bug Ikon Panah (`▼`) dan Silang (`×`) Bertumpuk (`css/admin.css` & `js/product-form.js`)**:
      - Memperbarui selector di `css/admin.css` agar aturan `display: inline-flex !important;` hanya berlaku pada elemen kontrol yang aktif (`:not(.hidden)`). Menambahkan aturan CSS eksplisit `.clean-datalist-arrow.hidden, .btn-clear-datalist.hidden, .btn-clear-custom-label.hidden, .btn-clear-datalist-input.hidden { display: none !important; visibility: hidden !important; pointer-events: none !important; }`.
      - Mencegah injeksi tombol silang ganda di `bindCleanDatalistPopovers` (`js/product-form.js`): mendeteksi keberadaan `.btn-clear-custom-label` atau `.btn-clear-datalist` yang sudah ada di wrapper/inputBox dan menggunakan elemen yang ada serta membersihkan elemen duplikat.
      - Menjalankan logika eksklusif mutlak di `syncClearAndArrowVisibility`: jika input kosong (`value.trim() === ''`), panah `▼` tampil dan tombol `×` disembunyikan; jika input berisi teks (`value.trim() !== ''`), panah `▼` disembunyikan dan tombol `×` ditampilkan. Sinkronisasi identik juga diterapkan ke slot Label Khusus Step 1 di `updateCustomLabelsLockState`.
    - **Pemosisi Popover Bebas Potong Menggunakan `position: fixed` Presisi (`js/product-form.js` & `css/admin.css`)**:
      - Mengubah arsitektur `.clean-datalist-popover` menjadi `position: fixed !important; z-index: 99999 !important;` dan menempelkannya langsung ke `document.body` saat dibuka (`openMenu()`).
      - Menghitung koordinat dinamis dari `input.getBoundingClientRect()` (`top: (rect.bottom + 6) + 'px'`, `left: rect.left + 'px'`, lebar sejajar input atau callout proporsional) sehingga popover saran tidak pernah lagi terpotong oleh `overflow: auto` / `overflow: hidden` pada kontainer tabel List Variasi Produk (`#combination-matrix-section`) maupun kartu form lainnya.
      - Menutup seluruh popover aktif otomatis saat halaman, viewport, atau kontainer tabel di-scroll baik vertikal maupun horizontal, serta membersihkan popover orphan jika input terkait dihapus dari DOM.
    - **Tampilan Saran 1-Opsi (`Max. Order` / `Stok`) Hanya Saat Input Kosong (`js/product-form.js`)**:
      - Pada datalist 1-opsi (`datalist-max-order-unlimited` / `"Tanpa Batas"` dan `datalist-stock-unlimited` / `"Unlimited"`), popover saran HANYA dibuka dan ditampilkan apabila input masih kosong murni (`value.trim() === ''`).
      - Begitu pengguna mengetik angka (`value.trim() !== ''`) atau memilih saran, popover langsung ditutup seketika (`closePopover()`).
      - Apabila pengguna menghapus isian hingga kembali kosong (`value.trim() === ''`), popover saran otomatis muncul kembali saat input berfokus/diklik.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=7.8`.
  - [x] **Penyempurnaan Form Produk Bagian 10 (Tahap 1): Eliminasi Keterangan Bawaan Min Order, Otomatisasi OFF Kustomisasi Ukuran (PxL) Saat Variasi Dihapus, dan Isolasi Memori Nilai Harga Jual & Biaya Modal Non-Variasi (`js/product-form.js`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Penghapusan Keterangan Bawaan Minimal Order (`js/product-form.js`)**: Menghilangkan teks `"Bawaan standar: 1"` di bawah input Minimal Jumlah Pembelian (`#input-min-order`) sehingga tampilan input sejajar rapi dan simetris dengan Maksimal Jumlah Pembelian.
    - **Otomatisasi Input Ukuran (PxL) Menjadi OFF Saat Variasi Dihapus (`js/product-form.js`)**: Mengingat fitur Kustomisasi Ukuran (PxL) hanya valid bila memiliki minimal 1 variasi aktif, di seluruh alur penghapusan variasi (`closeAndShiftVariationTier`, penutupan Variasi 1, tombol disable variasi, maupun sinkronisasi DOM), status PxL otomatis disetel ke `OFF` (`primaryState.has_custom_dimension = false`, `is_custom_dimension = false`, `enable_custom_dimension = false`), toggle `#toggle-custom-dimension` di-uncheck, panel konfigurasi PxL disembunyikan, state preview PxL direset, dan pratinjau live drawer diperbarui secara reaktif.
    - **Isolasi & Memori Nilai Harga Jual & Biaya Modal Antara Mode Non-Variasi vs Variasi (`js/product-form.js`)**:
      - Memisahkan dan mengisolasi memori nilai input Harga Jual dan Biaya Modal mode Tanpa Variasi (`_savedNonVariantPrice` dan `_savedNonVariantCostPrice`).
      - Nilai harga yang diketik di dalam variasi tidak akan pernah bocor atau meracuni mode Tanpa Variasi saat variasi dihapus.
      - **Skenario A**: Jika pengguna belum pernah mengisi harga di mode Tanpa Variasi -> menambah variasi & mengisi harga di variasi -> menghapus variasi, input Harga Jual dan Modal saat kembali ke mode Tanpa Variasi dipastikan tetap kosong murni (`""` / `null`) dan hanya menampilkan placeholder asli tanpa default angka `0` atau angka variasi.
      - **Skenario B**: Jika pengguna sudah pernah mengetik Harga Jual/Modal di mode Tanpa Variasi -> menambah variasi -> menghapus variasi lagi, nilai asli yang pernah diketik di mode Tanpa Variasi dipulihkan secara presisi dari memori terisolasi `_savedNonVariantPrice` dan `_savedNonVariantCostPrice`.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=7.9`.
  - [x] **Penyempurnaan Form Produk Bagian 10 (Tahap 2): Tata Letak Vertikal Harga Grosir & Kelipatan Pesanan, Tombol Tutup (✕) Saat Aktif, Garis Pembatas (Divider) Antar-Seksi, serta Penyeragaman Lebar & Gap 100% Seluruh Kartu Seksi (`js/product-form.js`, `css/admin.css`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Tata Letak Vertikal Teks Keterangan di Bawah Tombol Aksi (`js/product-form.js`)**:
      - Memindahkan teks `"Atur harga satuan lebih murah untuk pesanan bertingkat"` tepat di bawah tombol aksi `[+ Harga Grosir]` menggunakan layout kolom vertikal (`flex flex-col items-start gap-1`, teks `text-xs text-slate-400`).
      - Memindahkan teks `"Wajib kelipatan kuantitas (misal kelipatan 50 pcs)"` tepat di bawah tombol aksi `[+ Kelipatan Pesanan]` menggunakan layout kolom vertikal (`flex flex-col items-start gap-1`, teks `text-xs text-slate-400`).
    - **Penyembunyian Tombol Tambah Saat Aktif & Tombol Tutup Silang (✕) Sisi Kanan (`js/product-form.js`)**:
      - Pada bagian Harga Grosir: Saat diaktifkan, tombol `[+ Harga Grosir]` beserta teks keterangannya disembunyikan (`hidden`), lalu menampilkan header aktif dengan badge `"Aktif"` dan tombol silang penutup (`#btn-close-wholesale`, `✕`) di sisi kanan (`ml-auto`). Mengklik tombol `✕` menonaktifkan harga grosir (`primaryState.has_wholesale = false`), menyembunyikan tabel/form, dan memulihkan tombol `[+ Harga Grosir]` beserta keterangannya seperti semula.
      - Pada bagian Kelipatan Pesanan: Saat diaktifkan, tombol `[+ Kelipatan Pesanan]` beserta teks keterangannya disembunyikan (`hidden`), lalu menampilkan header aktif dengan badge `"Aktif"` dan tombol silang penutup (`#btn-close-order-multiple`, `✕`) di sisi kanan (`ml-auto`). Mengklik tombol `✕` menonaktifkan kelipatan pesanan (`primaryState.has_order_multiple = false`), menyembunyikan input kelipatan, dan memulihkan tombol `[+ Kelipatan Pesanan]` beserta keterangannya seperti semula.
    - **Penyisipan Garis Pembatas Horizontal Tipis (Divider) (`js/product-form.js`)**:
      - Menambahkan garis pembatas horizontal `<hr class="border-t border-slate-100 my-4" />` di antara baris Minimal/Maksimal Jumlah Pembelian dan bagian `+ Harga Grosir`.
      - Menambahkan garis pembatas horizontal `<hr class="border-t border-slate-100 my-4" />` di antara bagian `+ Harga Grosir` dan bagian `+ Kelipatan Pesanan`.
      - Garis pembatas tetap rapi dan konsisten baik saat Harga Grosir / Kelipatan Pesanan belum aktif maupun sedang dibuka.
    - **Penyeragaman Lebar & Gap 100% Seluruh Kartu Seksi Form Produk (`js/product-form.js` & `css/admin.css`)**:
      - Menghapus tag penutup `</div>` liar di baris input Maksimal Pembelian yang sebelumnya memutus hierarki `#single-product-purchase-settings` dan `#step2-cards-container` sebelum waktunya.
      - Mengembalikan ke-7 kartu seksi Step 2 (`#card-step2-info`, `#card-step2-sales`, `#card-step2-shipping`, `#card-step2-promo`, `#card-step2-description`, `#card-step2-specs`, `#card-step2-others`) dan footer aksi sebagai anak langsung dari kontainer flex vertikal `#step2-cards-container` dengan jarak seragam `gap: 0.75rem` (12px).
      - Menghilangkan anomali duplikasi padding pada `#step2-content-wrapper` di `css/admin.css` (`padding: 0 !important; margin: 0 !important;`) sehingga seluruh kartu seksi utama memiliki lebar (`width: 100%`), margin, padding, dan sudut `rounded-lg` yang 100% identik dan sejajar presisi dari kartu pertama hingga kartu terakhir.
    - **Otomatisasi Warna Dinamis (Zero Static Emerald)**: Menghapus seluruh class statis `emerald` pada tabel harga grosir dan panel kelipatan pesanan, beralih penuh ke variabel CSS tema `var(--color-primary)` dan `var(--color-primary-subtle)`.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=8.0`.
  - [x] **Penyempurnaan Form Produk Bagian 11: Otomatisasi Aturan Spesifik Variasi 2–4 di Pratinjau Uji Coba Mini PDP & Drawer, serta Kunci Posisi 'Dikirim Dari' Selalu Paling Bawah di Drawer Spesifikasi & PDP (`js/product-form.js`, `js/pdp.js`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Otomatisasi Aturan Spesifik Variasi 2–4 di Pratinjau Uji Coba & Drawer (`js/product-form.js`)**:
      - Menyediakan fungsi pemetaan filter cakupan variasi `getAllowedVariationOptions(matId, tierKey)` dan sinkronisasi `validateAndAdjustSpecificVariations()`.
      - Saat Variasi 1 (`Tier 1`) dipilih di kartu Mini PDP maupun di dalam Drawer Checkout (baik mode Chip tombol, Accordion, maupun Shadcn Popover Dropdown), opsi pada Variasi 2, 3, dan 4 yang tidak diizinkan oleh aturan spesifik otomatis disembunyikan (`hidden`), bukan sekadar dicoret atau dinonaktifkan (diperbarui pada SC-ADMIN-TRIAL-VARIATIONS-01).
      - Jika opsi yang sebelumnya sedang terpilih pada Variasi 2, 3, atau 4 tidak lagi valid setelah pengguna mengganti pilihan induk, sistem mengosongkan pilihan menjadi `null` tanpa pemilihan otomatis pengganti, serta menyembunyikan grup variasi jika seluruh induk telah terpecahkan namun tidak ada opsi yang tersedia (diperbarui pada SC-ADMIN-TRIAL-VARIATIONS-01).
      - Mengimplementasikan `resolveActiveCombinationRule()` untuk memecahkan aturan minimal pesanan (`min_order`), batas maksimal pesanan (`max_order`), kelipatan pesanan (`order_multiple`), dan tingkatan harga grosir (`wholesale_tiers`) berdasarkan kombinasi varian yang sedang aktif terpilih.
      - Menghubungkan perhitungan harga grosir dinamis di `updateShopeeDrawerLivePricing()` dengan indikator banner diskon grosir di drawer dan memperbarui status enabled/disabled tombol kuantitas `[-]` dan `[+]` via `updateDrawerQtyButtonsState()`.
    - **Penerapan Otomatisasi Variasi Spesifik pada Halaman Detail Produk Pembeli (`js/pdp.js`)**:
      - Menambahkan `updateFinishingAllowedState(selectedMatId)` pada konfigurator PDP: opsi finishing utama (`mainOptions`) otomatis difilter dan dinonaktifkan jika berada di luar cakupan spesifik bahan yang dipilih pembeli, serta otomatis mengarahkan pilihan ke opsi valid pertama.
    - **Kunci Posisi 'Dikirim Dari' Selalu Paling Bawah di Drawer Spesifikasi & Tab PDP (`js/product-form.js` & `js/pdp.js`)**:
      - Pada `buildProductSpecDrawerHtml()` (`js/product-form.js`) dan tab Spesifikasi produk (`js/pdp.js`), seluruh baris wajib, kondisional, dan baris manual seller dikumpulkan terlebih dahulu ke dalam `otherRows` (tanpa "Dikirim Dari").
      - `otherRows` dipotong maksimal 9 baris teratas (`otherRows.slice(0, 9)`), kemudian baris `Dikirim Dari` ditambahkan sebagai elemen penutup paling akhir (`finalRows.push({ label: 'Dikirim Dari', ... })`).
      - Menjamin 100% posisi `Dikirim Dari` selalu berada di urutan paling bawah (tepat di atas tombol CTA "Oke") dengan total baris tetap terkunci antara 5 hingga 10 baris.
    - **Cache Version Bump**: Menaikkan cache query string di `admin.html` menjadi `?v=8.1`.
  - [x] **Penyempurnaan Detail Produk Uji Coba Admin & Judul Dinamis Modal Ketersediaan Opsi (Task SC-ADMIN-TRIAL-VARIATIONS-01) (`js/product-form.js`, `js/variation-engine.js`, `docs/PRD_MASTER.md`)**:
    - **Penyelarasan Ketersediaan & Pemilihan Variasi pada Mode Uji Coba Admin**:
      - Mengacu pada konfigurasi `variation_dependencies` (V2 DAG) dan fallback warisan (`variation_scopes`) sebagai sumber kebenaran tunggal.
      - **Menyembunyikan Opsi Spesifik yang Tidak Tersedia**: Opsi variasi spesifik yang tidak memenuhi syarat pemicu (trigger) disembunyikan sepenuhnya (`hidden`), bukan sekadar dicoret (`line-through`) atau dinonaktifkan, di seluruh mode tampilan: Chip tombol, Accordion, dan Dropdown Popover Shadcn, baik pada kontainer pratinjau desktop (`#desktop-preview-sidebar`) maupun mobile sheet (`#mobile-preview-sheet`).
      - **Rekonsiliasi Pemilihan Turunan Tanpa Penggantian Otomatis**: Saat opsi induk diubah atau dikosongkan, seluruh opsi turunan yang tidak lagi valid dikosongkan menjadi `null` tanpa memilih opsi pengganti secara otomatis. Opsi umum/independen yang masih valid tetap dipertahankan.
      - **Penyembunyian Grup Variasi Kosong Terpecahkan (Resolved Absence)**: Jika seluruh pilihan induk telah dipilih namun tidak ada satu pun opsi yang tersedia pada variasi turunan (`allowedIds.length === 0`), kelompok variasi tersebut disembunyikan dan dianggap terpenuhi (satisfied) sehingga tidak memblokir validasi checkout, sembari membedakannya secara tegas dari kondisi induk yang belum dipilih (pending parent).
      - **Proteksi Event Listener & Keterangan Dinamis**: Opsi yang tersembunyi tidak dapat mengubah state melalui event klik, teks ringkasan akordeon/select segera sinkron, dan ringkasan keterangan opsi (`#drawer-selected-options-descriptions`) diperbarui reaktif tanpa menyisakan teks basi.
    - **Judul Dinamis Modal Ketersediaan Opsi (`#modal-option-dependency`)**:
      - Menampilkan format judul presisi: `Tipe Ketersediaan Opsi: [Nama Opsi] ([Judul Label Variasi])` (contoh: `Tipe Ketersediaan Opsi: CCC (Finishing)`).
      - Menyelesaikan nama opsi dan label variasi target secara dinamis dari input terkini seller (termasuk input unsaved) dengan fallback nomor variasi resmi.
    - **Revisi R1 (SC-ADMIN-TRIAL-VARIATIONS-01-R1)**:
      - **Pembatasan Mesin Bersama (Scoped Engine)**: Perilaku *grup kosong terpecahkan dianggap terpenuhi* (`isEmptyResolved`) dibatasi secara ketat hanya untuk pemanggil Admin eksplisit via opsi `{ context: 'admin' }` (atau `scope: 'admin'`). Pemanggil default/tanpa parameter (seperti `js/pdp.js` pada halaman pembeli dan unit test) tetap mempertahankan kontrak mesin bersama aslinya: kelompok variasi yang kosong tanpa aturan lewati (`isSkipped`) tetap dianggap belum lengkap (`isComplete: false`, tercatat dalam `missingTiers`, berstatus `unselected`).
      - **Ketepatan Kontrak Aturan Lewati (`skip_rules`)**: Menghapus properti fallback artefak pengujian (`trigger_id` / `trigger_option_id`) dari `isTierSkipped()` pada `js/variation-engine.js`. Kontrak aturan lewati dikembalikan murni mengevaluasi `rule.trigger_ids` bertipe array sesuai skema produksi pada `js/product-form.js`.
      - **Integritas Pekerjaan Sebelumnya**: Penyelarasan file sebelumnya dijelaskan secara transparan perihal ketiadaan baseline working buffer uncommitted independen di luar commit `25c0bc2`, tanpa spekulasi atau rekonstruksi liar.
    - *Catatan Verifikasi*: Logika runtime dan event/render telah diverifikasi lulus 16/16 pengujian Node.js serta pengujian unit verifikasi R1. Verifikasi visual tampilan/interaksi langsung di browser dicatat sebagai agenda verifikasi manual oleh pemilik proyek.
  - [x] **Penyempurnaan UI Pengaturan Opsi dan Max. Order (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Perapian Modal Ketersediaan Opsi (`#modal-option-dependency`)**:
      - Mempertahankan format judul presisi: `Tipe Ketersediaan Opsi: [Nama Opsi] ([Judul Label Variasi])` dengan dukungan *wrap* judul panjang (`break-words`) dan tombol tutup tetap stabil (`shrink-0`).
      - Menyederhanakan kontrol Umum/Spesifik menjadi satu kontrol terpadu sejajar yang ringkas dengan status visual terpilih yang tegas (indikator dot dan kontras warna tema).
      - Mengganti dua paragraf sejajar berulang dengan satu keterangan singkat dinamis (`#dep-mode-desc`) yang reaktif mengikuti mode aktif.
      - Pada mode Spesifik, menerapkan susunan hierarki vertikal yang bersih: Variasi Induk $\rightarrow$ Pilihan Pemicu $\rightarrow$ Daftar Opsi.
      - Merapikan daftar opsi pemicu menjadi satu wadah terpadu dengan pemisah garis tipis (`divide-y divide-slate-100`) tanpa kotak ber-border ganda yang bertumpuk.
      - Menjaga area isi tetap dapat digulir mandiri (`overflow-y-auto`) dengan header dan tombol aksi footer (Batal / Simpan) yang selalu terlihat.
    - **Peniadaan Panel Aturan Lewati Variasi Berikutnya dari Antarmuka Admin**:
      - Menghilangkan panel accordion "Aturan Lewati Variasi Berikutnya" (`renderSkipRulesSectionMarkup` mengembalikan string kosong) dari render form Admin tanpa menambahkan komponen pengganti.
      - Menjamin seluruh data aturan lewati yang telah tersimpan pada `variation_dependencies.skip_rules`, kompatibilitas evaluasi di mesin variasi runtime (`VariationEngine.isTierSkipped`), dan alur penyimpanan produk tetap utuh 100%.
    - **Indikator Warna Gerigi Pengaturan Ketersediaan Opsi**:
      - Menetapkan warna gerigi pengaturan opsi variasi sesuai status konfigurasi aktual:
        - **Umum**: Menggunakan warna teks netral (`text-slate-500 hover:text-slate-700`).
        - **Spesifik**: Menggunakan warna aksen tema aktif (`text-[var(--color-primary)]`).
        - **Opsi Belum Lengkap**: Tetap nonaktif (`disabled`, `opacity-35 cursor-not-allowed pointer-events-none text-slate-400`).
      - Menyematkan `aria-label` dan tooltip `title` eksplisit (`"Ketersediaan opsi: Umum"` atau `"Ketersediaan opsi: Spesifik"`).
      - Status diperbarui secara reaktif setelah modal disimpan, form dirender ulang, atau saat membuka data produk untuk diedit, tanpa mengubah status jika seller menekan Batal.
      - Gerigi dan kontrol kolom matriks kombinasi Variasi 2–4 tetap dipertahankan murni tanpa dialihfungsikan.
    - **Penyempurnaan Input Max. Order pada List Variasi Produk**:
      - Mengubah tipe elemen `.combo-max-order-input` menjadi `type="number"` dengan `step="1"` dan `min="1"`.
      - Mempertahankan saran "Tanpa Batas" melalui popover kustom tanpa bergantung pada datalist teks.
      - Saat saran dipilih, `value` input numerik tetap string kosong (`""`) dan `placeholder` menjadi `"Tanpa Batas"`, sedangkan state menyimpan representasi tanpa batas yang sah (`mat.max_order = null` dan `mat.is_unlimited_max_order = true`). Nilai non-numerik tidak pernah dimasukkan ke dalam `value` input number.
      - Saat angka dimasukkan, input menampilkan angka dan menyimpan nilai integer positif ke state melalui alur yang ada.
      - Placeholder `"Input/Pilih"` dipertahankan untuk kondisi awal baris variasi yang belum ditentukan nilainya.
      - Sinkronisasi event input, change, blur, re-render matriks kombinasi, dan validasi form diintegrasikan secara selaras tanpa saling menimpa.
    - *Catatan Verifikasi*: Seluruh verifikasi logika unit testing telah lulus 100% via Node.js CLI (verifikasi modal, peniadaan panel, persistensi data skip_rules, warna gerigi, dan siklus hidup Max. Order). Verifikasi visual langsung pada browser menjadi agenda pemeriksaan oleh pemilik proyek.
  - [x] **Alih Fungsi Kolom Matriks Variasi 2–4 Menjadi Ringkasan Ketersediaan & Pembenahan Diagnostik Editor (`js/product-form.js`, `tests/variation-config.spec.js`, `tests/fixtures/test-data.js`, `docs/PRD_MASTER.md`)**:
    - **Alih Fungsi Kolom Variasi 2–4 pada List Variasi Produk (`js/product-form.js`)**:
      - Mengganti kontrol interaktif lama "Pilih/Umum/Spesifik" dan tombol gerigi/pensil pada sel matriks kombinasi menjadi ringkasan ketersediaan opsi hanya baca (*read-only*).
      - Menjaga label dan kolom variasi seller tetap utuh dengan tata letak sel rata kiri (*left-aligned*), sejajar vertikal, tanpa kotak input, border dekoratif, maupun ikon pengaturan. Teks nama opsi panjang dipotong rapi menggunakan `truncate` (CSS ellipsis) tanpa merusak lebar kolom tabel.
      - Menerapkan format ringkasan yang disetujui:
        - `"Semua opsi"`: seluruh opsi pada variasi terkait berlaku tanpa syarat pilihan lanjutan.
        - `"[Opsi 1], [Opsi 2] +N"` (contoh: `"Kis, Die +1"`): menampilkan maksimal dua nama opsi yang berlaku; badge `+N` (diformat dengan `text-[var(--color-primary)] font-semibold`) menunjukkan jumlah opsi berlaku lainnya.
        - `"Sesuai [Label Induk]"` (atau `"Sesuai [Label Induk] +N"` jika bergantung pada lebih dari 1 variasi induk): ketersediaan masih bergantung pada pilihan variasi lain sebelumnya.
        - `"—"`: benar-benar tidak ada opsi yang berlaku untuk baris Variasi 1 tersebut (bukan karena pilihan induk lanjutan belum ditentukan).
      - Menghitung ketersediaan per baris secara deterministik hanya berdasarkan ID opsi Variasi 1 (`mat.id`) pada baris terkait melalui konfigurasi `variation_dependencies` (dan fallback migrasi warisan) tanpa mengambil contoh pilihan dari `previewTestState` atau memilihkan opsi turunan secara otomatis.
      - **Popover Ringkas Hanya-Baca**: Interaksi klik, sentuh, atau keyboard (Enter / Space) pada sel ringkasan membuka popover melayang (*fixed singleton*, tidak terpotong oleh overflow scroll kontainer tabel) yang menampilkan daftar lengkap opsi berlaku, opsi tidak berlaku, serta rincian pemicu induk secara terstruktur tanpa ada kontrol pengubah di dalamnya. Popover ditutup secara mulus via klik di luar area (*outside click*) atau tombol `Escape`.
      - **Pembaruan Reaktif**: Ringkasan diperbarui secara otomatis saat pengaturan dependensi opsi disimpan, nama opsi atau label variasi berubah, opsi ditambah atau dihapus, maupun saat data produk dimuat ulang untuk diedit.
      - **Penyelarasan Validasi Simpan & Uji Coba**: Melepas binding kontrol lama (`.btn-open-scope-modal`) dan menghapus aturan validasi warisan yang sebelumnya mewajibkan pengisian langsung pada sel matriks variasi 2–4, sementara validasi DAG dependensi opsi riil tetap terjaga kokoh.
    - **Pembenahan Diagnostik Editor pada `tests/variation-config.spec.js`**:
      - Mengidentifikasi akar penyebab 18 diagnostik TypeScript / JSDoc:
        1. Properti `product` dan `products` belum tercantum dalam JSDoc `@param [options]` fungsi `injectDeterministicStorage` di `tests/fixtures/test-data.js` (`TS2353`).
        2. Penggunaan global peramban klien (`AdminApp`, `ProductForm`, `DB`) di dalam callback `page.evaluate()` belum terdefinisi dalam cakupan tipe pengujian Node.js (`TS2304`).
        3. Properti `checked` pada elemen hasil `document.getElementById('toggle-enable-custom-labels')` yang terinferensi sebagai `HTMLElement` bukan `HTMLInputElement` (`TS2339`).
      - Menyelesaikan penyebab akar secara bersih tanpa menghapus pengujian, tanpa `@ts-nocheck`, dan tanpa menambahkan `.skip` / `.only`:
        - Menambahkan definisi JSDoc `@param {any} [options.product]` dan `@param {any[]} [options.products]` pada `tests/fixtures/test-data.js`.
        - Menambahkan deklarasi ambient global peramban yang dievaluasi di `page.evaluate` pada `tests/variation-config.spec.js`.
        - Menambahkan type cast `/** @type {HTMLInputElement | null} */` pada pemanggilan `document.getElementById('toggle-enable-custom-labels')`.
      - Menjalankan pemeriksaan kompilator TypeScript IDE Antigravity: Diagnostik pada `tests/variation-config.spec.js` tuntas 100% (0 error).
    - *Catatan Verifikasi*: Logika ketersediaan matriks diverifikasi lulus 7/7 skenario unit test berbasis Node.js CLI tanpa kegagalan. Seluruh file lulus verifikasi sintaks `node --check`.
  - [x] **Otomatisasi Global Cache Busting & Meta Tag No-Cache di Seluruh File HTML (`scripts/bump-version.js`, `admin.html`, `index.html`, `product.html`, `settings.html`, `theme-editor.html`, `superadmin/superadmin.html`, `docs/PRD_MASTER.md`)**:
    - **Script Automator `scripts/bump-version.js` (dijalankan via `npm run bump-assets`)**:
      - Mengambil waktu lokal WIB (UTC+7) dengan format timestamp ringkas `YYYYMMDDHHmm` (atau argumen versi custom).
      - Menelusuri seluruh file HTML (`admin.html`, `index.html`, `product.html`, `settings.html`, `theme-editor.html`, `superadmin/superadmin.html`).
      - Mengganti seluruh referensi query string `.css?v=...` dan `.js?v=...` (termasuk folder `css/`, `js/`, dan `src/lib/...`) secara serentak menggunakan regex `/(\.(?:css|js)\?v=)[0-9a-zA-Z._-]+/g` menjadi `$1${version}` sehingga tidak ada lagi versi tertinggal atau belang-belang.
      - Menghasilkan log terminal yang jelas dan informatif yang merinci jumlah aset yang diperbarui per berkas.
    - **Pemasangan Meta Tag `No-Cache` di `<head>` Seluruh File HTML**:
      - Memasang 3 baris meta header anti-stale cache: `<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">`, `<meta http-equiv="Pragma" content="no-cache">`, `<meta http-equiv="Expires" content="0">` di seluruh 6 file HTML utama (`admin.html`, `index.html`, `product.html`, `settings.html`, `theme-editor.html`, `superadmin/superadmin.html`) untuk menjamin browser selalu memuat file HTML terbaru tanpa tertahan di cache lokal.
  - [x] **Penyempurnaan Form Produk Bagian 12: Validasi Prasyarat Uji Coba Mode Tanpa Variasi & Mode Varian/Matrix (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Validasi Prasyarat Uji Coba Mode Tanpa Variasi (`has_variants === false`)**:
      - Sistem memvalidasi kelengkapan 5 parameter wajib sebelum mengizinkan pengaktifan mode Uji Coba atau pembukaan drawer checkout: *Nama Produk*, *Kategori*, *Harga Jual* (> 0), *Stok Produk* (kuota valid atau Unlimited), dan *Maksimal Jumlah Pembelian* (nilai valid atau Tanpa Batas).
      - Jika ada parameter yang belum terisi lengkap, pembukaan uji coba dibatalkan, sistem menampilkan notifikasi SaaS ramah (*"Mohon lengkapi Nama Produk, Kategori, Harga Jual, Stok Produk, dan Maksimal Jumlah Pembelian terlebih dahulu."*), dan secara otomatis mengarahkan fokus (`focus()`, `scrollIntoView()`, visual highlight ring) ke input pertama yang belum terisi lengkap (termasuk auto navigasi ke Step 1 jika Nama Produk atau Kategori belum diisi).
    - **Validasi Prasyarat Uji Coba Mode Varian & Tabel List Variasi (`has_variants === true`)**:
      - Memastikan minimal 1 nama opsi variasi pada Variasi 1 terisi, serta nama opsi pada Variasi 2–4 jika variasi tersebut aktif.
      - Memvalidasi seluruh baris opsi variasi aktif wajib memiliki nilai *Harga Jual* (> 0) dan *Stok* yang terisi valid (kuota angka atau Unlimited).
      - Pada tabel *List Variasi Produk* (`#combination-matrix-section`), memvalidasi kolom *Max. Order* pada setiap baris variasi aktif wajib sudah ditentukan nilainya (angka valid atau Tanpa Batas, tidak boleh kosong).
      - Jika ada baris variasi atau Max. Order yang belum terisi, sistem memblokir pembukaan uji coba, menampilkan peringatan spesifik (*"Mohon lengkapi Harga Jual, Stok, dan Max. Order pada seluruh baris variasi yang aktif."*), dan mengarahkan fokus langsung ke input baris terkait.
  - [x] **Penyempurnaan Form Produk Bagian 13: Modal Popup Peringatan Uji Coba, Pesan Dinamis Spesifik, & Validasi Layanan Extras (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Modal Popup Pratinjau Interaktif**:
      - Mengganti banner kuning inline pada header pratinjau menjadi Modal Popup yang elegan di dalam area frame pratinjau (`#preview-scoped-modal-root` & `#preview-scoped-modal-root-mob`) dengan latar gelap transparan (`bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-2xs`) dan kotak modal putih bersih (`bg-white rounded-xl shadow-2xl p-4 sm:p-5 max-w-[240px] text-center space-y-3 animate-modal-pop`).
      - Judul utama: *"Silahkan Lengkapi Informasi Penjualan Terlebih Dahulu"*.
      - Sub-pesan dinamis: Menyebutkan hanya parameter-parameter spesifik yang kosong atau belum valid dalam kotak kontras (`bg-amber-50/90 border-amber-200/80`).
      - Tombol aksi: Tombol konfirmasi *"OK / Mengerti"* dengan aksen tema `var(--color-primary)` yang saat diklik otomatis menutup modal dan mengarahkan fokus kursor (`focus()`, `scrollIntoView()`, visual highlight ring 3 detik) langsung ke elemen input pertama yang belum lengkap.
    - **Pesan Dinamis Spesifik (Hanya Bagian yang Belum Valid)**:
      - Mode Tanpa Variasi: Memeriksa dan merinci secara spesifik jika *Nama Produk*, *Kategori*, *Harga Jual*, *Stok Produk*, atau *Maksimal Jumlah Pembelian* yang belum valid.
      - Mode Varian & Matriks List Variasi: Memeriksa dan merinci nama baris opsi variasi yang belum valid (contoh: *Harga Jual (Merah)*, *Max. Order (Biru)*).
      - Mode Layanan Ekstra (Extras): Memeriksa opsi layanan extras aktif (`primaryState.has_extra_service` / `finishingsState.extra_3`) dan merinci kekurangan pada *Jenis Input*, *Harga Satuan*, maupun *Stok* per opsi (contoh: *Jenis Input Extras (Packaging Kayu)*, *Harga Satuan Extras (Packaging Kayu)*).
  - [x] **Penyempurnaan Form Produk Bagian 14: Perluasan Validasi Uji Coba Mencakup Seluruh Variasi 1 s.d. 4 & Matriks Kombinasi (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Validasi Menyeluruh Opsi Varian Tier 1 s.d. Tier 4**:
      - Memvalidasi seluruh grup variasi aktif (`Tier 1` / `materialsState`, `Tier 2` / `finishingsState.main`, `Tier 3` / `finishingsState.extra_1`, dan `Tier 4` / `finishingsState.extra_2`).
      - Memastikan setiap grup variasi memiliki minimal 1 opsi dengan nama yang valid.
      - Memeriksa setiap baris opsi yang terisi namanya agar memiliki *Harga Jual* (`price > 0`) dan *Stok* (`stock >= 0` atau berstatus *Unlimited*) yang valid.
      - Mendukung aturan *Sama untuk Semua* (`same_price_tiers`, `same_cost_tiers`, dan `stock_mode_tiers`) per tier.
      - Merinci kekurangan parameter secara spesifik pada modal popup interaktif (contoh: *"Harga Jual (Variasi 2 - XL)"*, *"Stok Produk (Variasi 3 - Panjang)"*).
    - **Validasi Ketat Matriks Kombinasi Varian (`#combination-matrix-section`)**:
      - Memeriksa seluruh baris kombinasi pada tabel *List Variasi Produk*.
      - Memastikan kolom *Max. Order* pada setiap baris kombinasi aktif terisi nilai valid (angka > 0 atau status *"Tanpa Batas"*, tidak boleh kosong `""` / `null`).
      - Menampilkan pesan dinamis spesifik per baris kombinasi yang belum ditentukan nilai Max. Order-nya (contoh: *"Max. Order (Baris Kombinasi Merah)"*).
  - [x] **Penyempurnaan Form Produk Bagian 15: Validasi Wajib Extras, Format Reaktif Label Variasi & Extras, serta Pembersihan Tampilan Placeholder Opsi Kosong pada Pratinjau (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Validasi Wajib Layanan Ekstra (Extras) pada Uji Coba (`canActivateTestMode`)**:
      - Memastikan setiap baris extras aktif yang terisi namanya wajib melengkapi: *Jenis Input* (`extra_type` wajib dipilih), *Harga Satuan* (`price >= 0`), dan *Stok* (`stock >= 0` atau berstatus *Unlimited*).
      - Menampilkan rincian kekurangan parameter extras secara spesifik pada modal popup pratinjau (contoh: *"Jenis Input Extras (Packaging Kayu)"*, *"Harga Satuan Extras (Packaging Kayu)"*, *"Stok Extras (Packaging Kayu)"*).
    - **Format Label Reaktif di Luar Drawer vs Murni Normal di Dalam Drawer**:
      - **Di Dalam Drawer (Shopee-Style / Mini PDP Drawer)**: Render teks Judul Variasi dan Layanan Extras secara normal dan murni apa adanya tanpa penggabungan teks opsi aktif.
      - **Di Luar Drawer (Live Preview Kartu Etalase Mini PDP)**:
        - Jika belum ada opsi yang dipilih: Tampilkan `"Tersedia [(Jumlah Opsi)] [Judul Variasi]"` (contoh: *"Tersedia (3) Bahan Utama"*).
        - Jika sudah ada opsi yang dipilih: Tampilkan penggabungan antara Judul Variasi (tebal standar) dan Nilai Opsi (teks abu-abu tipis) dengan struktur `[Judul Variasi] <span class="font-normal text-slate-400 ml-1.5">[Nilai Opsi]</span>` (contoh: *Bahan Utama <span class="font-normal text-slate-400 ml-1.5">FC</span>*).
        - Berlaku konsisten untuk Variasi 1 s.d. 4 dan Layanan Extras di kartu pratinjau.
    - **Pembersihan Total Fallback Nama Produk & Kunci Mutlak Format Label Luar Drawer**:
      - **Hapus Total Penarikan Nama Produk & Format `Opsi 1`**: Menghilangkan sepenuhnya format `[Judul] Opsi 1` serta perilaku/variabel yang mengambil `primaryState.name` atau nama produk sebagai nama variasi atau opsi pada kartu pratinjau dan `materialsState`.
      - **Kunci Format Reaktif di Luar Drawer (Live Preview Mini PDP)**:
        - Jika belum ada opsi yang dipilih (atau opsi masih kosong): Wajib menampilkan format **`Tersedia [(Jumlah Opsi)] [Judul Variasi]`** (contoh: *Tersedia (1) Bahan Utama* atau *Tersedia (2) Ukuran*).
        - Jika sudah ada opsi yang dipilih: Wajib menampilkan format **`[Judul Variasi] <span class="font-normal text-slate-400 ml-1.5">[Nilai Opsi]</span>`** (contoh: *Bahan Utama <span class="font-normal text-slate-400 ml-1.5">FC</span>*).
        - Jika judul grup belum diisi merchant, otomatis menggunakan default tier (`"Variasi 1"`, `"Variasi 2"`, dst).
      - **Pertahankan Judul Murni di Dalam Drawer (Shopee-Style Drawer)**: Di dalam drawer modal, judul variasi tetap dirender murni apa adanya (`[Judul Variasi]`) tanpa tambahan teks opsi terpilih.
  - [x] **Penyempurnaan Form Produk Bagian 16: Otomatisasi Aturan Spesifik Variasi 2–4 di Pratinjau Uji Coba & Kunci Posisi Baris Dikirim Dari Selalu Paling Bawah di Drawer Spesifikasi (`js/product-form.js`, `js/pdp.js`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Otomatisasi Aturan Spesifik Variasi 2 s.d. 4 pada Pratinjau Uji Coba**:
      - Menyaring dan menonaktifkan (`disabled`, `opacity-40 line-through cursor-not-allowed pointer-events-none`) opsi Variasi 2, Variasi 3, dan Variasi 4 yang tidak diizinkan berdasarkan `primaryState.specific_options_map` dan `primaryState.variation_scopes` saat Variasi 1 dipilih.
      - Mendukung seluruh kontrol interaktif (Chip Opsi, Accordion Opsi, dan Shadcn Popover Select) serta kartu etalase Mini PDP.
      - Menerapkan auto-reset cerdas ke opsi pertama yang valid jika opsi yang sebelumnya dipilih menjadi tidak valid akibat perubahan pilihan Variasi 1.
      - Mengintegrasikan resolusi kombinasi variasi (`resolveActiveCombinationRule`) untuk batas minimum pembelian (`min_order`), batas maksimum pembelian (`max_order`), kelipatan pembelian (`order_multiple`), dan tingkatan harga grosir (`wholesale_tiers`) secara reaktif pada live pricing dan tombol kuantitas.
      - Menerapkan penegakan aturan spesifik yang sama pada halaman detail produk pembeli (`js/pdp.js`) untuk Variasi 2 dan Variasi Ekstra 3 & 4.
    - **Kunci Posisi Baris Dikirim Dari Selalu di Paling Bawah pada Drawer & Tab Spesifikasi**:
      - Memastikan baris "Dikirim Dari" selalu berada di urutan paling akhir (posisi terbawah sebelum tombol aksi) pada Drawer Spesifikasi Produk Shopee-Style (`buildProductSpecDrawerHtml`) dan Tab Spesifikasi PDP (`renderTabs`).
      - Mengumpulkan baris wajib dan kondisional (*Stok, Merek, Jenis Garansi, Masa Garansi, Produk Custom, Kondisi Produk, Pre-Order, Min. Pembelian, Harga Grosir, Kelipatan Pembelian, Asal Produk, SKU Induk, dan Custom Specs*), memotong maksimal 9 baris pertama, lalu menyematkan "Dikirim Dari" sebagai baris penutup dengan total 5 hingga 10 baris terstruktur rapi.
    - **Pembaruan Cache Version `admin.html`**: Menaikkan cache buster script dan stylesheet admin menjadi `?v=8.1`.
  - [x] **Penyempurnaan Form Produk Bagian 17: Penyeragaman Ukuran & Warna Teks Header Variasi serta Keterangan Opsi Terpilih di Luar & Dalam Drawer (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Penyeragaman Ukuran & Warna Header Variasi Luar Drawer (`formatVariationReactiveHeader` & Mini PDP)**:
      - Menyeragamkan ukuran font header variasi saat belum ada opsi yang dipilih (`Tersedia (N) [Judul Variasi]`) maupun saat sudah ada opsi yang dipilih (`[Judul Variasi]: [Opsi Terpilih]`) menjadi 100% identik kecil dan rapi (`text-[11px] leading-tight`).
      - Membedakan status seleksi murni lewat warna & ketebalan teks: sebelum dipilih berwarna abu-abu tipis (`text-slate-400 font-normal`), dan setelah dipilih judul variasi menggunakan `font-medium text-slate-700` didampingi nama opsi `font-normal text-slate-400 ml-1`.
      - Membersihkan seluruh wrapper kontainer Mini PDP agar bebas dari kelas pemaksa font-size besar (`text-xs` / `font-bold`).
    - **Tampilan Teks Kecil Keterangan Opsi di Luar Drawer (Mini PDP)**:
      - Menampilkan teks keterangan opsi (`text-[10px] text-slate-400 font-normal leading-relaxed mt-1.5`) tepat di bawah deretan chip Variasi 1 dan Variasi 2 ketika opsi yang sedang aktif memiliki keterangan (`description`).
      - Menyembunyikan elemen keterangan secara otomatis jika belum ada opsi yang dipilih atau opsi terpilih tidak memiliki keterangan.
      - Ter-update secara reaktif dan instan baik saat seller mengklik opsi di luar drawer maupun saat mengetik perubahan di input form admin.
    - **Ringkasan Keterangan Opsi Terpilih di Dalam Drawer Shopee-Style**:
      - Menyematkan wadah khusus `#drawer-selected-options-descriptions` di bagian paling bawah area variasi drawer persis di atas garis pemisah Jumlah Pesanan / Footer.
      - Merangkum keterangan opsi aktif dari Variasi 1 s.d. Variasi 4 dengan format `[Judul Variasi]: [Keterangan Opsi]` (`text-[11px] leading-snug text-slate-500`).
      - Menyembunyikan kontainer secara otomatis (`hidden`) jika tidak ada variasi aktif yang memiliki keterangan, dan memperbarui isinya secara real-time pada setiap perubahan pilihan variasi (Chip, Accordion, maupun Shadcn Popover Select).
  - [x] **Penyempurnaan Form Produk Bagian 18: Revisi Format Keterangan Opsi Terpilih Drawer, Harga Header Murni Satuan, dan Penggantian Total Pembayaran Menjadi Teks Ketentuan/Peringatan Order (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Revisi Format Keterangan Opsi Terpilih di Dalam Drawer (`buildDrawerSelectedOptionsDescriptionsHtml`)**:
      - Menghapus judul variasi (`[Judul Variasi]:`) dan menghapus seluruh teks tebal (`font-medium` / `font-bold`).
      - Menggabungkan nilai keterangan dari Variasi 1 s.d. Variasi 4 yang sedang terpilih menggunakan pemisah tanda koma dan spasi (`, `) dalam satu baris teks mengalir abu-abu tipis (`text-[11px] font-normal text-slate-400 leading-relaxed`).
      - Menyembunyikan kontainer `#drawer-selected-options-descriptions` secara otomatis (`hidden`) apabila tidak ada variasi terpilih yang memiliki keterangan.
    - **Harga di Header Atas Drawer Murni Harga Satuan Tanpa Dikali Qty**:
      - Memastikan harga utama pada header drawer (`.drawer-header-price` dan `.drawer-header-strike-price`) murni menampilkan harga satuan efektif (per 1 pcs) dari kombinasi varian, ukuran P×L, dan layanan ekstra yang dipilih.
      - Menjamin angka Qty (`+` / `-`) tidak melipatgandakan harga di header atas drawer, melainkan hanya menyesuaikan harga satuan secara dinamis jika kuantitas memenuhi tier Harga Grosir atau batas promo diskon.
    - **Penggantian Total Pembayaran Menjadi Teks Peringatan / Ketentuan Order Reaktif (`#shopee-drawer-order-notice`)**:
      - Menghilangkan sepenuhnya teks `"Total Pembayaran:"` beserta nominal total harga dari bagian bawah drawer.
      - Menggantikannya dengan wadah teks penyesuaian/peringatan ketentuan pesanan yang reaktif (`#shopee-drawer-order-notice`):
        - Peringatan batas maksimal/promo: `"Harga promo berlaku untuk maksimal ${maxOrder} pcs"` atau `"Maksimal pembelian ${maxOrder} pcs per pesanan"`.
        - Peringatan batas minimal order: `"Minimal pembelian ${minOrder} pcs"`.
        - Ketentuan kelipatan pesanan: `"Jumlah pesanan wajib kelipatan ${stepMult} pcs"`.
        - Status / penawaran harga grosir: `"Harga grosir Rp[nominal]/pcs diterapkan"` atau `"Beli min. [N] pcs untuk harga grosir Rp[nominal]/pcs"`.
      - Ditampilkan dengan tipografi rapi (`text-[11px] font-normal text-amber-600` atau warna proporsional) dan otomatis tersembunyi (`hidden`) jika tidak ada ketentuan aktif pada kondisi saat itu.
  - [x] **Penyempurnaan Form Produk Bagian 19: Otomatisasi Aturan Spesifik Variasi 2-4 di Pratinjau Uji Coba Drawer & Mini PDP, dan Penguncian Posisi "Dikirim Dari" Selalu Paling Bawah di Drawer Spesifikasi (`js/product-form.js`, `js/pdp.js`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Otomatisasi Aturan Spesifik Variasi 2 s.d. Variasi 4**:
      - Mendeteksi scope `spesifik` vs `umum` dari `variation_scopes` dan pemetaan `specific_options_map` per opsi Variasi 1 (`materialsState`).
      - Mengunci dan menonaktifkan (`disabled`, `opacity-40 cursor-not-allowed line-through pointer-events-none`) opsi Variasi 2, Variasi 3, dan Variasi 4 yang tidak diizinkan pada seluruh tipe tampilan (Chip, Accordion, dan Popover Select Shadcn) baik di Drawer maupun kartu Mini PDP.
      - Menerapkan auto-reset pilihan: jika opsi yang terpilih sebelumnya menjadi tidak valid saat pengguna beralih opsi Variasi 1 atau opsi tingkat atas, sistem otomatis mengalihkan pilihan ke opsi valid pertama.
      - Sinkronisasi matriks kombinasi ke batas `min_order`, `max_order`, `order_multiple`, dan diskon grosir bertingkat dengan pembaruan dinamis teks peringatan ketentuan pesanan (`#shopee-drawer-order-notice`).
    - **Kunci Posisi "Dikirim Dari" Selalu Paling Bawah di Drawer Spesifikasi & Tab PDP**:
      - Memisahkan `"Dikirim Dari"` dari pengumpulan baris umum/kondisional.
      - Membatasi baris informasi lainnya maksimal 9 baris (`otherRows.slice(0, 9)`), kemudian menyematkan `"Dikirim Dari"` sebagai entri terakhir.
      - Memastikan total baris selalu berada di antara 5 hingga 10 baris dengan posisi `"Dikirim Dari"` dijamin 100% konsisten berada tepat di atas tombol CTA Oke di Drawer Spesifikasi dan di bagian bawah tabel spesifikasi PDP.
    - **Penyelarasan Desain SaaS Flat & Penghapusan Redundansi**:
      - Menghapus banner kuning statis duplikat di header drawer karena status ketentuan grosir dan kelipatan telah ditangani secara elegan dan kontekstual oleh teks peringatan `#shopee-drawer-order-notice`.
      - Menghapus bayangan kaku (`shadow-md`) pada tombol CTA Beli Sekarang / Keranjang dan tombol Oke Drawer Spesifikasi, beralih ke `shadow-none` dengan efek `hover:opacity-95` dan active scale untuk kesan flat SaaS profesional.
    - **Cache Version Bump**:
      - Memperbarui query string cache pada seluruh aset CSS dan script di `admin.html` ke `?v=8.1`.
  - [x] **Penyempurnaan Form Produk Bagian 20: Tipografi Harga Rp Kecil & font-semibold, Penghapusan Default Harga 25.000, Otomatisasi Font Nama Produk >65 Karakter, serta Perbesar Thumbnail & Kurangi Radius Drawer (`js/product-form.js`, `js/utils.js`, `docs/PRD_MASTER.md`)**:
    - **Tipografi Harga Rp Lebih Kecil & Ketebalan font-semibold (`formatPriceHtmlWithSmallRp` & `formatPriceRangeHtmlWithSmallRp`)**:
      - Menyediakan fungsi helper terpusat `formatPriceHtmlWithSmallRp(num)` dan `formatPriceRangeHtmlWithSmallRp(minNum, maxNum)` di `js/product-form.js` dan `js/utils.js`.
      - Teks `"Rp"` dirender lebih kecil dan proporsional (`<span class="text-[0.72em] font-medium mr-[1px]">Rp</span>`) didampingi angka nominal `font-semibold`.
      - Menghapus ketebalan `font-extrabold` / `font-black` pada harga utama Kartu Produk (Model A/B/C Step 1), Mini PDP (Step 2), dan Header Drawer (`.drawer-header-price`), digantikan dengan `font-semibold` yang bersih dan elegan.
      - Pada `updateShopeeDrawerLivePricing()`, pembaruan `.drawer-header-price` menggunakan `.innerHTML` untuk mempertahankan tag `"Rp"` kecil dan `font-semibold` secara reaktif saat opsi variasi berganti.
    - **Penghapusan Default Harga 25.000 (Murni Rp0 Jika Belum Diisi)**:
      - Menghapus inisialisasi default `let basePrice = 25000;` dan fallback semu `25000` / `50000` pada simulasi diskon.
      - Menginisialisasi `let basePrice = 0;` dan menarik harga murni dari input harga jual tunggal (`#input-single-price` / `primaryState.price`) atau baris variasi (`materialsState`).
      - Jika seller belum mengisi harga jual sama sekali, harga tampil murni `Rp0` dengan `"Rp"` kecil pada Kartu Produk, Mini PDP, maupun Drawer.
    - **Otomatisasi Ukuran Font Nama Produk Berdasarkan Panjang Karakter (`< 65` vs `>= 65` Karakter)**:
      - Logika reaktif otomatis: jika `name.trim().length >= 65`, ukuran font judul pada Kartu Produk dan Mini PDP otomatis disesuaikan dari `text-xs sm:text-sm` menjadi `text-[11px] sm:text-[12.5px] leading-snug`.
      - Bereaksi secara real-time saat seller mengetik nama produk di Step 1 (`#input-prod-name`) maupun Step 2 (`#step2-input-name`).
    - **Perbesar Thumbnail Header Drawer & Kurangi Radius Sudutnya**:
      - Mengubah kontainer thumbnail gambar di pojok kiri atas Drawer Shopee-Style (`buildShopeeDrawerHtml`) dari `w-14 h-14 rounded-xl` (`56px`, radius 12px) menjadi `w-16 h-16 rounded-md` (`64px`, radius 6px) untuk Kasus A (Produk Tunggal) maupun Kasus B (Produk Memiliki Variasi).
  - [x] **Penyempurnaan Form Produk Bagian 21: Tipografi Nama Produk font-normal, Perbesar Thumbnail Header Drawer Menjadi w-20 h-20 rounded-[2px], Validasi Harga Jual Tanpa Variasi Minimal 99, Dukungan Penuh Harga "0" pada Variasi & Layanan Extras, serta Standardisasi Peringatan Modal/HPP "Wajib diisi" (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Tipografi Nama Produk Normal (font-normal)**:
      - Menghapus ketebalan font (`font-semibold`, `font-bold`, `font-extrabold`, `font-medium`) pada elemen Nama Produk.
      - Menjadikan judul Nama Produk standar `font-normal` pada Kartu Pratinjau (Model A, B, C Step 1) dan Pratinjau Detail Produk / Mini PDP (Step 2).
      - Tetap mempertahankan otomatisasi ukuran font adaptif (`text-[11px] sm:text-[12.5px]` untuk nama `>= 65` karakter vs `text-xs sm:text-sm` untuk `< 65` karakter).
    - **Perbesar Thumbnail Header Drawer Menjadi Hampir Kotak (`w-20 h-20 rounded-[2px]`)**:
      - Memperbesar kontainer thumbnail gambar produk di pojok kiri atas Drawer Shopee-Style (`buildShopeeDrawerHtml`) dari `w-16 h-16 rounded-md` (`64px`) menjadi `w-20 h-20 rounded-[2px]` (`80px` x `80px` dengan sudut tegas hampir kotak, `style="border-radius: 2px !important;"`).
      - Diterapkan presisi pada Kasus A (Produk Tunggal) dan Kasus B (Produk Memiliki Variasi).
    - **Validasi Harga Jual Tunggal Minimal 99 vs Dukungan Harga "0" pada Variasi & Extras**:
      - **Produk Tanpa Variasi (Single Product)**:
        - Harga Jual wajib minimal 99 (`Rp99`).
        - Jika kosong (`""`), munculkan peringatan inline merah `"Wajib diisi"`, digagalkan pada `canActivateTestMode()` dengan label `'Harga Jual'`, dan pada `validateForm()` dengan pesan `'Harga Jual produk wajib diisi.'`.
        - Jika diisi angka kurang dari 99 (misal `0` s/d `98`), munculkan peringatan inline merah `Masukkan Minimal "99"`, digagalkan pada `canActivateTestMode()` dengan label `'Harga Jual (Minimal Rp99)'`, dan pada `validateForm()` dengan pesan `'Harga Jual produk minimal bernilai 99.'`.
        - Hanya valid jika terisi angka `>= 99`.
      - **Produk Bervariasi & Layanan Extras**:
        - Mendukung penuh harga satuan `"0"` (`Rp0` / `>= 0`) untuk varian gratis, gift, bonus, atau opsi tanpa biaya tambahan di Variasi 1 s.d. 4 dan Layanan Extras.
        - Memvalidasi agar tidak berupa string kosong (`""`) atau negatif (`< 0`).
        - Mendukung pewarisan harga jika toggle `samePrice` aktif dan opsi baris pertama terisi `>= 0`.
    - **Standardisasi Peringatan Modal/HPP (Biaya Modal) Menjadi "Wajib diisi"**:
      - Menghapus seluruh pesan yang memuat kata `Minimal "0"`, `Minimal 0`, atau `Min. 0`.
      - Mengganti teks peringatan ketika input kosong atau tidak valid menjadi `"Wajib diisi"` pada inline warning, `validateOptionField()`, `validateSingleCost()`, dan `validateForm()`.
      - Modal/HPP tetap mendukung angka `0` sebagai nilai yang sah.
  - [x] **Penyempurnaan Form Produk Bagian 21 (Tahap 1): Perbaikan Layout, Independensi State per Baris, dan Standardisasi UI Tabel List Variasi Produk (`js/product-form.js`, `admin.html`, `docs/PRD_MASTER.md`)**:
    - **Perbaikan Jarak (Spacing) Judul "List Variasi Produk"**:
      - Memberikan jarak vertikal proporsional (`mt-7` pada `#combination-matrix-section`, serta `mt-5 sm:mt-6 mb-3` pada kontainer judul `List Variasi Produk`) sehingga terpisah rapi dari tombol aksi `+ Tambah Variasi ...`.
    - **Independensi State per Baris Opsi Variasi 1 & Tanpa Nilai Default ("Pilih")**:
      - Pengaturan untuk: (1) Keterkaitan Variasi 2 s.d. 4 (`Umum` / `Spesifik`), (2) Harga Grosir (`Normal` / `Bertingkat`), dan (3) Kelipatan Order (`Umum` / `Spesifik`) tersimpan 100% independen per baris opsi Variasi 1 (`mat.variation_scopes`, `mat.wholesale_mode`, `mat.wholesale_tiers`, `mat.order_multiple_type`, `mat.order_multiple_value`).
      - Mengubah konfigurasi pada salah satu baris (misal Opsi 1) TIDAK mengubah atau menyamakan pengaturan pada baris Opsi 2, Opsi 3, dst.
      - Baris baru atau baris yang belum diatur/belum valid secara tegas menampilkan placeholder **`Pilih`** dan ikon pemicu `bi bi-gear-fill`, user wajib mengatur secara mandiri tanpa default otomatis.
    - **Penghapusan Kata "Mode" & Standardisasi Label Bersih**:
      - Menghilangkan kata `"Mode"` dari seluruh tabel variasi, modal pengaturan, dan pengaturan produk tunggal (misal `Mode Normal` -> `Normal`, `Mode Bertingkat` -> `Bertingkat`, `Mode Umum` -> `Umum`, `Mode Spesifik` -> `Spesifik`).
      - Menampilkan label ringkas dan baku saat valid (`Umum`, `Spesifik`, `Normal`, `Bertingkat`) atau `Pilih` jika belum valid.
    - **Standardisasi Desain Sel Tabel (Kotak Teks + Ikon Pemicu di Luar Border)**:
      - Menghapus `<select>` dropdown, badge lama, dan tombol kapsul hijau pada kolom Variasi 2–4, Harga Grosir, dan Kelipatan Order.
      - Mengganti seluruhnya dengan format seragam horizontal flex:
        - Sisi kiri: Kotak teks putih border tipis (`bg-white text-slate-800 border border-slate-300 rounded-md px-3 py-1.5 text-xs font-normal min-w-[85px] text-center select-none cursor-pointer`).
        - Sisi kanan: Tombol aksi ikon di luar border dengan warna dinamis `text-[var(--color-primary)]` (`bi bi-gear-fill` untuk status `Pilih` / belum diatur; `bi bi-pencil-square` untuk pengaturan valid).
        - Klik pada kotak teks maupun tombol ikon membuka modal konfigurasi yang bersangkutan untuk baris tersebut.
      - Menghilangkan checkbox di header kolom Variasi 2–4, sedangkan checkbox aktivasi di header kolom Harga Grosir dan Kelipatan Order tetap dipertahankan. Jika header checkbox tidak dicentang, sel menampilkan teks `Nonaktif` abu-abu disabled.
    - **Penyelarasan Input Max. Order & Popover "Tanpa Batas"**:
      - Input Max. Order diseragamkan dengan Min. Order (`font-normal`, border tipis, text-center, hanya menerima digit angka positif).
      - Popover saran `"Tanpa Batas"` aktif saat input fokus/klik, dan menetapkan nilai `0` secara bersih.
    - **Pembersihan Ikon Dekoratif Modal**:
      - Menghapus ikon dekoratif non-fungsional pada pilihan radio modal opsi spesifik, modal harga grosir, dan modal kelipatan pesanan.
      - Menggunakan radio input bersih dengan pewarnaan dinamis `accent-[var(--color-primary)]` dan outline fokus tanpa kotak bayangan luar.
  - [x] **Penyempurnaan Form Produk Bagian 22 (Tahap 2): Penyempurnaan Modal Aturan Variasi 2–4, Pratinjau Opsi Umum, Indikator Radio Opsi Spesifik + Pilih Semua, serta Sinkronisasi Validasi State Tabel (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Perombakan Alur & Tampilan Modal Aturan Variasi 2–4 (`#modal-specific-options`)**:
      - Modal tampil bersih tanpa ikon dekoratif, mempertahankan hanya tombol tutup `X` standar di header.
      - Pilihan radio utama `Umum` vs `Spesifik` di bagian atas (`accent-[var(--color-primary)]`).
      - Untuk baris opsi yang belum pernah dikonfigurasi (`Pilih`), kedua pilihan radio dibiarkan tidak tercentang secara otomatis, mewajibkan user menentukan pilihan sebelum dapat menyimpan aturan.
    - **Pratinjau Opsi Umum (`#specific-umum-info-wrapper`)**:
      - Jika radio `Umum` dipilih, sistem merender daftar nama opsi yang valid dari variasi tersebut secara rapi dan bersih dalam container `#specific-umum-list-container` sebagai konfirmasi visual bahwa seluruh opsi tersebut berlaku umum untuk varian terkait.
    - **Indikator Bergaya Radio & Aksi Teks "Pilih Semua" pada Opsi Spesifik**:
      - Jika radio `Spesifik` dipilih, setiap item opsi ditampilkan dengan indikator visual bulatan radio multi-select (`.specific-radio-bullet`) yang diwarnai dinamis dengan brand color (`var(--color-primary)`) saat terpilih, menggantikan kotak checkbox standar.
      - Disediakan tombol aksi teks interaktif **`Pilih Semua`** (`#btn-specific-toggle-all`) dengan warna brand di atas daftar opsi yang mendukung pemilihan/pembatalan seluruh opsi secara instan.
      - Wajib memilih minimal 1 opsi agar aturan `Spesifik` dapat disimpan.
    - **Standardisasi Validasi Sel Tabel Matriks Kombinasi**:
      - **Kolom Variasi 2 s.d. 4**: Tampil `[Pilih] + bi-gear-fill` jika belum dikonfigurasi atau spesifik dengan 0 opsi; tampil `[Umum]` / `[Spesifik] + bi-pencil-square` jika sudah dikonfigurasi valid.
      - **Kolom Harga Grosir**: Tampil `[Pilih] + bi-gear-fill` jika belum dikonfigurasi atau tier belum valid (> 0); tampil `[Normal]` / `[Bertingkat] + bi-pencil-square` jika sudah dikonfigurasi valid.
      - **Kolom Kelipatan Order**: Tampil `[Pilih] + bi-gear-fill` jika belum dikonfigurasi atau nilai < 2; tampil `[Umum]` / `[Spesifik] + bi-pencil-square` jika sudah dikonfigurasi valid (>= 2).
    - **Sinkronisasi Validasi Mode Uji Coba (`canActivateTestMode`) & Validasi Simpan Produk (`validateForm`)**:
      - Kedua fungsi validasi secara ketat memeriksa setiap baris pada List Variasi Produk. Jika masih terdapat baris dengan status `Pilih` (belum valid) pada Variasi 2–4, Harga Grosir, atau Kelipatan Order, proses uji coba maupun penyimpanan produk diblokir dengan pesan peringatan yang spesifik dan jelas.
      - Resolusi aturan opsi pada Drawer dan Mini PDP (`getAllowedVariationOptions` & `validateAndAdjustSpecificVariations`) berjalan reaktif dan independen per baris opsi Variasi 1.
  - [x] **Penyempurnaan Form Produk Bagian 23: Resolusi Darurat Layar Blank Putih Form Tambah Produk Baru, Restorasi Berkas product-form.js, Penempatan Modal Terpusat & Defensive Scroll Protection (`js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Restorasi Integritas Berkas `js/product-form.js`**:
      - Memulihkan berkas `js/product-form.js` yang sempat terhapus/berukuran 0 byte pada working tree kembali ke versi penuh ~1.25 MB (23,995 baris).
    - **Penataan Ulang Penempatan DOM Modal List Variasi Produk**:
      - Memindahkan markup modal (`#modal-wholesale-config`, `#modal-order-multiple-config`, `#modal-specific-options`) dari dalam `renderPricingModelSection()` ke tingkat root `#product-form-wrapper` di `renderForm()`.
      - Memastikan elemen modal selalu hadir sejak inisialisasi awal form (baik produk memiliki variasi maupun belum), sehingga seluruh event listener submit dan radio change selalu terikat secara permanen tanpa risiko terhapus saat matriks atau model harga di-render ulang.
    - **Defensive Guarding Fungsi Navigasi Viewport & Smooth Scroll**:
      - Menambahkan pengecekan protektif `typeof ... === 'function'` pada pemanggilan `vp.scrollTo`, `navContainer.scrollTo`, dan `window.scrollTo` dengan fallback langsung ke `.scrollTop = ...` / `.scrollLeft = ...`, mencegah crash runtime `TypeError: scrollTo is not a function` pada browser/webview atau lingkungan virtual tanpa polyfill smooth scroll.
    - **Verifikasi Runtime Menyeluruh via Node.js**:
      - Simulasi siklus hidup form lengkap dari pembacaan 11 skrip inti, ekstraksi 126 ID elemen DOM `admin.html`, hingga eksekusi `ProductForm.initCreate()` yang merender 71,126 karakter HTML secara sempurna dengan 0 error runtime.
  - [x] **Penyempurnaan Form Produk Bagian 24: Penyeragaman Visual Presisi Kotak Teks & Tombol Ikon List Variasi Produk (Variasi 2–4, Harga Grosir, Kelipatan Order) serta Pembersihan CSS Override (`css/admin.css`, `js/product-form.js`, `docs/PRD_MASTER.md`)**:
    - **Penyeragaman Kotak Teks (`.combo-text-btn`)**:
      - Seluruh kotak teks pada kolom Variasi 2–4, Harga Grosir, dan Kelipatan Order diseragamkan dengan input `Min. Order` / `Max. Order`: background putih bersih (`#ffffff`), teks gelap (`#1e293b`), border tipis abu-abu (`1px solid #cbd5e1`), sudut `rounded-md` (`6px`), padding `px-3 py-1.5`, dan tinggi proporsional (`min-height: 32px`).
    - **Pembersihan Tombol Ikon di Luar Border (`.combo-icon-btn`)**:
      - Tombol aksi ikon (`bi-gear-fill` & `bi-pencil-square`) kini berdiri bersih di sebelah kanan luar kotak teks tanpa background dan tanpa border (`background: transparent !important; border: none !important;`), dengan warna dinamis brand (`var(--color-primary)`).
    - **Pembersihan Rule Override CSS (`css/admin.css`)**:
      - Menghapus selektor `.btn-open-wholesale-modal` dan `.btn-open-multiple-modal` dari rule background hijau muda (`var(--color-primary-subtle)`) di baris 2488 `css/admin.css`.
      - Menghapus selektor umum `button` dari rule border-radius di baris 1498 `css/admin.css`.
      - Menambahkan rule CSS scoped berpresisi tinggi untuk `.combo-text-btn` dan `.combo-icon-btn` di `#combination-matrix-section`.
  - [x] **Penyempurnaan Form Produk Bagian 25: Input Langsung Kelipatan Order di Tabel Variasi, Modal Grosir Bebas Nilai Default, dan Stepper Qty Konsisten +1/-1 (`js/product-form.js`, `js/pdp.js`, `docs/PRD_MASTER.md`)**:
    - **Kolom Kelipatan Order Menjadi Input Langsung Tanpa Modal & Tanpa Ikon**:
      - Menghapus tombol pembuka modal dan ikon gerigi/pensil pada kolom Kelipatan Order di tabel List Variasi Produk.
      - Saat header Kelipatan Order nonaktif, merender kotak disabled abu-abu bertuliskan `Nonaktif`.
      - Saat header Kelipatan Order aktif, merender input teks langsung (`.combo-order-multiple-input`) dengan placeholder `Input/Pilih` tanpa nilai default otomatis (kondisi awal kosong `""`).
      - Menyediakan saran popover / datalist bersih dengan opsi tunggal `"Tanpa Kelipatan"` saat input difokuskan/diklik; memilihnya menetapkan aturan tanpa kelipatan (step multiplier 1).
      - Validasi pengetikan angka: jika diisi `< 2`, menampilkan pesan peringatan merah `"Minimal Kelipatan 2"` di bawah kotak input serta border merah. Jika diisi `>= 2`, pesan peringatan hilang dan baris dinyatakan valid.
      - Input Kelipatan Order produk tunggal (`#input-order-multiple-single`) menerapkan aturan seragam: minimal 2 dan menampilkan pesan peringatan `"Minimal Kelipatan 2"` jika < 2.
      - Memblokir tombol `Uji Coba Produk` dan `Simpan Produk` dengan pesan informatif jika terdapat baris kelipatan yang belum diatur atau bernilai < 2.
    - **Pembersihan Seluruh Nilai Default di Modal Harga Grosir (`#modal-wholesale-config`)**:
      - Saat membuka baris yang berstatus `Pilih`, kedua radio `Normal` dan `Bertingkat` dibiarkan uncheck tanpa pilihan default.
      - Memilih jenis `Normal` menyajikan seluruh input field (`Min. Order`, `Max. Order`, `Potongan Harga`) dalam keadaan kosong murni (`""`) dengan placeholder informatif (menghilangkan angka default kaku 10, 50, 500).
      - Memilih jenis `Bertingkat` menyajikan tabel tier dengan 1 baris kosong murni (`""`) tanpa angka default kaku (10, 50, 500, 1000). Tombol `+ Tambah Tier` juga menambahkan baris dengan kolom potongan kosong.
    - **Stepper Qty Konsisten +1/-1 & Validasi Kelipatan Dinamis pada Drawer dan PDP**:
      - Nilai awal Qty saat membuka drawer variasi maupun halaman PDP selalu dimulai dari angka `1` (menghapus auto-jump ke `min_order` atau `step_multiplier`).
      - Tombol `+` selalu menambah +1 secara presisi, dan tombol `-` selalu mengurangi -1 (minimal 1).
      - Jika nilai Qty saat ini belum memenuhi kelipatan yang ditentukan, menampilkan pesan notifikasi dinamis `"Jumlah pesanan wajib kelipatan [X] Pcs Mohon sesuaikan jumlah pesanan Cth: [Contoh kelipatan],Dst."` serta mengunci (disable) tombol `Beli Sekarang` dan `Masukkan ke Keranjang` baik di Drawer Shopee Preview, Mini PDP, maupun PDP utama.
    - [x] **Stabilisasi Form Produk Bagian 26: Persistensi & Validasi Harga Grosir Per Variasi (`js/product-form.js`, `js/db.js`, `tests/wholesale-variant.spec.js`)**:
      - Memperbaiki ID collision pada selector input diskon grosir di `btnSaveWholesale` (menggantikan pencarian global `document.getElementById` dengan scoped `modal.querySelector` sehingga pembacaan nilai potongan harga variasi selalu akurat dan tidak terbentur input Step 1).
      - Menyempurnakan mekanisme pergantian mode `Normal` <-> `Bertingkat` pada modal grosir per variasi tanpa kehilangan data, membaca nilai radio aktif secara presisi dan mempertahankan nilai in-flight antar mode.
      - Menjamin persistensi penuh harga grosir per variasi ke database (`js/db.js`): menyimpan `wholesale_mode` dan `wholesale_tiers` pada setiap baris material di tabel `materials`, serta `wholesale_mode_by_variant` dan `wholesale_by_variant` pada tabel produk.
      - Hidrasi dua arah dan Zero Mutation saat produk dimuat kembali ke Form Edit (`ProductForm.init('edit')`), memastikan indikator matriks kombinasi dan modal tiap variasi pulih sempurna.
      - Menghapus seluruh nilai default tak diminta pada pembuatan tier baru, memvalidasi penolakan tier kosong dan rentang terbalik (max < min), serta memperbaiki validasi form submit agar tidak memblokir produk ber-variasi.
      - **Tugas 01D — Penyempurnaan Tata Letak & Validasi Rentang Grosir Bertingkat**:
        - Mengganti label berulang `Tier 1, Tier 2, Tier 3` dengan kolom `No.` berpenomoran urut otomatis (1, 2, 3...) yang diperbarui tanpa celah saat baris ditambah atau dihapus.
        - Logika otomatis `Min. Order`: baris pertama dimulai kosong; baris baru otomatis menghitung `prevMax + 1` jika `Max. Order` sebelumnya valid, dan tetap kosong jika belum valid (tanpa angka default statis 10, 50, 500, atau 1.000).
        - Kolom `Min. Order` pada baris berikutnya tidak lagi `readonly`, seller dapat mengoreksi nilai secara manual dengan validasi aman.
        - Validasi rentang menyeluruh: pencegahan rentang terbalik, pencegahan baris perantara tanpa batas maksimum, dan penolakan rentang bertumpang tindih (overlap).
        - Konflik akibat perubahan `Max. Order` memicu pesan peringatan antarmuka yang jelas (`#wholesale-tiered-conflict-msg`) tanpa diam-diam menimpa nilai manual seller pada baris lain.
  - [x] **Penyempurnaan Form Produk Bagian 27: Perbaikan Tampilan Max. Order Variasi, Desain Kartu Radio Ketersediaan Opsi, dan Switch Aktivasi Grosir Per-Variasi (`js/product-form.js`, `css/admin.css`, `js/db.js`, `docs/PRD_MASTER.md`)**:
    - **Penyempurnaan Tampilan Input Max. Order pada List Variasi Produk**:
      - Menghilangkan tombol spinner panah naik-turun (`-webkit-inner-spin-button`, `-webkit-outer-spin-button`, `-moz-appearance: textfield`) khusus pada input `.combo-max-order-input` di seksi matriks kombinasi (`css/admin.css`).
      - Mempertahankan `type="number"`, input angka, dan popover saran "Tanpa Batas".
      - Menyesuaikan lebar dan padding input (`w-28 px-2.5 py-1.5`) agar teks placeholder `"Tanpa Batas"` terbaca utuh tanpa terpotong atau merusak struktur tata letak tabel/tampilan mobile.
      - Saat tanpa batas: nilai input tetap string kosong `""`, placeholder `"Tanpa Batas"`, dan representasi state tersimpan sah (`max_order = null` dan `is_unlimited_max_order = true`).
    - **Modernisasi Modal Ketersediaan Opsi (`#modal-option-dependency`)**:
      - Mengganti segmented control lama menjadi dua kartu radio sejajar (`Umum` dan `Spesifik`) berdesain konsisten dengan modal pengaturan harga grosir.
      - Menempatkan radio di sisi kiri dengan teks rata kiri, tinggi ringkas, border tipis, dan sudut `rounded-md`.
      - Status aktif/terpilih menampilkan border dan radio beraksen warna tema (`var(--color-primary)`) dengan latar belakang `var(--color-primary-subtle)`, sedangkan status tidak terpilih berlatar belakang netral.
      - Menghilangkan indikator bullet karakter ●/○ serta blok warna solid lama.
      - Mempertahankan format judul presisi, deskripsi tunggal dinamis (`#dep-mode-desc`), pilihan induk/pemicu, tombol Simpan/Batal, dan seluruh logika keterkaitan opsi.
    - **Switch Aktivasi & Reklasifikasi Modal Harga Grosir per Variasi 1 (`#modal-wholesale-config`)**:
      - Menambahkan toggle switch aktivasi per baris di atas pilihan mode grosir dengan label dinamis: `"Aktifkan Harga Grosir Pada Produk Jenis Variasi [Nama Opsi Variasi 1]"`.
      - Kondisi Switch OFF: menyembunyikan pilihan mode dan input grosir, tidak memblokir simpan, dan menonaktifkan penerapan diskon grosir baris tersebut pada perhitungan Uji Coba Admin tanpa menghapus konfigurasi harga yang tersimpan di buffer.
      - Kondisi Switch ON: menampilkan pilihan mode (Satuan / Bertingkat) dan form input terkait.
      - Mengganti teks tampilan `"Normal"` menjadi `"Satuan"` pada modal dan ringkasan sel tabel List Variasi Produk, sembari mempertahankan nilai internal `'normal'` agar data lama kompatibel 100%.
      - Status aktivasi per-variasi disimpan independen (`mat.is_wholesale_enabled` dan `product.wholesale_enabled_by_variant`) serta dipulihkan sempurna saat edit produk.
      - Menjaga kompatibilitas mundur: produk lama dengan data grosir yang sudah aktif tetap aktif (fallback ke `true` jika data tier terisi).
      - Menjaga konfigurasi baru agar tidak otomatis memilih mode atau mengisi angka default.
      - Perhitungan harga Uji Coba Admin menghormati status aktif per baris tanpa mengubah rumus harga yang ada.
    - **Penyempurnaan Modal Harga Grosir, Switch Mobile, dan Pratinjau Produk (Tugas 1)**:
      - Menghapus teks tambahan `Untuk opsi: [Nama Opsi]` (`#wholesale-modal-subtitle`) di bawah judul utama modal Pengaturan Harga Grosir.
      - Menyederhanakan dan merapikan teks switch per-variasi menjadi `Aktifkan harga grosir untuk [Nama Opsi]` dengan nama opsi dinamis dari Variasi 1.
      - Menata ulang layout switch pada mobile dengan `flex items-center gap-2.5 w-full`, switch container `shrink-0`, dan label teks `break-words flex-1 min-w-0` agar tidak bertumpuk, terpotong, atau keluar batas modal pada layar sempit.
      - Menghilangkan label informasi potongan harga grosir amber (`Potongan Rp .../Pcs Minimal ...Pcs pesanan`) dari tampilan Pratinjau Detail Produk (Mini PDP) pada Admin, sembari mempertahankan seluruh aturan, perhitungan harga grosir, diskon promo, stok, dan simulasi Uji Coba tanpa mengubah halaman detail produk pembeli.
    - **Fitur Panduan Ukuran Produk (Pakaian, Celana, Sepatu) (Tugas 2 & Revisi)**:
      - Mengadopsi gaya tabel bersih (*clean flat, compact, mobile-first*) mengikuti styling List Variasi Produk (`#combination-matrix-section`) dengan warna tema dinamis, header rapi, tanpa elemen kapsul, kartu bertumpuk, atau ikon dekoratif tabel.
      - Posisikan seluruh bagian Panduan Ukuran tepat berada di bawah komponen **Input Ukuran (P x L)** (`#card-custom-dimension-pxl`).
      - Menyediakan 3 Template Cepat kategori:
        - **Pakaian**: Ukuran, Panjang, Lebar Dada, Bahu, Rekomendasi Berat, Rekomendasi Tinggi.
        - **Celana**: Ukuran, Panjang Celana, Lingkar Pinggang, Lingkar Pinggul, Lingkar Paha.
        - **Sepatu**: Ukuran EU, Ukuran US, Ukuran UK, Panjang Kaki (cm).
      - Menggunakan mekanisme **Input/Pilih** pada judul kolom terintegrasi sistem *clean datalist* dengan saran kontekstual sesuai template aktif; pengguna dapat mengetik judul bebas maupun memilih saran, serta tetap dapat diedit kembali.
      - Ikon hapus kolom menggunakan ikon tempat sampah konsisten UI Admin (`bi-trash3-fill`) ringkas tanpa teks tambahan.
      - Header kolom paling kanan hanya menampilkan tombol tambah kolom baru (`+`) yang terpusat dan rapi tanpa teks "Aksi".
      - Aksi hapus baris menggunakan tombol ikon Delete (`bi-trash3-fill`) ringkas dengan tooltip "Hapus Baris", menggantikan teks "Hapus" agar konsisten penuh dengan ikon hapus kolom.
      - Proteksi penimpaan data menggunakan modal konfirmasi internal yang bersih dan profesional (`#modal-size-guide-template-confirm`), tanpa `window.confirm()` bawaan browser ("This page says"). Tombol Batal mempertahankan seluruh data dan template, serta tidak menampilkan modal jika tidak ada data yang berisiko hilang.
      - Mendukung switch aktif/nonaktif dan pilihan tipe representasi (Tabel Data atau Upload Gambar).
      - Persistensi data `size_guide` terintegrasi pada `primaryState`, `js/db.js` (`createProduct` dan `updateProduct`), dan dipulihkan kembali saat edit produk di `loadProductForEdit`. Menjamin kompatibilitas mundur penuh untuk produk lama tanpa mengganggu harga, HPP, stok, variasi, atau grosir.
    - **Integrasi Panduan Ukuran dengan Variasi dan Detail Produk Uji Coba (Tugas 3 & Revisi 3B)**:
      - **Keterkaitan dengan Variasi & Komponen Dropdown Kustom Input/Pilih**:
        - Tanpa variasi aktif: tidak menampilkan pengaturan pengaitan.
        - 1 variasi aktif: otomatis dikaitkan dengan variasi tersebut (`tier1`), tanpa dropdown.
        - 2–4 variasi aktif: menggunakan komponen dropdown kustom bergaya **Input/Pilih** Admin (bukan `<select>` native), bersifat pilihan saja tanpa input teks manual, dengan label dinamis seller dan placeholder *"Pilih variasi"*. Seller wajib memilih sendiri satu variasi aktif (tidak ada default otomatis).
        - Validasi penyimpanan: jika Panduan Ukuran aktif dan ada 2–4 variasi, seller dicegah menyimpan produk sebelum memilih variasi dengan pesan validasi *"Pilih variasi yang dikaitkan dengan Tabel Ukuran."*.
        - Menyimpan keterkaitan menggunakan identitas internal variasi (`tier1`, `tier2`, `tier3`, `tier4`), bukan nama label.
        - Mode edit & proteksi referensi aman: mempertahankan pilihan tersimpan jika variasi masih valid. Jika variasi terkait dinonaktifkan/dihapus, pilihan dikosongkan dan meminta seller memilih ulang. Produk lama tanpa Panduan Ukuran tidak terpengaruh.
        - Arsitektur tabel tunggal: konfigurasi dan data tabel panduan ukuran tetap tunggal dan terpadu.
      - **Akses & Perilaku Pembukaan Tabel Ukuran pada Detail Produk**:
        - *Detail Produk Utama*: Membuka tabel/gambar ukuran secara **inline expand/collapse** langsung di dalam kartu produk tepat di atas baris Spesifikasi (bukan modal/drawer). Klik kembali untuk menutup (toggle).
        - *Drawer Variasi*: Membuka bottom sheet/drawer Tabel Ukuran terpisah (`z-50`), tanpa mereset pilihan variasi pengguna saat drawer ditutup (`e.stopPropagation()` mencegah salah klik).
        - Selalu menampilkan akses *"Tabel Ukuran"* mandiri tepat di atas baris *"Spesifikasi"* saat fitur aktif, baik produk memiliki variasi maupun tidak.
        - *Akses Tambahan pada Header Chip Variasi*: Hanya ditampilkan setelah pengguna memilih opsi variasi yang valid (tidak tampil saat header masih berstatus *"Tersedia (X) [Nama Variasi]"*).
        - Jika dinonaktifkan, seluruh akses *"Tabel Ukuran"* disembunyikan.
      - **Penyempurnaan Tampilan Tabel Ukuran (Clean Flat, Compact & Warna Brand)**:
        - Ukuran teks nilai sel diperkecil konsisten (`text-[10px]`) dan nyaman dibaca di mobile/desktop.
        - Warna teks nilai seluruh sel mengikuti warna tema/brand dinamis seller (`color: var(--color-primary)`).
        - Seluruh kolom dan sel rata tengah (`text-center`).
        - Menghilangkan `border-radius` tabel (`rounded-none`).
        - Latar header menggunakan warna tema ber-opacity rendah (`var(--color-primary-subtle)`), dengan teks header `--color-primary` ber-opacity penuh.
        - Garis pemisah halus (`divide-y divide-slate-100`, `border-slate-200`) dan scroll horizontal ringkas (`overflow-x-auto scrollbar-thin`).
      - **Posisi Akses pada Variasi**:
        - *Mode chip langsung*: teks *"Tabel Ukuran"* di sebelah kanan judul variasi dengan `justify-between` hanya setelah opsi dipilih.
        - *Mode daftar/accordion/drawer*: teks *"Tabel Ukuran"* di bawah pilihan opsi variasi terkait, rata kiri (`text-left`).
        - *Mode dropdown/select*: teks *"Tabel Ukuran"* ditempatkan pada area grup variasi terkait di bawah trigger select, terlihat jelas dan dapat diklik tanpa mengganggu pembukaan dropdown popover.
      - **Konsistensi Tipografi Detail Produk Utama**:
        - Teks *"Tabel Ukuran"* dan *"Spesifikasi"* pada baris Detail Produk disamakan secara konsisten: ukuran font sama (`text-xs`), ketebalan `font-medium` (500), warna (`text-slate-700`), tinggi baris (`leading-normal`), dan perataan vertikal sejajar.
        - Judul grup variasi pada tampilan daftar/drawer diperkecil dan diringankan menjadi `text-[11px] font-medium text-slate-600`.
    - **Penyempurnaan Layout Panduan Ukuran & Urutan Pengaturan (Revisi Tugas 4A)**:
      - **Penyelarasan Layout Header Panduan Ukuran**:
        - Menghilangkan container border, background abu-abu (`bg-slate-50`), dan bentuk kartu nested pada switch header Panduan Ukuran.
        - Mengadopsi struktur visual yang selaras penuh dengan kartu **Input Ukuran (P x L)** tepat di atasnya: judul (`text-sm font-bold text-slate-900`) dan deskripsi (`text-xs text-slate-500`) rata kiri, toggle switch di sebelah kanan dengan pemisah garis halus (`border-t border-slate-100`).
        - Desain bersih, ringkas, dan mobile-first.
      - **Urutan Pengaturan & Wajib Pilih Variasi Terlebih Dahulu**:
        - Jika Panduan Ukuran aktif dan ada 2–4 variasi aktif: seller wajib memilih **Kaitkan dengan Variasi \*** terlebih dahulu sebelum dapat memilih Tipe Panduan Ukuran.
        - Jika variasi belum dipilih lalu seller mengklik opsi **Tipe Panduan Ukuran** (baik label maupun radio), sistem mencegah pemilihan tipe apa pun, mempertahankan kedua radio tetap unselected, memberikan pesan petunjuk singkat *"Pilih variasi terlebih dahulu."*, memfokuskan dan menggulir ke trigger dropdown, serta membuka popover daftar pilihan variasi secara otomatis.
        - Setelah variasi dipilih, seller dapat langsung memilih **Tabel Data** atau **Upload Gambar**.
      - **Tanpa Tipe Default untuk Konfigurasi Baru**:
        - Saat konfigurasi Panduan Ukuran baru dibuat atau diaktifkan pertama kali, kedua tipe tidak terpilih (`type: ''`).
        - Tabel tidak ditampilkan sebelum seller secara sadar memilih **Tabel Data**. Jika memilih **Upload Gambar**, dropzone upload foto bagan yang ditampilkan.
        - Jika produk tanpa variasi atau hanya memiliki 1 variasi aktif, seller dapat langsung memilih tipe (untuk 1 variasi, pengaitan tetap otomatis).
        - Mode edit produk lama tetap mempertahankan tipe, variasi terkait, tabel kolom/baris, maupun foto bagan yang tersimpan.
        - Berpindah antar tipe tidak menghapus data tabel atau gambar yang telah diisi sebelumnya.
      - **Validasi Simpan Lengkap**:
        - Memastikan proses simpan hanya meloloskan konfigurasi Panduan Ukuran aktif yang lengkap: wajib memilih variasi terkait (jika 2–4 variasi), wajib memilih tipe (Tabel Data / Upload Gambar), dan wajib mengunggah foto bagan jika tipe Upload Gambar dipilih.
    - **Modal Input Ukuran (P x L) pada Simulasi Hitung Harga (Tugas 4B)**:
      - **Kontrol Pemicu Ringkas & Modal Internal**: Menggantikan dua input langsung Panjang (P) dan Lebar (L) pada panel Simulasi Hitung Harga dengan satu tombol pemicu ringkas (`#btn-open-sandbox-dim-modal`).
      - Menampilkan teks ringkasan ukuran yang diterapkan secara tebal (misalnya `120 × 80 cm` atau placeholder *"Masukkan Ukuran (P x L)"* saat belum diisi), dilengkapi ikon pensil edit.
      - **Modal Responsif & Mobile-First (`#modal-sandbox-dim-input`)**:
        - Tata letak responsif: 1 kolom vertikal bertumpuk pada mobile (`grid-cols-1`) dan 2 kolom seimbang pada desktop (`sm:grid-cols-2`).
        - Label satuan dinamis mengikuti unit dimensi produk (`cm`, `m`, `mm`, `inci`).
        - Tombol aksi: **Batal** (`#btn-cancel-sandbox-dim-modal`) dan **Terapkan** (`#btn-apply-sandbox-dim-modal`).
        - Tombol Batal, tombol silang header (`x`), klik di luar modal (backdrop), atau tombol Escape menutup modal tanpa mengubah nilai state sebelumnya.
        - Membuka modal kembali memuat nilai terakhir yang berhasil diterapkan.
        - Validasi ketat angka positif: nilai P dan L harus valid dan lebih besar dari 0 (`> 0`). Menampilkan pesan error *"Masukkan angka Panjang (P) dan Lebar (L) yang valid (lebih besar dari 0)."* dan border merah jika tidak valid.
      - **Pertahankan Perhitungan Harga Real-Time**:
        - Mempertahankan integrasi penuh dengan `sandboxPxlState.simLength`, `sandboxPxlState.simWidth`, serta elemen hidden inputs `#sandbox-input-dim-p` dan `#sandbox-input-dim-l`.
        - Memanggil fungsi kalkulasi `updateSandboxCalculation()` secara otomatis setelah ukuran baru diterapkan.
        - Tidak mengubah rumus perhitungan, pemilihan opsi komponen utama, variasi tambahan, harga, HPP, kelipatan, maupun kartu konfigurasi ukuran utama produk.
    - **Penyempurnaan Modal Simulasi, Konsistensi Switch, dan Syarat Panduan Ukuran (Revisi Tugas 4D)**:
      - **Perbaikan Modal Input Ukuran (P x L) — Simulasi Hitung Harga**:
        - Memperbaiki pemicu pembukaan modal `#modal-sandbox-dim-input` melalui event delegation global pada `document` dan binding langsung elemen. Tombol `#btn-open-sandbox-dim-modal` dijamin 100% responsif membuka modal bahkan setelah kartu variasi atau sub-panel di-render ulang secara dinamis.
        - Memastikan modal memiliki z-index tinggi (`z-[100]` / `style="z-index: 9999;"`) agar tampil di atas seluruh lapisan antarmuka baik pada mobile maupun desktop.
        - Nilai masukan Panjang (P) dan Lebar (L) yang diterapkan langsung memperbarui ringkasan tombol pemicu, hidden inputs, dan perhitungan simulasi harga real-time tanpa duplikasi event listener.
        - Tombol Batal, tombol silang header, backdrop klik, atau tombol Escape menutup modal tanpa mengubah nilai state sebelumnya, serta membuka kembali modal menampilkan nilai terakhir yang diterapkan.
      - **Penyelarasan Konsistensi Switch Antara Input Ukuran (P x L) dan Panduan Ukuran**:
        - Menjadikan switch **Input Ukuran (P x L)** (`#toggle-custom-dimension`) sebagai acuan visual standar yang identik: struktur switch, ukuran track (`w-11 h-6`), rounded pill, thumb bundar putih (`after:h-5 after:w-5 after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:transition-all`), warna track OFF (`bg-slate-200`) dan ON (`peer-checked:bg-[var(--color-primary)]`).
        - Menghapus class legacy `.toggle-switch-input` dari switch Panduan Ukuran agar styling dan perilaku transisi murni Tailwind CSS dan selaras sempurna.
        - Menjaga keselarasan header: judul dan deskripsi rata kiri, switch rata kanan dengan pemisah garis halus (`border-t border-slate-100 pt-3`), tanpa container border atau kartu bertumpuk.
      - **Syarat Aktivasi Panduan Ukuran untuk Produk Tanpa Variasi**:
        - Produk tanpa variasi (`!has_variants`) diwajibkan memiliki **Harga Jual** valid (`price > 0`) sebelum switch Panduan Ukuran dapat diaktifkan.
        - Jika Harga Jual kosong, nol, atau tidak valid saat switch Panduan Ukuran diklik: sistem membatalkan pengaktifan toggle (`checked = false`), mengarahkan layar (*smooth scroll*) ke input Harga Jual (`#input-single-price`), memberikan indikator fokus dan *ring-highlight* merah selama 3 detik, serta menampilkan pesan petunjuk singkat *"Isi Harga Jual terlebih dahulu."*.
        - Setelah Harga Jual valid, seller dapat mengaktifkan Panduan Ukuran dengan lancar.
        - Jika Harga Jual kemudian dihapus atau menjadi tidak valid, proses simpan produk (`validateForm()`) memblokir penyimpanan dengan error *"Isi Harga Jual terlebih dahulu."* tanpa menghapus data konfigurasi Panduan Ukuran yang sudah dibuat.
        - Untuk produk dengan variasi, aturan yang telah berlaku tetap dipertahankan penuh (1 variasi otomatis terkait, 2–4 variasi wajib memilih pengaitan).
    - **Revisi Layout Admin — Simulasi Harga dan Panduan Ukuran**:
      - **Modal Lengkap Simulasi Hitung Harga (`#modal-sandbox-pxl-simulator`)**:
        - Memindahkan seluruh panel kalkulator Simulasi Hitung Harga dari tampilan inline accordion ke dalam popup modal internal (`#modal-sandbox-pxl-simulator`).
        - Tombol pemicu `#btn-toggle-sandbox-simulator` membuka modal yang memuat kalkulator lengkap: pemilihan opsi komponen utama (`#sandbox-select-main-option`), input dimensi langsung Panjang (P) dan Lebar (L) (`#sandbox-input-dim-p` & `#sandbox-input-dim-l`), variasi tambahan (`#sandbox-finishing-options-list`), dan rincian kalkulasi harga real-time (`#sandbox-calc-results-breakdown`).
        - Nilai simulasi dipertahankan di state saat modal ditutup (melalui tombol silang header, tombol Tutup footer, klik backdrop, maupun Escape) dan dimuat kembali saat dibuka ulang.
        - Modal di-attach langsung ke viewport body guna mengeliminasi batasan *containing block* dari transisi `#wizard-form-col` dan *overflow scrolling* container utama `#admin-main-viewport`.
      - **Penataan Scrollbar Modal Panduan Aturan Ukuran Variasi (`#modal-help-dimension-rule`)**:
        - Menata ulang layout modal menjadi `flex flex-col max-h-[85vh] rounded-2xl overflow-hidden` sehingga header judul dan tombol tutup tetap terkunci (fixed) di atas, footer tombol Mengerti di bawah, dan body modal menggulir mandiri di dalam kontainer.
        - Menambahkan scrollbar ramping dengan styling terisolasi (`custom-modal-scrollbar`) yang rapi di dalam sudut kurva `rounded-2xl`, menghilangkan tumpang-tindih scrollbar ke border luar dan mencegah scroll horizontal.
      - **Kompaksi Tabel Panduan Ukuran pada Tampilan Mobile (`#size-guide-matrix-table`)**:
        - Menyesuaikan tipografi dan spasi tabel secara lokal pada mobile (`min-w-[96px] sm:min-w-[120px]`, `h-7 sm:h-8`, `text-[11px] sm:text-xs`, padding `p-1 sm:p-2`) agar proporsional dan nyaman tanpa mengurangi area sentuh.
        - Menyelaraskan tombol hapus kolom (`.btn-del-size-col`) pada ruang sejajar tersendiri dan memberikan padding kanan memadai (`pr-6 sm:pr-7`) pada input header kolom sehingga teks judul kolom tidak lagi bertumpuk/terpotong oleh kontrol hapus (X) atau panah pilihan.
        - Mengunci scroll horizontal di dalam wadah tabel (`overflow-x-auto`) sehingga halaman luar tidak ikut melebar atau menciut.
      - **Penyeragaman Dropdown Komponen Utama Ukuran & Satuan Ukuran Bergaya Input/Pilih Kustom**:
        - Menggantikan tampilan `<select>` bawaan browser pada **Komponen Utama Ukuran** (`#select-dimension-main-component`) dan **Satuan Ukuran *** (`#select-dimension-unit`) dengan komponen dropdown kustom bergaya Input/Pilih yang mengacu pada pola `#custom-select-size-guide-linked-variation`.
        - Bersifat murni *selection-only* (hanya memilih opsi daftar, tanpa input teks manual atau pencarian) dengan label terpilih, panah chevron interaktif, dan popover daftar opsi dengan ikon centang aktif.
        - Mempertahankan elemen `<select>` tersembunyi untuk menjaga kompatibilitas penuh terhadap *event change*, sinkronisasi label satuan luas, konversi satuan, pengosongan aturan tidak kompatibel, serta validasi form.
      - **Penyeragaman Gaya Switch/Toggle dan Penghapusan Ikon Dekoratif**:
        - Menghapus ikon dekoratif di samping judul/pemicu:
          - Menghapus kotak ikon tanda tanya dekoratif (`bi-question-lg`) di samping judul modal `#modal-help-dimension-rule` ("Panduan Aturan Ukuran Variasi") dengan tetap mempertahankan judul bersih dan tombol tutup fungsional (`.btn-close-help-rule`).
          - Menghapus ikon kalkulator dekoratif (`bi-calculator`) pada tombol pemicu `#btn-toggle-sandbox-simulator` ("Simulasi Hitung Harga") dan kotak ikon dekoratif pada header popup modal `#modal-sandbox-pxl-simulator`, dengan tetap mempertahankan teks tombol, judul, subjudul, dan tombol tutup fungsional (`.btn-close-sandbox-simulator`).
        - Menstandarkan seluruh switch/toggle ON/OFF di form produk Admin (termasuk *Input Ukuran (P x L)*, *Pengiriman*, *Promo Bulanan*, *Promo Harian*, *Sistem COD*, *Pre-Order (PO)*, *Tampilkan di Etalase Toko*, *Label Khusus*, *Batas Minimal Pesanan (Harga & HPP)*, *Komisi Afiliasi*, dan *Harga Grosir*) mengikuti acuan visual switch **Panduan Ukuran** (`#toggle-size-guide-enable`):
          - Dimensi track konsisten `w-11 h-6` (44px × 24px) dengan lekukan penuh (`rounded-full`).
          - Warna status OFF konsisten abu-abu terang `bg-slate-200` (`#e2e8f0`).
          - Warna status ON dinamis mengacu tema brand toko `peer-checked:bg-[var(--color-primary)]` tanpa hardcode warna.
          - Dimensi thumb 20px × 20px (`after:h-5 after:w-5`) dengan posisi rapi `top-[2px] left-[2px]`, warna putih ber-border `border-slate-300`, transisi halus (`after:transition-all`), dan bergeser penuh saat aktif (`peer-checked:after:translate-x-full peer-checked:after:border-white`).
          - Menghilangkan class legasi (`toggle-switch-input`, `toggle-switch-track`) dan menyelaraskan CSS override di `css/admin.css` agar 100% sinkron dengan utility class Tailwind.
      - **Revisi Layout Atribut & Keterangan Spesifikasi Tambahan (`SC-ADMIN-LAYOUT-SPEC-01`)**:
        - Menghapus ikon dekoratif `bi-card-checklist` di samping judul `"Atribut & Keterangan Spesifikasi Tambahan"`, menyisakan teks judul bersih dan counter baris.
        - Menyempurnakan tombol tambah baris spesifikasi (`#btn-add-spec-row`): menyajikan satu ikon plus (`bi-plus-lg`) diikuti teks `"Tambah Baris Spesifikasi"` (menghapus karakter literal `+` ganda pada teks).
        - Menampilkan header kolom `"Judul"`, `"Keterangan"`, dan `"Aksi"` (`#custom-specs-thead`) secara kondisional hanya ketika minimal terdapat 1 baris spesifikasi:
          - Pada kondisi awal kosong: header kolom tersembunyi (`hidden`), tombol tambah baris tetap tampil dan aktif.
          - Saat baris pertama ditambahkan: header kolom muncul bersamaan dengan baris baru.
          - Saat baris terakhir dihapus: header kolom otomatis tersembunyi kembali.
          - Saat mengedit produk yang telah memiliki baris spesifikasi: header kolom dan isi baris langsung tampil.
          - Penentuan visibilitas mengacu langsung pada aliran data/rendering baris tanpa state duplikat.
          - Kolom `"Aksi"` dipertahankan rata tengah (`text-center`) tepat di atas tombol kontrol hapus per-baris.
      - **Preview Floating Action Button & Pembatalan Bilah Aksi Bawah (`SC-ADMIN-LAYOUT-NAV-02-R1`)**:
        - **Pembatalan Bilah Aksi Bawah Sticky/Fixed**:
          - Sesuai arahan pemilik, bilah aksi lekat bawah (*bottom-fixed action bar*) dibatalkan.
          - Tombol aksi navigasi Step 1 (**Batal** `#btn-step-1-cancel` & **Lanjutkan** `#btn-step-1-next`) dan Step 2 (**Kembali** `#btn-step-2-prev`, **Simpan Draf** `#btn-save-draft`, & **Simpan Produk** `#btn-submit-product`) dikembalikan ke aliran dokumen normal (*normal document flow*) di ujung bawah kartu formulir masing-masing.
          - Seluruh dekorasi, pembungkus bilah lekat/fixed, dan padding kompensasi (`pb-20 sm:pb-24`) dihapus bersih, mengembalikan padding natural pembungkus form (`pb-8 sm:pb-12`).
          - Seluruh ID tombol, urutan tombol, penanganan event, validasi berurutan (*sequential gating*), status loading/disabled, dan penyimpanan data produk dipertahankan 100%.
        - **Retensi Preview Floating Action Button (FAB)**:
          - **Desktop Step 1 (`#btn-expand-preview-sidebar`)**: Tetap mempertahankan FAB horizontal bulat melayang (`rounded-full shadow-xl fixed right-6 bottom-6 z-25`) di kanan bawah memuat ikon mata (`bi-eye`) dan teks "Pratinjau". Offset bawah disesuaikan menjadi `bottom-6` (`1.5rem`) karena bilah aksi lekat telah ditiadakan.
          - **Mobile (Step 1 & Step 2) (`#btn-fab-live-preview`)**: Mempertahankan tampilan rounded pill, posisi tengah horizontal (`left-1/2 -translate-x-1/2`), dan mengembalikan jarak vertikal normal `bottom-4` (`1rem`).
          - Mempertahankan tombol Pratinjau Step 2 (`#btn-subnav-toggle-preview`) pada subnavbar lekat desktop dan aturan penutupan otomatis saat panel samping dibuka.
          - Seluruh FAB tetap berada di bawah hierarki overlay drawer sheet (`z-95`) dan popup modal dialog (`z-100`).
      - **Penyelarasan Layout Panel Pratinjau Step 1–2 (`SC-ADMIN-PREVIEW-LAYOUT-03`)**:
        - **Header Step 1**: Mengganti ikon mata dan teks judul "Preview / Kartu Produk" dengan tab tersegmen teks kompak `[Pratinjau]` (`#btn-step1-tab-preview` / `#btn-step1-tab-preview-mob`) dan `[Desain Kartu]` (`#btn-step1-tab-design` / `#btn-step1-tab-design-mob`).
          - Kondisi default memilih `Pratinjau`: menampilkan baris simulasi diskon dan kartu produk live; menyembunyikan kontrol editor desain.
          - Memilih `Desain Kartu`: mempertahankan baris simulasi diskon dan kartu produk live yang sama di bagian atas, serta menampilkan panel kontrol kustomisasi desain kartu yang sudah ada di bagian bawah.
          - State tab Step 1 (`previewStep1Tab`) dipisahkan secara independen dari state simulasi uji coba Step 2 (`previewTestState`). Pergantian tab murni mengubah presentasi visibilitas tanpa mereset konfigurasi kartu (`card_config`) atau memicu preset default.
          - Menghapus judul dekoratif repetitif "Desain Kartu" beserta ikon palet di dalam editor saat tab aktif.
        - **Header Step 2**: Mempertahankan tab `[Pratinjau]` (`#btn-preview-mode-passive` / `#btn-preview-mode-passive-mob`) dan `[Uji Coba]` (`#btn-preview-mode-test` / `#btn-preview-mode-test-mob`) beserta subjudul `"Detail Produk"` dan kotak peringatan validasi (`#preview-test-mode-alert`). Menghapus ikon mata dan ikon petir dari tombol header untuk menjaga konsistensi teks kompak dengan Step 1.
        - **Baris Simulasi Diskon (Kedua Step & Layar)**: Menyederhanakan menjadi baris kompak bersih `[checkbox] Simulasi Diskon` (`#cfg-simulate-countdown-preview` / `#cfg-simulate-countdown-preview-mob`), menghapus ikon petir dekoratif, teks literal "ON", serta wrapper border/latar tebal. Menerapkan `accent-color: var(--color-primary)` dan indikator fokus keyboard `focus-visible`.
        - **Pembersihan Sekitar Pratinjau**: Menghapus border putus-putus (`border-dashed`) dan kotak abu-abu di sekeliling kontainer kartu pratinjau desktop, menjaga tampilan bersih datar tanpa kotak dekoratif bersarang.
        - **Pembeda Visual Kartu Produk Step 1 (`SC-ADMIN-PREVIEW-LAYOUT-03-R1`)**:
          - Memberikan pembungkus area kartu (`#preview-card-outer-wrapper` desktop dan `#preview-card-outer-wrapper-mob` mobile) dengan latar abu-abu netral sangat muda token proyek (`bg-slate-100/70`) dan sudut membulat halus (`rounded-xl`).
          - Menerapkan padding 12px (`p-3`) dan lebar maksimum outer wrapper `max-w-[284px]` di sekeliling kontainer kartu (`max-w-[260px]`), sehingga keempat tepi kartu produk putih terlihat kontras dan tegas terhadap latar drawer/sidebar tanpa mempersempit dimensi kartu asli.
          - Berlaku konsisten di Step 1 pada tab `[Pratinjau]` maupun tab `[Desain Kartu]`, baik pada sidebar desktop maupun drawer mobile.
          - Terisolasi hanya di belakang kartu: header, checkbox simulasi diskon, dan panel editor tidak menerima latar abu-abu tersebut.
          - Terisolasi dari Step 2: Pada Step 2 (Mini PDP), kelas latar dan padding otomatis dilepas (reset ke `max-w-[260px]`) sehingga layout Mini PDP tetap utuh tanpa modifikasi.
        - **Kustomisasi & Pemulihan Desain Kartu Step 1 (`SC-ADMIN-CARD-DESIGN-04`)**:
          - **Latar Pratinjau Mengikuti Tema Body**: Menghapus padding `p-3/12px` dan pembatas lebar `284px` pada pembungkus kartu Step 1 (`#preview-card-outer-wrapper` desktop dan `#preview-card-outer-wrapper-mob` mobile). Mengganti latar abu-abu statis dengan warna Body dinamis dari tema aktif via `getThemeBodyColor()` (mengacu pada `settings.body_bg_color || '#f8fafc'` dari `DB.getSettings()` dan `--color-body-bg`). Latar diterapkan secara terisolasi hanya di belakang kartu Step 1 (tab Pratinjau & Desain Kartu); Step 2 (Mini PDP) tetap terisolasi tanpa latar.
          - **Tombol Batal dan Pemulihan Desain**:
            - Menambahkan tombol sekunder `[Batal]` (`#btn-cancel-card-design` desktop dan `#btn-cancel-card-design-mob` mobile) berdampingan dengan `[Simpan Perubahan]` pada panel kustomisasi desain kartu.
            - Mengelola state snapshot terisolasi (`cardDesignSnapshot`) dengan kunci sesi spesifik per-produk dan per-model (`${currentEditingId || 'new'}__${primaryState.card_variant}`).
            - Mengambil snapshot mendalam konfigurasi awal (`card_config`, `use_default_card_design`, footer bertingkat `custom_footer_1`/`custom_footer_2`, flat footer, dan countdown) sebelum perubahan pertama terjadi.
            - Menekan `[Batal]` memulihkan seluruh pengaturan desain, input editor, status Default/Ubah Kartu, dan preview kartu secara instan tanpa menulis/menghapus database preset, tanpa mengubah data formulir produk, dan tanpa menutup drawer.
            - Setelah `[Simpan Perubahan]` berhasil, snapshot diperbarui menjadi baseline awal untuk pengeditan berikutnya; jika simpan gagal, snapshot tetap dipertahankan.
            - Perpindahan tab `Pratinjau`/`Desain Kartu`, tutup/buka drawer, atau rerender formulir tidak menimpa snapshot awal.
        - **Penyempurnaan Penetrasi Warna Latar Preview Step 1 (`SC-ADMIN-PREVIEW-BACKGROUND-04-R1`)**:
          - **Penerapan Luas ke Seluruh Area Konten Preview**: Warna Body tema toko aktif (`getThemeBodyColor()`) diterapkan langsung pada elemen kontainer scrollable body (`#desktop-preview-body` pada desktop dan `#mobile-preview-body` pada mobile bottom sheet) serta kontainer luar sidebar/drawer (`#desktop-preview-sidebar` dan `#mobile-preview-sheet`), mengatasi masalah implementasi sebelumnya di mana pewarnaan hanya terbatas pada wrapper selebar kartu (`max-w-[260px]`) sehingga terhalang/tertutup seluruhnya oleh kartu produk.
          - **Transparansi Wrapper Selebar Kartu**: Latar belakang inline pada `#preview-card-outer-wrapper` dan `#preview-card-outer-wrapper-mob` dikosongkan/ditransparansikan sehingga mewarisi langsung warna latar kanvas body tanpa menimbulkan kotak/border ganda.
          - **Pertahankan Latar Internal Kartu**: Desain internal kartu produk (`cfg.bg_color`) tetap putih murni (`#ffffff`) sesuai konfigurasi seller, berkontras jelas terhadap latar kanvas toko yang dinamis.
          - **Isolasi Penuh Step 2**: Saat berpindah ke Step 2 (Mini PDP), seluruh penimpaan warna latar inline (`style.backgroundColor = ''`) dibersihkan kembali ke nilai default stylesheet (`bg-white`), mempertahankan area mockup detail produk tetap putih bersih tanpa modifikasi.
          - **Preservasi Fungsionalitas Penuh**: Tab Pratinjau/Desain Kartu, tombol Batal/Simpan, rollback snapshot, validasi, dan sinkronisasi realtime preview kartu berfungsi normal 100%.
        - **Pembersihan Layout & Penyelarasan Garis Pemisah Form–Preview (`SC-ADMIN-LAYOUT-CLEANUP-05`)**:
          - **Pembersihan Breadcrumb**: Menghapus seluruh baris breadcrumb `#product-form-top-bar` ("Daftar Produk / Tambah Produk Baru" beserta ikon panah kembali), padding, margin berlebih, dan garis divider `border-b` yang sebelumnya memotong/menabrak kanvas layout.
          - **Penyelarasan Garis Vertikal Form–Preview Desktop**: Garis pemisah vertikal form–preview desktop (`border-l border-slate-200` pada `#desktop-preview-sidebar`) kini kontinu dan menyatu utuh dari batas atas area kerja (`top: 4rem`, persis di bawah navbar admin) hingga batas bawah layar tanpa celah atau garis ganda.
          - **Header Preview & Divider Horizontal**: Header preview berada persis di atas body preview dengan satu divider horizontal tipis (`border-b border-slate-200`) yang seragam baik pada sidebar desktop maupun drawer mobile, tanpa memaksakan garis melintasi form.
          - **Kompensasi Padding Responsif**: Menyesuaikan padding atas `#step-pane-1` secara bersih (`1.25rem` pada desktop/tablet dan `0.75rem` pada mobile) sehingga kartu pertama form memiliki jarak yang seimbang dari batas atas workspace tanpa ruang kosong sisa breadcrumb.
          - **Preservasi Fungsionalitas Navigasi**: Tombol Batal pada form (`#btn-step-1-cancel`) tetap terhubung normal ke handler navigasi `handleFormCancel()`. Seluruh fitur preview (Body color tema, Step 2 isolation, Desain Kartu CTA) dipertahankan 100%.
        - *Status Verifikasi*: Pengujian sintaks dan logika event/render lulus pengujian Node.js terarah (100% PASS). Verifikasi visual rendering/scrolling langsung di perangkat/browser dicatat sebagai status tertunda menunggu tinjauan visual pemilik (*pending owner visual inspection*).
        - **Penyempurnaan Pratinjau Mobile & Overlay Drawer (`SC-ADMIN-MOBILE-PREVIEW-06`)**:
          - **Latar Preview Mobile Mengikuti Tema Toko**: Area latar di belakang kartu pada drawer mobile (`#mobile-preview-sheet` dan `#mobile-preview-body`) di Step 1 secara konsisten mengadopsi warna Body dari tema aktif toko (`getThemeBodyColor()`), menghapus kelas penghalang `bg-white` pada wrapper drawer saat Step 1. Warna latar ini aktif seragam baik pada tab *Pratinjau* maupun tab *Desain Kartu*. Step 2 tetap terisolasi penuh dan kembali menggunakan latar putih bersih (`bg-white`).
          - **Pembersihan Tuntas Breadcrumb Mobile**: Menghapus sisa markup elemen `#product-form-top-bar` ("← Daftar Produk / Tambah Produk Baru") beserta garis pembatasnya pada form Tambah/Edit Produk. Menghapus margin/spacing berlebih sehingga layout form langsung menempel rapi. Tombol *Batal* bawah (`#btn-step-1-cancel`) beserta handler navigasinya (`handleFormCancel()`) dipertahankan sepenuhnya.
          - **Overlay Backdrop & Drawer Panel Edge-to-Edge**: Memperbaiki stacking context dan containing block antara backdrop overlay (`#mobile-preview-backdrop`, z-index 90) dan panel drawer (`#mobile-preview-sheet`, z-index 95). Saat drawer mobile aktif, stacking context viewport `#admin-main-viewport.mobile-preview-active` dinaikkan ke z-index 90 sehingga backdrop menutupi seluruh layar secara penuh dari ujung atas (menutupi header navbar z-40) hingga ujung bawah layar tanpa celah atas maupun celah bawah (*zero insets gap*).
          - **Responsivitas Viewport & Safe-Area Perangkat**: Menggunakan ketinggian dinamis `88dvh` (`max-h-[88dvh]`) pada drawer panel agar proporsional terhadap address bar dinamis browser mobile. Menambahkan padding bawah aman `padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px))` serta momentum scrolling iOS (`-webkit-overflow-scrolling: touch`) pada `#mobile-preview-body` agar seluruh kontrol (termasuk tombol Simpan dan Batal pada tab Desain Kartu) dapat di-scroll dan dijangkau dengan nyaman tanpa terhalang home bar / gesture bar perangkat.
          - **Preservasi Perilaku Interaktif**: Perilaku penutupan via klik backdrop overlay, tombol close (X), serta interaksi hamburger sidebar dan pemulihan scroll body/viewport dipertahankan 100%. Tampilan desktop dan Step 2 tidak mengalami perubahan.
          - **Perapian Satu Permukaan & Sudut Atas Drawer (`SC-ADMIN-MOBILE-PREVIEW-DRAWER-13A`)**:
            - Menjadikan `#mobile-preview-sheet` sebagai pemilik tunggal lengkungan atas (`rounded-t-2xl rounded-b-none`, `border-radius: 1rem 1rem 0 0 !important;`) beserta clipping panel (`overflow-hidden` / `overflow: hidden !important;`) dan `border-0` (menghapus `border-t border-slate-200` pada panel terluar yang membentuk garis lengkung terpisah di sudut atas).
            - Mengidentifikasi header internal dengan `#mobile-preview-header` berlatar solid `bg-slate-50` (menggantikan `bg-slate-50/95` semi-transparan agar warna body/border di belakang tidak membayang), tanpa radius, shadow, maupun border atas/samping tambahan, dan tetap menjaga satu garis pemisah header–konten (`border-b border-slate-200`), kontrol tab, tombol tutup (`#btn-close-mobile-preview`), serta area scroll `#mobile-preview-body`.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check js/product-form.js`), `git diff --check`, serta asersi struktur markup/CSS drawer mobile lulus 100% PASS (`verify_mobile_drawer_13a.js`). Verifikasi visual rendering/touch gesture aktual di browser/perangkat mobile dicatat sebagai status tertunda (*pending owner visual inspection*).
      - **Penyempurnaan Layout & Keterbacaan Tabel Panduan Ukuran (`SC-ADMIN-SIZE-GUIDE-LAYOUT-R1`)**:
        - **Cakupan & Fokus**: Admin → Tambah Produk → Step 2 → Tabel Panduan Ukuran (`#size-guide-matrix-table`). Mengutamakan kenyamanan layar mobile, disusul tablet dan desktop tanpa kebocoran style ke elemen lain.
        - **Lebar Kolom Dinamis & Keterbacaan Judul Penuh**:
          - Menerapkan fungsi helper `getSizeGuideColWidthClass(colName, colIdx)` yang memberikan batas lebar minimum (`min-width`) proporsional pada sel header (`<th>`) dan sel isi (`<td>`):
            - Kolom pertama ringkas ("Ukuran", <= 6 karakter): `min-w-[130px] sm:min-w-[140px]`.
            - Kolom standar ("Panjang", "Lebar Dada", "Bahu", "Ukuran EU/US/UK", dsb.): `min-w-[160px] sm:min-w-[175px]`.
            - Kolom judul panjang & rekomendasi ("Rekomendasi Berat", "Rekomendasi Tinggi", "Panjang Celana", "Lingkar Pinggang", dsb., atau >= 12 karakter): `min-w-[220px] sm:min-w-[240px]`.
          - Menghilangkan pemotongan/elipsis ("Rekome...") sehingga kedua kolom rekomendasi ("Rekomendasi Berat" dan "Rekomendasi Tinggi") tampak utuh, jelas, dan mudah dibedakan oleh pengguna.
          - Mempertahankan ukuran font standar (`text-xs` / `0.75rem`, `line-height: 1.25rem`) tanpa mengecilkan teks secara paksa di mobile (menghapus override `font-size: 11px`).
        - **Pemisahan Ruang & Tata Letak Kontrol Header**:
          - Memisahkan input judul kolom (`.size-col-header-input`), ikon silang pengosong input (`.btn-clear-datalist`), dan tombol hapus kolom (`.btn-del-size-col`).
          - Input judul dibungkus dalam `.clean-datalist-wrapper` dan `.clean-datalist-input-box` dengan padding kanan aman (`padding-right: 2rem !important;`), memastikan teks judul tidak pernah menabrak ikon `×` atau panah `▼` (`right: 0.35rem !important; width: 1.125rem !important; height: 1.125rem !important;`).
          - Tombol hapus kolom (`.btn-del-size-col`) ditempatkan sebagai saudara sejajar (*flex sibling*) di luar wrapper input dengan jarak pemisah `gap-1.5`, memiliki target sentuh nyaman `w-7 h-7 sm:w-8 sm:h-8`, sudut membulat `rounded-md`, efek hover lembut (`hover:bg-red-50 hover:text-red-600`), dan `touch-action: manipulation`.
          - Fungsi klik `×` pengosong input (`e.stopPropagation()`) tetap murni mengosongkan nilai input dan membuka dropdown saran datalist (`datalist-size-col-titles`) tanpa memicu penghapusan kolom. Penghapusan kolom murni dikendalikan oleh tombol `.btn-del-size-col` (dengan syarat minimal 2 kolom dipertahankan).
        - **Keselarasan Vertikal Header & Baris Data**:
          - Sel header `<th>` dan sel baris data `<td>` pada indeks kolom yang sama selalu menggunakan kelas lebar kolom yang identik (`getSizeGuideColWidthClass`), menjamin keselarasan vertikal sempurna (*strict vertical alignment*).
          - Kolom aksi baris (tombol hapus baris `.btn-del-size-row` dan tombol tambah kolom `.btn-add-size-col`) selaras dengan dimensi `w-10 sm:w-11 min-w-[40px] sm:min-w-[44px]` dan ukuran tombol `w-7 h-7 sm:w-8 sm:h-8 rounded-md`.
          - Sinkronisasi dinamis via `updateSizeGuideColWidthClasses()` pada event `thead.onchange` memperbarui lebar kolom secara instan saat pengguna mengubah judul kolom atau memilih dari saran datalist.
        - **Isolasi Scroll Horizontal Tabel**:
          - Mengatur `#size-guide-matrix-table` dengan `width: max-content; min-width: 100%; table-layout: auto;`.
          - Scroll horizontal terisolasi secara ketat hanya pada wrapper kontainer tabel (`overflow-x-auto rounded-lg border border-slate-300 scrollbar-thin`), sehingga seluruh halaman form utama tidak meluap atau mengalami pergeseran layout horizontal.
        - **Preservasi Fungsionalitas Penuh**:
          - Seluruh nilai data sel, template bawaan (*Pakaian, Celana, Sepatu*), penambahan baris/kolom, batasan minimum kolom (minimal 2), konfirmasi penggantian template jika sel terisi data pengguna, validasi prasyarat harga jual produk tunggal, serta persistensi penyimpanan draf/state tetap berfungsi normal 100%. Komponen accordion dan ikon mata/mata-coret tidak disentuh sama sekali.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengujian CSS, dan simulasi penataan kolom/keselarasan template (`scratch/test_size_guide_layout_r1.js`) serta suite regresi lulus 100% PASS.
      - **Pemadatan & Penyesuaian Font Tabel Panduan Ukuran Mobile (`SC-ADMIN-SIZE-GUIDE-MOBILE-R2`)**:
        - **Cakupan & Batasan**: Khusus tata letak tabel Panduan Ukuran (`#size-guide-matrix-table`) pada layar mobile (<640px). Data tabel, template, batasan jumlah, validasi, event handling, penyimpanan draf, Saran Ukuran Cepat, serta editor/preview kartu produk tidak diubah.
        - **Tipografi Mobile Terpadat (11px)**:
          - Pada layar `<640px`, judul header (`.size-col-header-input`) dan isi sel data (`.size-cell-input`) menggunakan font `11px` (`text-[11px]`, `line-height: 1.125rem !important;`).
          - Pada layar tablet/desktop ($\ge 640\text{px}$), ukuran font tetap dipertahankan pada `0.75rem` (`12px` / `sm:text-xs`, `line-height: 1.25rem !important;`).
        - **Pengurangan Lebar Minimum Kolom Mobile Secara Proporsional**:
          - Kolom pertama ringkas ("Ukuran", $\le 6$ karakter): disesuaikan menjadi `min-w-[120px] sm:min-w-[140px]`.
          - Kolom standar ("Panjang", "Lebar Dada", "Bahu", "Ukuran EU/US/UK", dsb.): disesuaikan menjadi `min-w-[144px] sm:min-w-[175px]`.
          - Kolom judul panjang & rekomendasi ("Rekomendasi Berat", "Rekomendasi Tinggi", "Panjang Celana", "Lingkar Pinggang", dsb., atau $\ge 12$ karakter): disesuaikan menjadi `min-w-[192px] sm:min-w-[240px]`.
          - Kolom tombol aksi baris: disesuaikan menjadi `w-9 sm:w-11 min-w-[36px] sm:min-w-[44px]`.
          - Tampilan tablet dan desktop tetap dipertahankan persis seperti implementasi sebelumnya (`sm:min-w-[140px]`, `sm:min-w-[175px]`, `sm:min-w-[240px]`, `sm:min-w-[44px]`).
        - **Keterbacaan Penuh & Pemisahan Kontrol Tetap Terjamin**:
          - Seluruh judul bawaan, khususnya kedua kolom rekomendasi ("Rekomendasi Berat" dan "Rekomendasi Tinggi"), tetap terbaca utuh tanpa elipsis/singkatan dengan margin positif terhadap pembatas input.
          - Teks tidak menumpuk dengan ikon silang pengosong input (`.btn-clear-datalist` di `right: 0.35rem`, lebar `1.125rem` di dalam area padding kanan aman `pr-7` / `28px`).
          - Tombol hapus kolom (`.btn-del-size-col`) tetap mempertahankan slot mandiri di luar pembungkus input dengan area sentuh nyaman (`w-7 h-7 sm:w-8 sm:h-8`).
          - Keselarasan vertikal antara header `<th>` dan sel baris data `<td>` tetap terjaga 100% pada seluruh indeks kolom.
          - Scroll horizontal tetap terisolasi di dalam wrapper tabel (`.overflow-x-auto`).
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), aturan CSS, dan simulasi penataan kolom/keselarasan template (`scratch/test_size_guide_mobile_r2.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Penyempurnaan Modal Peringatan Antarkonteks & Konfirmasi Simulasi Pembelian Preview (`SC-ADMIN-PREVIEW-CONFIRMATION-07`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Pratinjau (Step 1 dan Step 2 Uji Coba) pada mobile drawer, tablet, dan desktop sidebar.
        - **Pembersihan Peringatan Antarkonteks (Context Cleanup)**:
          - Memastikan peringatan validasi input Uji Coba (`#preview-scoped-modal-root`, `#preview-scoped-modal-root-mob`, `#preview-test-mode-alert`, `#preview-test-mode-alert-mob`) dibersihkan secara otomatis (`hidePreviewTestModeAlert()`) saat pengguna meninggalkan konteks Uji Coba:
            - Berpindah langkah (Step 1 $\leftrightarrow$ Step 2 via `goToStep(step)`).
            - Kembali ke tab pasif *[Pratinjau]* (`#btn-preview-mode-passive` / `#btn-preview-mode-passive-mob`).
            - Menutup panel pratinjau (menutup bottom sheet mobile via `closeMobilePreview()` atau menciutkan sidebar desktop via `setSidebarState(false)`).
          - Pratinjau Step 1 yang pasif tidak lagi menampilkan dialog peringatan sisa Uji Coba sehingga pengguna tidak perlu menekan tombol "OK / Mengerti" terlebih dahulu saat kembali ke Step 1.
          - Isolasi pembersihan scoped murni pada kontainer pratinjau tanpa merusak modal global atau komponen aplikasi lainnya.
        - **Konfirmasi Simulasi Sederhana (Beli Sekarang & Masukkan Keranjang)**:
          - Menghapus ketergantungan form checkout kompleks (kalkulasi PxL, rincian biaya, alamat, kurir, form pembayaran, dan dummy order creation) pada preview.
          - Menerapkan popup konfirmasi simulasi sederhana yang bersih dan profesional:
            - **Beli Sekarang**:
              - Judul: *"Simulasi Pembelian"*
              - Pesan: *"Contoh aksi Beli Sekarang berhasil. Tidak ada pesanan yang dibuat."*
              - Tombol: *"Tutup"*
            - **Masukkan Keranjang**:
              - Judul: *"Simulasi Keranjang"*
              - Pesan: *"Contoh aksi Masukkan Keranjang berhasil. Keranjang pembeli tidak berubah."*
              - Tombol: *"Tutup"*
          - Menghilangkan pemanggilan `closeShopeeCheckoutDrawer()` sebelum modal konfirmasi muncul, sehingga modal simulasi tampil tepat di atas drawer yang sedang aktif (`z-50` desktop / `z-[100]` mobile terhadap drawer `z-30`).
          - Saat tombol *"Tutup"* atau backdrop modal diklik, modal tertutup tanpa menutup form drawer ataupun mereset pilihan variasi, kuantitas, atau input ukuran seller.
          - Menghubungkan tombol `Beli Sekarang` (`.btn-preview-buy-now`) dan `Masukkan Keranjang` (`.btn-preview-add-cart`) pada bottom bar Mini PDP agar langsung memunculkan konfirmasi simulasi jika data sudah valid atau membuka drawer jika memerlukan pemilihan variasi/ukuran.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), assert rule unit test (`scratch/test_preview_confirmation_07.js`), dan dynamic DOM mock validation (`scratch/test_runtime_preview_07.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Penataan Accordion Editor Desain Kartu & Peningkatan Kontrol Eye/Eye-Slash (`SC-ADMIN-CARD-EDITOR-ACCORDION-08`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Tab Desain Kartu pada sidebar desktop, tablet, dan drawer mobile.
        - **Tab Desain Kartu Langsung Membuka Tools**:
          - Tab *Pratinjau* menampilkan kartu produk besar dan kontrol Simulasi Diskon.
          - Tab *Desain Kartu* langsung menampilkan antarmuka editor kartu produk dalam bentuk accordion, tanpa menampilkan tab sekunder tambahan `[Default]` / `[Ubah Kartu]`.
          - Kartu produk besar (`#preview-card-outer-wrapper` / `-mob`) dan baris Simulasi Diskon disembunyikan pada tab Desain Kartu dengan kelas `hidden`, tanpa menghapus elemen DOM ataupun state memori kartu produk.
          - Perpindahan antartab murni mengubah visibilitas tampilan tanpa mereset konfigurasi desain, tanpa autosave, dan tanpa otomatis mengubah status desain menjadi kustom.
          - Setiap perubahan pada editor tetap memperbarui render pratinjau kartu di memori/DOM secara seketika.
        - **Pengelompokan Kontrol Editor dalam 4 Grup Accordion Multi-Expandable**:
          - **Kelompok 1 (Warna & Bentuk)**: Pengaturan token warna latar belakang, border, judul, harga, tombol beli, serta pilihan radius sudut kartu. Terbuka secara default pada awal sesi (`colors: true`).
          - **Kelompok 2 (Elemen Kartu)**: Pengaturan visibilitas elemen Rating, Terjual, Harga Coret, Diskon Foto, Ikon Tiket, dan Label Khusus (Label Khusus otomatis tersembunyi khusus untuk Model B / Minimalis).
          - **Kelompok 3 (Footer Kartu)**: Pengaturan teks, warna latar, dan warna teks untuk Strip 1 (Atas) dan Strip 2 (Bawah). Grup accordion ini otomatis ditampilkan hanya jika Model C (Kartu Detail) dipilih, dan disembunyikan jika Model A atau Model B aktif.
          - **Kelompok 4 (Countdown)**: Pengaturan toggle Aktifkan Countdown, token warna latar, teks, ikon, border, serta radius sudut countdown.
          - Sifat accordion multi-expandable memungkinkan seller membuka beberapa kelompok sekaligus tanpa saling menutup; status buka/tutup dipertahankan selama sesi aktif (`cardAccordionState`) dan sepenuhnya aksesibel via keyboard (`aria-expanded`, `role="region"`, indikator chevron rotasi 180°).
        - **Transformasi Checkbox Elemen Kartu Menjadi Eye / Eye-Slash**:
          - Kontrol tampil/sembunyi elemen (Rating, Terjual, Harga Coret, Diskon Foto, Ikon Tiket, Label Khusus, dan Aktifkan Countdown) disajikan dalam bentuk ikon Mata (`bi-eye`) saat aktif/ditampilkan dan Mata Tercoret (`bi-eye-slash`) saat nonaktif/disembunyikan.
          - Checkbox semantik HTML (`<input type="checkbox">`) beserta ID asli (`cfg-show-rating`, dll.) dan penanganan event dipertahankan sepenuhnya demi kompatibilitas aksesibilitas dan alur kode.
          - Sinkronisasi ikon (`syncEyeToggleIcons()`) berjalan otomatis pada inisialisasi awal, saat diedit, saat Batal ditekan, dan saat menerapkan Desain Bawaan.
          - Checkbox *"Gunakan Tema Sebagai Default"* tetap dipertahankan sebagai checkbox standar.
        - **Tombol "Gunakan Desain Bawaan", Batal, dan Simpan Perubahan (Pinned Footer)**:
          - Menghadirkan tombol sekunder *"Gunakan Desain Bawaan"* (`#btn-apply-default-card-design` / `-mob`) yang memuat preset default model kartu aktif dari pengaturan tema dengan perlindungan snapshot baseline sesi yang dapat dibatalkan.
          - Mengelompokkan tombol *"Gunakan Desain Bawaan"*, checkbox *"Gunakan Tema Sebagai Default"*, tombol `[Batal]`, dan tombol `[Simpan Perubahan]` dalam area footer yang disematkan (*pinned footer section*) di bawah accordion agar selalu terlihat jelas dan mudah diakses.
          - Tombol `[Batal]` mengembalikan konfigurasi desain ke baseline sesi/simpan terakhir, memperbarui seluruh nilai input dan status ikon mata di DOM, serta mempertahankan seller tetap berada pada editor (`previewStep1Tab = 'design'`).
          - Tombol `[Simpan Perubahan]` memvalidasi dan menyimpan konfigurasi desain ke `primaryState.card_config` (serta ke pengaturan preset tema jika checkbox default dicentang) dan memperbarui baseline snapshot sesi.
          - Saat seller mengubah nilai apa pun pada editor, status desain secara otomatis ditandai sebagai kustom (`primaryState.use_default_card_design = false`) agar tersimpan secara presisi.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), assert rule unit test (`scratch/test_card_editor_accordion_08.js`), dan runtime integration test (`scratch/test_runtime_accordion_08.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Penyempurnaan Live Preview Tab Desain Kartu & Pembersihan Tanda Kurung Siku (`SC-ADMIN-CARD-EDITOR-08-R1`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Pratinjau dan Desain Kartu pada sidebar desktop, tablet, dan drawer mobile.
        - **Pembersihan Karakter ">" Liar (Stray Character Cleanup)**:
          - Menghapus karakter sisa `>` pada tag penutup template desktop dan mobile di `js/product-form.js` (`</div>>` $\rightarrow$ `</div>`).
          - Memastikan tombol navigasi penutup sidebar ("»" / `chevrons-right`) dan ikon dropdown chevron accordion (`bi-chevron-down`) tetap utuh tanpa menyembunyikan elemen menggunakan CSS hack atau melakukan penggantian string global.
        - **Pemulihan Live Preview pada Tab Desain Kartu**:
          - Mengembalikan tampilan kartu produk aktif dan kontrol Simulasi Diskon di atas panel accordion editor pada tab *Desain Kartu*.
          - Memastikan urutan layout yang harmonis dan konsisten pada desktop maupun mobile:
            * Tab *Pratinjau*: Simulasi Diskon $\rightarrow$ Kartu Produk.
            * Tab *Desain Kartu*: Simulasi Diskon $\rightarrow$ Kartu Produk $\rightarrow$ Accordion Editor (Warna & Bentuk, Elemen Kartu, Footer Model C, Countdown) $\rightarrow$ Pinned Footer Action (Gunakan Desain Bawaan, Default Checkbox, Batal, Simpan).
          - Menggunakan elemen kartu produk dan kontrol Simulasi Diskon yang sama (`#preview-card-outer-wrapper` dan `#preview-card-outer-wrapper-mob`) tanpa duplikasi HTML atau handler ID baru.
          - Perubahan nilai token atau toggle apa pun pada accordion tools langsung merender kartu secara seketika (*live reactive preview*) di atasnya tanpa perlu berpindah tab.
          - Mengalir secara alami dalam satu kontainer scroll sidebar/drawer utama (`overflow-y-auto`) tanpa nesting scrollbar ataupun manipulasi sticky positioning.
          - Menyelaraskan lebar kartu, Simulasi Diskon, dan accordion section pada `max-w-[260px] mx-auto` dengan warna latar Body tema aktif.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), zero stray character assert, sequential layout verification, dan simulated tab visibility test (`scratch/test_card_editor_08_r1.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Pengelompokan Tools Desain Kartu Berdasarkan Objek & Penyesuaian Tipografi (`SC-ADMIN-CARD-EDITOR-GROUPING-09A`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Tab Desain Kartu pada sidebar desktop, tablet, dan drawer mobile.
        - **Teks Penyimpanan Preset**:
          - Memperbarui teks checkbox penyimpanan preset dari *"Gunakan Tema Sebagai Default [Nama Kartu]"* menjadi *"Gunakan Sebagai Default ([Nama Kartu])"*, contoh: `Gunakan Sebagai Default (Kartu Klasik)`, `Gunakan Sebagai Default (Kartu Minimalis)`, dan `Gunakan Sebagai Default (Kartu Detail)`.
          - Label dinamis tersinkronisasi otomatis saat model kartu diubah pada formulir utama, saat inisialisasi, dan saat beralih tab.
        - **Standardisasi Tipografi (Font-Weight Normal)**:
          - Menerapkan aturan CSS khusus editor (`css/admin.css`) dengan selector terisolasi (`#card-customization-section` & `#card-customization-section-mob`) untuk menegakkan `font-weight: 400 !important;` pada seluruh judul accordion, label, nilai token, teks bantuan, input, dan tombol panel tools editor.
          - Mengganti utility class tebal (`font-bold`, `font-semibold`, `font-medium`) menjadi `font-normal` pada seluruh template panel editor tanpa mempengaruhi tipografi kartu preview maupun bagian formulir lainnya.
        - **Restrukturisasi Susunan Accordion Berdasarkan 5 Objek**:
          - **1. Bingkai Kartu (`frame`)**: Warna latar belakang (`cfg-bg-color`), warna border (`cfg-border-color`), dan radius sudut kartu (`cfg-border-radius`). Terbuka secara default pada awal sesi (`frame: true`).
          - **2. Teks & Informasi (`text-info`)**: Warna judul (`cfg-title-color`), warna harga (`cfg-price-color`), warna tombol beli (`cfg-btn-color`), serta kontrol visibilitas Rating (`cfg-show-rating`) dan Terjual (`cfg-show-sales`).
          - **3. Label Khusus (`badge`)**: Kontrol visibilitas Label Khusus (`cfg-show-badge`). Otomatis disembunyikan sepenuhnya jika Model B (Minimalis) aktif.
          - **4. Promo & Diskon (`promo`)**: Kontrol visibilitas Harga Coret (`cfg-show-strike`), Diskon Foto (`cfg-show-discount-badge`), Ikon Tiket (`cfg-show-ticket-icon`), serta seluruh kontrol Countdown (toggle Aktifkan Countdown, warna latar, warna teks, warna ikon, warna border, dan radius countdown).
          - **5. Footer Kartu (`footer`)**: Pengaturan teks, warna latar, dan warna teks untuk Strip 1 dan Strip 2. Otomatis ditampilkan hanya jika Model C (Detail) aktif, dan disembunyikan untuk Model A & B.
          - Mempertahankan multi-expandable state antar-rerender sesi, memindahkan kontrol yang sudah ada tanpa menduplikasi ID/event listener, dan mempertahankan kontrol toggle eye/eye-slash.
        - **Alur & Tata Letak Panel**:
          - Urutan tampilan tetap terjaga: Simulasi Diskon $\rightarrow$ Live Preview Kartu $\rightarrow$ Accordion Tools $\rightarrow$ Pinned Actions Footer (Gunakan Desain Bawaan, Checkbox Default, Batal, Simpan).
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), assert structural unit test (`scratch/test_card_editor_grouping_09a.js`), dan runtime dynamic DOM mock (`scratch/test_runtime_grouping_09a.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Perbaikan Visibilitas & Nilai Sah Informasi Terjual pada Pratinjau Kartu Produk (`SC-ADMIN-CARD-EDITOR-09A-R1`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Pratinjau dan Desain Kartu pada desktop, tablet, dan drawer mobile.
        - **Penyelarasan Alur Kontrol Terjual (Pipeline & Normalisasi State)**:
          - Menambahkan pelacakan `sales_count` yang sah pada `primaryState` saat inisialisasi awal formulir (`sales_count: 0`), saat reset draf (`resetFormState`), dan saat memuat produk yang diedit (`editProduct` membaca nilai aktual `prod.sales_count`).
          - Menghapus penggunaan string tiruan (*dummy hardcoded*) seperti `"1RB+ terjual"` / `"1RB+ ter"` pada seluruh renderer pratinjau kartu live (`updateProductCardLivePreview`) dan Mini PDP Step 2.
          - Mengimplementasikan helper formater `formatSalesCount(count, compact)` yang konsisten dengan etalase pembeli (`buyer-store.js`).
          - Menjamin bahwa saat kontrol Terjual aktif dan jumlah penjualan produk bernilai 0, sistem menampilkan `"0 terjual"` secara jelas tanpa tersembunyi oleh evaluasi *truthy/falsy* (`if (salesCount)`).
          - Jika kontrol Terjual dinonaktifkan, informasi penjualan disembunyikan sepenuhnya dari kartu.
        - **Harmonisasi Pembacaan Input & Sinkronisasi Properti**:
          - Menyelaraskan pembacaan state kartu di `getCardConfigFromDOM` untuk menyimpan properti `show_sales` dan `show_sales_count` secara bersamaan guna menjamin kompatibilitas backward dan integrasi basis data.
          - Menyatukan pembacaan status checkbox kontrol visibilitas di `updateProductCardLivePreview` agar memeriksa kedua varian elemen (desktop `#cfg-show-sales` dan mobile `#cfg-show-sales-mob`) serta fallback ke `primaryState.card_config`.
          - Memastikan penegakan status ikon mata (`bi-eye` hijau) saat aktif dan mata tercoret (`bi-eye-slash` abu-abu) saat nonaktif melalui `syncEyeToggleIcons` di setiap pemuatan konfigurasi (`loadCardConfigInputs`), perubahan model kartu, dan eksekusi Batal/Simpan.
        - **Penegakan Aturan Model Kartu & Transparansi Wireframe**:
          - **Model A (Kartu Klasik) & Model C (Kartu Detail)**: Mendukung penampilan Rating dan Terjual secara mandiri maupun bersamaan di baris masing-masing.
          - **Model B (Kartu Minimalis)**: Mempertahankan batas wireframe layout 1 slot metrik di samping harga; menegakkan mekanisme *mutual exclusivity* (memilih salah satu antara Rating atau Terjual) secara reaktif pada desktop dan mobile, serta menambahkan teks panduan transparan di panel editor: *"Khusus Kartu Minimalis: pilih salah satu antara Rating atau Terjual."*.
        - **Reaktivitas Antar-Tab & Tindakan Batal / Simpan**:
          - Perubahan kontrol Terjual langsung tampak seketika pada kartu pratinjau baik di tab *Pratinjau* maupun tab *Desain Kartu*.
          - Tombol **Batal** memulihkan snapshot konfigurasi awal dengan benar (termasuk status Terjual dan ikonnya), sedangkan tombol **Simpan** mempertahankan pilihan konfigurasi dan menyimpannya sebagai preset default bila dipilih.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), unit test logic (`scratch/test_card_editor_09a_r1.js`), dan runtime simulation mock (`scratch/test_runtime_09a_r1.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Pengaturan Bingkai Kartu Produk (Ketebalan Garis Tepi & Radius Sudut) (`SC-ADMIN-CARD-FRAME-09B`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Tab Desain Kartu → Kelompok Bingkai Kartu pada desktop, tablet, dan drawer mobile, serta sinkronisasi renderer kartu etalase pembeli (`js/buyer-store.js`).
        - **Ketebalan Garis Tepi (Border Width)**:
          - Menambahkan slider rentang 0–3 px (step 1) dengan label nilai aktif dinamis (`${val} px`) dan tombol pilihan cepat (*quick preset buttons*) 0 px, 1 px, 2 px, dan 3 px pada desktop dan mobile.
          - Penanganan nilai 0: Benar-benar menghilangkan border melalui `border: none; border-width: 0px;` secara presisi tanpa tertimpa fallback CSS atau class bawaan.
          - Menegakkan `box-sizing: border-box;` pada kontainer kartu produk sehingga perubahan ketebalan border tidak menambah dimensi luar kartu ataupun menyebabkan overflow layout.
        - **Radius Sudut Kartu (Border Radius)**:
          - Mengganti dropdown lama menjadi slider rentang 0–24 px (step 1) dengan label nilai aktif (`${val} px`) dan pilihan cepat 0 px (Kotak), 8 px (Kecil), 16 px (Sedang), dan 24 px (Besar).
          - Sinkronisasi penuh dua arah antara slider, tombol pilihan cepat, label nilai, dan live reactive preview kartu produk.
          - Penyelarasan sudut atas foto produk: Menggunakan `border-top-left-radius: inherit; border-top-right-radius: inherit;` pada kontainer foto produk dan elemen `<img>`, serta menghapus utility class radius kaku (`rounded-2xl`, `rounded-t-lg`, `rounded-t-2xl`) agar foto terpotong rapi mengikuti radius kartu tanpa celah atau benturan. Sudut countdown dan elemen lainnya tetap terjaga tanpa modifikasi.
        - **Default Tema, Model Aktif & Kompatibilitas Data**:
          - Sumber nilai default kartu aktif mengikuti model terpilih: Model A (`#e2e8f0`), Model B (`#e9d5ff`), Model C (`#fed7aa`), warna latar `#ffffff`, ketebalan border 1px, dan radius 16px.
          - Kartu yang belum dikustomisasi (`use_default_card_design: true`) secara otomatis mengikuti default model/tema aktif.
          - Membuka editor atau berpindah accordion tidak mengubah status kartu menjadi kustom. Mengubah radius atau ketebalan border mempertahankan warna yang sudah dipilih pengguna tanpa ter-reset ke default.
          - Kompatibilitas basis data: Konfigurasi lama tanpa atribut `border_width` tetap menampilkan border 1px. Validasi batas 0–3 px untuk border width dan 0–24 px untuk border radius diterapkan pada pembacaan, penyimpanan, dan rendering.
        - **Integrasi Etalase Pembeli (`js/buyer-store.js`)**:
          - Memperbarui renderer kartu `renderCardVariantA`, `renderCardVariantB`, dan `renderCardVariantC` agar mengonsumsi `border_width` dan `border_radius` secara identik dengan tampilan admin.
          - Menjamin tidak ada perubahan pada Mini PDP, kalkulasi harga, transaksi, stok, maupun alur checkout pembeli.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), assert rule unit test (`scratch/test_card_frame_09b.js`), dan runtime simulation test (`scratch/test_runtime_frame_09b.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Kustomisasi Label Khusus & Penyempurnaan Layout Panel Editor (`SC-ADMIN-CARD-LABEL-CUSTOMIZATION-09C`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Tab Desain Kartu → Kelompok 3 (Label Khusus) & Layout Panel Editor pada desktop, tablet, dan drawer mobile, serta sinkronisasi renderer etalase pembeli (`js/buyer-store.js`).
        - **Penyempurnaan Layout Panel Editor**:
          - Menghilangkan kontainer bertumpuk: Mengubah `#card-customization-section` dan `#card-customization-section-mob` menjadi transparan (`bg-transparent border-0 shadow-none p-0`) dan menghapus pembatasan `max-w-[260px]` agar panel mengisi 100% lebar drawer sidebar (`w-full`), lebih lebar daripada kartu preview.
          - Setiap kelompok accordion di dalam panel berdiri sebagai kartu mandiri (`rounded-lg bg-white border border-slate-200`).
          - Menyesuaikan lebar drawer sidebar preview desktop menjadi 320px pada breakpoint `lg` (`w-[320px]`) dan 340px pada breakpoint `xl` (`xl:w-[340px]`), selaras dengan padding kanan `wizard-form-col` (`lg:pr-[320px] xl:pr-[340px]`).
          - Kartu preview produk tetap terpusat di tengah dengan lebar terkontrol (`max-w-[260px] mx-auto`) tanpa terdistorsi atau melar.
          - Standarisasi radius: 8px (`rounded-lg`) untuk kelompok accordion dan 6px (`rounded-md`) untuk seluruh kontrol, input, tombol, dan segmented control pada panel tools.
        - **Pengaturan Label Khusus (Accordion Kelompok 3)**:
          - **Radius Sudut**: Slider rentang 0–12 px (step 1) dengan label nilai aktif (`${val} px`) dan tombol pilihan cepat 0 px, 4 px, 6 px (default awal), 8 px, dan 12 px. Sinkronisasi penuh dua arah desktop ↔ mobile.
          - **Pilihan Gaya Label (Segmented Control)**: Dua pilihan gaya: "Latar" (filled) vs "Garis Tepi" (outlined).
            * Mode Latar: `background-color: ${badgeBgColor}; color: ${badgeTextColor}; border: none; border-radius: ${badgeRadius};`
            * Mode Garis Tepi: `background-color: transparent; color: ${badgeTextColor}; border: 1px solid ${badgeBorderColor}; border-radius: ${badgeRadius};`
            * Kompatibilitas ke belakang: Konfigurasi lama tanpa atribut `badge_style` tetap mempertahankan kombinasi warna latar dan border 1px solid bawaan.
          - **Pengaturan Warna Fleksibel**:
            * Bidang Warna Teks, Warna Latar (ditampilkan saat mode Latar aktif), dan Warna Garis Tepi (ditampilkan saat mode Garis Tepi aktif).
            * Sinkronisasi dua arah antara color picker dan text input HEX, serta desktop ↔ mobile.
            * Perpindahan mode gaya tidak menghapus nilai warna pada mode lainnya.
          - **Default Tema Dinamis & Preservasi Kustom**:
            * Mengaitkan warna default label khusus dengan tema dan model aktif toko via `getPrimaryThemeColor()`, `hexToSubtleHex`, dan `hexToBorderHex`.
            * Model B: palet ungu (`#6b21a8` teks, `#faf5ff` latar, `#e9d5ff` border).
            * Model A & C: mengikuti tema toko aktif secara dinamis, menghilangkan default hijau statis universal jika tema toko berbeda.
            * Membuka tab Desain Kartu atau berpindah kelompok accordion tidak menandai kartu sebagai kustom. Warna pilihan pengguna yang sudah dikustomisasi tetap terjaga saat beralih mode.
        - **Integrasi Live Preview & Etalase Pembeli (`js/buyer-store.js`)**:
          - Live preview admin langsung merespons gaya label, radius, dan warna secara reaktif pada Model A dan C (Model B menyembunyikan/mengabaikan label khusus).
          - Renderer kartu etalase pembeli `renderCardVariantA` dan `renderCardVariantC` di `js/buyer-store.js` menerapkan logika gaya label (`badge_style`), radius sudut (`badge_radius` 0–12 px), dan warna yang identik secara visual.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), aturan statis (`scratch/test_card_label_09c.js`), dan runtime DOM simulation (`scratch/test_runtime_label_09c.js`) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Penyatuan Promo & Diskon, Reaktivitas Subpanel Custom, dan Perbaikan Live Preview (`SC-ADMIN-CARD-PROMO-CUSTOMIZATION-09C-R1`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Tab Desain Kartu → Penyatuan Accordion Label Khusus ke dalam Promo & Diskon (Kelompok 3), Reaktivitas Subpanel Kustom saat Toggle True/False, Pengaturan Label Diskon, Radius Slider Countdown, Perbaikan Live Preview Discrepancies, dan Sinkronisasi Etalase Pembeli (`js/buyer-store.js` & `js/db.js`).
        - **Penyatuan Accordion Promo & Diskon (5 Item Berurutan)**:
          - Menghapus accordion mandiri Label Khusus (`#accordion-group-badge` & `#accordion-group-badge-mob`) dan menyatukan seluruh fitur promo ke dalam Accordion Promo & Diskon (`#accordion-group-promo` & `#accordion-group-promo-mob`).
          - Struktur 5 item berurutan yang rapi:
            1. **Harga Coret**: Baris toggle mata (`#cfg-show-strike`), subpanel kustom warna harga coret (`#cfg-strike-color`, `#cfg-strike-hex`, default `#94a3b8`).
            2. **Label Diskon** (d/h Diskon Foto): Baris toggle mata (`#cfg-show-discount-badge`), subpanel kustom mencakup slider radius sudut 0–12 px (`#cfg-discount-badge-radius`, default 8 px) dengan pilihan cepat (0, 4, 6, 8, 12 px), pilihan 4 posisi sudut foto (Kiri Atas `top-left`, Kanan Atas `top-right`, Kiri Bawah `bottom-left`, Kanan Bawah `bottom-right`), serta pemilih warna teks dan warna latar.
            3. **Ikon Tiket**: Baris toggle mata (`#cfg-show-ticket-icon`) sederhana tanpa subpanel tambahan.
            4. **Countdown**: Baris toggle mata (`#cfg-enable-countdown`), subpanel kustom mencakup slider radius sudut 0–12 px (`#cfg-countdown-radius`, default 6 px) dengan pilihan cepat (0, 4, 6, 8, 12 px) menggantikan elemen select lama, serta pemilih warna token countdown (latar, teks, ikon, border).
            5. **Label Khusus**: Baris toggle mata (`#cfg-show-badge`), subpanel kustom gaya label (Latar vs Garis Tepi), slider radius 0–12 px, pilihan cepat (0, 4, 6, 8, 12 px), dan pemilih warna (teks, latar, border). Pada Model B (Kartu Minimalis), kontainer Label Khusus otomatis disembunyikan (`hidden`).
        - **Reaktivitas Subpanel Kustom & Baris Fitur**:
          - Helper reaktif `syncFeatureSubpanels()` memastikan ketika toggle fitur bernilai **TRUE**, subpanel pengaturan kustom langsung terbuka/tampil tepat di bawah baris fitur dan elemen tampil di preview.
          - Ketika toggle fitur bernilai **FALSE**, subpanel kustom disembunyikan (`hidden`), namun baris fitur beserta label dan tombol mata **TETAP terlihat** sehingga pengguna selalu dapat mengaktifkannya kembali dengan mudah.
        - **Perbaikan Discrepancies Live Preview Admin**:
          - *Harga Coret*: Tidak lagi terblokir oleh ketiadaan diskon tersimpan saat toggle aktif; menyediakan simulasi harga pembanding realistis pada preview sehingga garis coret dan warnanya terlihat nyata.
          - *Label Diskon*: Merender lencana persentase promo (`- % ${effDiscPercent}`) pada sudut foto yang dipilih dengan radius sudut yang diatur.
          - *Label Khusus*: Menyediakan fallback sampel badge `['Label Khusus']` di live preview ketika input label produk masih kosong, memungkinkan pengguna langsung mendesain dan melihat preview gaya, radius, dan warnanya.
        - **Sinkronisasi Etalase Pembeli & Database Defaults**:
          - `js/db.js`: Menambahkan `strike_price_color: '#94a3b8'`, `discount_badge_position: 'top-right'`, dan `badge_style: 'bg'` pada default `variant_a`, `variant_b`, dan `variant_c`.
          - `js/buyer-store.js`: Pembaruan `renderCardVariantA`, `renderCardVariantB`, dan `renderCardVariantC` untuk mengaplikasikan `strike_price_color`, posisi dinamis `discount_badge_position` (`top-2 left-2`, `top-2 right-2`, `bottom-2 left-2`, `bottom-2 right-2`), radius `discount_badge_radius`, dan `countdown_radius`.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), aturan statis (`scratch/test_card_promo_09c_r1.js`), dan runtime DOM simulation (`scratch/test_runtime_promo_09c_r1.js`) bersama seluruh suite regresi tugas sebelumnya lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Perbaikan Runtime ReferenceError dan Penyempurnaan Teks Editor Kartu (`SC-ADMIN-CARD-EDITOR-09C-R2`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Tab Desain Kartu (Penyelesaian akar masalah `Uncaught ReferenceError: Cannot access 'cfg' before initialization`, restrukturisasi urutan deklarasi/eksekusi konfigurasi, penyempurnaan terminologi kontrol editor pada desktop dan mobile, serta pemastian isolasi data contoh).
        - **Perbaikan Akar Masalah Runtime TDZ**:
          - Mengidentifikasi pemanggilan `cfg.show_strike` dan `renderCardPhoto` (yang mengakses `cfg.show_discount_badge`, `discBadgePosClass`, dan `discBadgeStyle`) yang sebelumnya dieksekusi secara sinkron sebelum blok `const cfg = { ... }` dideklarasikan pada fungsi `updateProductCardLivePreview()`.
          - Menata ulang urutan eksekusi: Seluruh resolusi konfigurasi desain kartu produk (`safeBg`, `safeBorder`, `borderWidthNum`, `borderRadiusNum`, `safeTitle`, `safePrice`, `safeBtn`, `showRatingChecked`, `showSalesChecked`, `showBadgeChecked`, objek `cfg`, `strikePriceColor`, `discBadge...`, `badgeStyle`, dan `countdownStyle`) dipindahkan ke posisi awal sebelum evaluasi harga coret simulasi (`else if (cfg.show_strike)`) dan sebelum definisi `renderCardPhoto`.
          - Memastikan tidak ada variabel yang diakses di dalam Temporal Dead Zone (TDZ), tanpa menggunakan workaround seperti `var` atau `try/catch`.
        - **Penyempurnaan Teks & Terminologi Editor**:
          - Label "Ketebalan Garis Tepi" diubah menjadi **"Garis Tepi"** pada desktop dan mobile.
          - Pilihan cepat border diubah dari satuan piksel ke istilah tingkat ketebalan:
            * `0 px` → **"Tanpa"** (`data-value="0"`, tooltip/aksesibilitas `title="Tanpa (0 px)" aria-label="Tanpa (0 px)"`)
            * `1 px` → **"Tipis"** (`data-value="1"`, tooltip/aksesibilitas `title="Tipis (1 px)" aria-label="Tipis (1 px)"`)
            * `2 px` → **"Sedang"** (`data-value="2"`, tooltip/aksesibilitas `title="Sedang (2 px)" aria-label="Sedang (2 px)"`)
            * `3 px` → **"Tebal"** (`data-value="3"`, tooltip/aksesibilitas `title="Tebal (3 px)" aria-label="Tebal (3 px)"`)
            * Nilai aktif pada label `#cfg-border-width-val` dan `#cfg-border-width-val-mob` menampilkan istilah aktif yang sama ("Tanpa", "Tipis", "Sedang", "Tebal") secara sinkron dua arah.
          - Nilai konfigurasi tetap angka 0–3 tanpa mengubah struktur atau tipe data persistensi.
          - "Warna Judul" diubah menjadi **"Judul Produk"**.
          - "Warna Harga" diubah menjadi **"Harga Utama"** (Warna Harga Coret tetap sesuai konteks).
          - Mode gaya Label Khusus: "Latar" diubah menjadi **"Solid"** dan "Garis Tepi" diubah menjadi **"Outline"** (`data-style="bg"` dan `data-style="border"` tetap dipertahankan).
          - Label kontekstual lainnya ("Warna Latar", "Warna Garis Tepi", "Bingkai Kartu") tetap dipertahankan secara utuh.
        - **Isolasi Penuh Data Contoh**:
          - Fallback sampel lencana `['Label Khusus']` dan harga pembanding simulasi hanya berlaku untuk visualisasi preview Admin saat input masih kosong dan fitur diaktifkan.
          - Terverifikasi tidak masuk ke dalam `primaryState.custom_labels`, payload simpan form, preset tema, maupun renderer etalase pembeli (`js/buyer-store.js`).
          - Kontrol Simulasi Diskon tetap berfungsi mengaktifkan simulasi diskon 50% dan countdown bar pada preview.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), tes reproduksi error sebelum/sesudah perbaikan, dan uji regresi lengkap (`scratch/test_card_editor_09c_r2.js` bersama seluruh suite regresi sebelumnya) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Pemulihan Pratinjau Step 2 dan Informasi Terjual (`SC-ADMIN-PREVIEW-RECOVERY-09C-R3`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 & Step 2 (Pemulihan visibilitas pratinjau Mini PDP Step 2 pada desktop & mobile, inisialisasi awal kontrol Terjual, sinkronisasi state/DOM desktop vs mobile, dan penegakan mutual exclusivity Model B).
        - **Akar Masalah Teridentifikasi**:
          - *Pratinjau Step 2 Hilang*: Pada `updateProductCardLivePreview()`, saat `currentStep !== 1` (Step 2), kode menyematkan `classList.add('hidden')` pada pembungkus `#preview-card-outer-wrapper` (desktop) dan `#preview-card-outer-wrapper-mob` (mobile). Karena kontainer Mini PDP `#card-live-preview-box` dan `#mobile-card-preview-container` berada di dalam pembungkus ini, seluruh markup Mini PDP yang disuntikkan ikut tersembunyi total dari DOM. Selain itu, pengecekan `if (!variant)` memblokir jalannya render pratinjau sebelum mencapai blok Step 2.
          - *Teks Terjual Tidak Tampil*: Markup HTML `#cfg-show-sales` dan `#cfg-show-sales-mob` di-render tanpa atribut `checked`, dan fungsi `loadCardConfigInputs()` tidak pernah dipanggil di dalam `renderForm()` maupun `loadProductForEdit()`. Saat live preview dievaluasi, kondisi `document.getElementById('cfg-show-sales') ? document.getElementById('cfg-show-sales').checked : ...` menemukan elemen checkbox tak terinisialisasi bernilai `false`, sehingga menimpa konfigurasi default (`show_sales_count: true`). Pada produk yang diedit, `card_config` dan `use_default_card_design` tidak disalin ke `primaryState`. Selain itu, pengecekan DOM selalu mengutamakan desktop checkbox yang tersembunyi di atas mobile drawer.
        - **Solusi & Implementasi**:
          - *Visibilitas Step 2*: Memastikan pembungkus terluar `#preview-card-outer-wrapper` dan `#preview-card-outer-wrapper-mob` tetap aktif (`classList.remove('hidden')`) saat `currentStep === 2`. Hanya menyembunyikan kontrol Step 1 (`simDiscountDesk`, `simDiscountMob`, `customSectionDesk`, `customSectionMob`). Kondisi varian kosong dibatasi hanya untuk Step 1 (`if (currentStep === 1 && !variant)`).
          - *Inisialisasi & Sinkronisasi Terjual*:
            * Memanggil `loadCardConfigInputs(primaryState.card_variant || 'A', isDef)` bersama `syncEyeToggleIcons()` dan `syncCardAccordionDOM()` di akhir `renderForm()` sehingga seluruh input terisi nilai sah sesuai tema/konfigurasi tersimpan.
            * Memastikan `loadProductForEdit()` mempertahankan `card_config` dan `use_default_card_design` dari data produk yang diedit.
            * Resolusi input di `updateProductCardLivePreview()` dan `getChk()` secara cerdas memprioritaskan kontrol mobile sheet saat drawer terbuka (`isMobilePreviewSheetOpen()`), atau desktop saat sidebar desktop aktif.
            * Menegakkan mutual exclusivity Model B: Jika Terjual diaktifkan, Rating otomatis dinonaktifkan (checkbox dan ikon mata) dan teks Terjual tampil di pratinjau. Jika Rating diaktifkan, Terjual dinonaktifkan.
            * Memastikan nilai `sales_count: 0` tetap menghasilkan teks `"0 terjual"` yang valid pada Model A, B, dan C.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`) dan suite pengujian komprehensif (`scratch/test_preview_recovery_09c_r3.js` bersama seluruh suite regresi 09A-R1, 09B, 09C-R1, 09C-R2) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Penyempurnaan Kontrol Kartu Outline, Radius, Terjual, dan Ikon Tiket (`SC-ADMIN-CARD-CONTROLS-09C-R4`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 & Step 2 (Penyempurnaan UI kontrol slider menjadi pilihan tombol outline dan input angka radius dengan satuan px, penyesuaian terminologi outline, pemulihan tampilan teks Terjual bebas konflik class, sinkronisasi dan petunjuk promo ikon tiket, serta perlindungan simulasi diskon Step 2).
        - **Penyempurnaan Outline & Warna**:
          - Terminologi diubah: "Garis Tepi" → **"Outline"**, "Warna Border" → **"Warna Outline"**, dan pilihan border 0 px "Tanpa" → **"None"**.
          - Slider ketebalan outline dihapus; digantikan oleh 4 tombol pilihan cepat bertingkat: **None** (0 px), **Tipis** (1 px), **Sedang** (2 px), dan **Tebal** (3 px) dengan pemetaan numerik 0–3 via input tersembunyi.
          - Saat ketebalan outline None (0): color picker dan input HEX Warna Outline otomatis disabled (`opacity-40 cursor-not-allowed bg-slate-100`) tanpa menghapus atau me-reset nilai HEX yang tersimpan. Saat ketebalan > 0, kontrol kembali enabled dengan nilai sebelumnya.
          - Sinkronisasi berlaku konsisten pada inisialisasi awal, klik pilihan cepat, tombol Batal, Gunakan Desain Bawaan, pergantian model kartu, dan saat membuka drawer mobile.
        - **Penggantian Slider Radius dengan Input Angka Ringkas & Satuan "px"**:
          - Slider pada 4 kontrol radius (Radius Kartu, Label Diskon, Countdown, dan Label Khusus) digantikan oleh input angka ringkas (`<input type="number">`) dengan satuan `px` di sebelah kanan dan tombol saran nilai yang ada.
          - Pengguna dapat mengetik angka berapa pun di antara nilai saran sesuai batas masing-masing (Kartu: 0–24 px, Label Diskon: 0–12 px, Countdown: 0–12 px, Label Khusus: 0–12 px).
          - Tombol saran hanya ditandai aktif jika nilai input cocok persis (`btnVal === num`).
          - Nilai kosong sementara saat pengguna sedang mengetik tidak dipaksa menjadi 0, sehingga tidak mengganggu proses pengetikan. Validasi dan fallback nilai default (atau clamping) dilakukan saat blur/change dan sebelum simpan.
          - Seluruh properti konfigurasi (`border_radius`, `discount_badge_radius`, `countdown_radius`, `badge_radius`) dan format nilai tersimpan dipertahankan utuh.
        - **Label Khusus**:
          - Label "Warna Garis Tepi" diubah menjadi **"Warna Garis"** pada desktop dan mobile.
        - **Pemulihan Teks Terjual**:
          - Menghapus duplikasi class yang saling meniadakan (`hidden sm:inline` dan `inline sm:hidden`) pada Model A dan Model C yang sebelumnya terblokir oleh aturan `.hidden { display: none !important; }` di `admin.css`.
          - Menggunakan elemen span tunggal (`text-[10px] sm:text-[11px] text-slate-500 font-medium whitespace-nowrap`) sehingga teks terjual tampil stabil di semua breakpoint viewport.
          - Penyelarasan dua arah antara properti `show_sales` dan `show_sales_count` di DOM, parser, dan live preview.
          - Penanganan jumlah penjualan 0 tetap menampilkan `"0 terjual"` yang valid pada Model A, B, dan C.
        - **Ikon Tiket & Petunjuk Syarat Promo**:
          - Menegakkan keterikatan ikon tiket dengan promo diskon aktif (`effHasDiscount = hasDiscount || simulateCountdown`).
          - Saat kontrol Ikon Tiket aktif namun syarat promo belum terpenuhi, petunjuk singkat (`#cfg-ticket-promo-hint` & `#cfg-ticket-promo-hint-mob`) tampil di bawah kontrol: *"Ikon tiket hanya muncul saat produk memiliki promo/diskon aktif atau Simulasi Diskon diaktifkan."*
          - Saat syarat promo terpenuhi dan eye aktif, ikon tiket tiket-check tampil di samping harga pada Model A, B, dan C.
          - Saat eye dinonaktifkan, ikon tiket dan petunjuk otomatis tersembunyi.
        - **Perlindungan Step 2 & Simulasi Diskon**:
          - Pratinjau Mini PDP Step 2 tetap tampil utuh dengan pembungkus terluar tidak tersembunyi.
          - Kontrol "Simulasi Diskon" tetap dapat diakses dan diuji pada Step 2 untuk mensimulasikan harga promo pada Mini PDP, sedangkan accordion peralatan Desain Kartu Step 1 tetap tersembunyi.
        - **Standarisasi UI & Tampilan**:
          - Radius sudut tombol dan input angka editor distandardisasi menjadi 6 px (`rounded-[6px]`), sedangkan pembungkus kelompok fitur menggunakan 8 px (`rounded-lg`).
          - Tipografi judul accordion, label, nilai, dan tombol menggunakan font-weight normal tanpa bold.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`) dan suite pengujian terfokus (`scratch/test_card_controls_09c_r4.js` bersama suite regresi R3) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Penyempurnaan Dropdown Posisi Label, Persingkat Petunjuk Promo, dan Standarisasi Syarat Render Promo (`SC-ADMIN-CARD-PROMO-CONTROLS-09C-R6`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu (desktop dan mobile). Transformasi pilihan posisi label diskon menjadi dropdown buka/tutup yang ringkas dan aksesibel, penyelarasan teks petunjuk singkat untuk 4 fitur promo (Harga Coret, Label Diskon, Ikon Tiket, Countdown), penyeragaman aturan render elemen promo pada live preview kartu tanpa harga/diskon contoh palsu, validasi batas waktu countdown promo, dan penegakan tipografi tools font-normal.
        - **Posisi Label Diskon Menjadi Dropdown**:
          - Menggantikan kelompok 4 tombol grid posisi label diskon dengan custom dropdown container (`relative`) yang ringkas pada desktop (`#cfg-discount-badge-pos-container`) dan mobile (`#cfg-discount-badge-pos-container-mob`).
          - Kondisi tertutup: menampilkan posisi aktif yang terpilih (default: "Kanan Atas") bersama ikon chevron (`bi bi-chevron-down`).
          - Kondisi terbuka: menampilkan pilihan "Kiri Atas", "Kanan Atas", "Kiri Bawah", dan "Kanan Bawah".
          - Memilih salah satu opsi langsung memperbarui posisi label pada kartu live preview, menandai pilihan aktif (warna tema/highlight), memperbarui teks tombol trigger, menutup dropdown, dan menyinkronkan input tersembunyi (`#cfg-discount-badge-position` dan `#cfg-discount-badge-position-mob`).
          - Dropdown menutup otomatis saat pengguna mengklik di luar area dropdown (click outside) atau menekan tombol Escape.
          - Memiliki atribut aksesibilitas yang lengkap (`aria-haspopup="listbox"`, `aria-expanded="false"`, `role="listbox"`, `role="option"`, `aria-selected`).
          - Nilai konfigurasi posisi (`discount_badge_position`) tetap dipertahankan utuh pada payload penyimpanan form, snapshot, dan pemulihan konfigurasi bawaan.
        - **Penyelarasan & Persingkat Petunjuk Promo (4 Fitur)**:
          - Teks petunjuk singkat yang seragam diterapkan untuk 4 fitur:
            * Harga Coret (`#cfg-strike-promo-hint` & `-mob`)
            * Label Diskon (`#cfg-discount-promo-hint` & `-mob`)
            * Ikon Tiket (`#cfg-ticket-promo-hint` & `-mob`)
            * Countdown (`#cfg-countdown-promo-hint` & `-mob`)
          - Teks seragam: *"Tampil saat promo aktif atau Simulasi Diskon dinyalakan."*
          - Petunjuk tampil hanya jika toggle fitur dalam kondisi aktif tetapi syarat promo produk belum terpenuhi. Saat toggle fitur dinonaktifkan atau syarat promo terpenuhi, petunjuk disembunyikan.
        - **Penyeragaman Syarat Render Fitur Promo pada Kartu**:
          - Status toggle aktif ditegakkan sebagai izin menampilkan fitur, bukan pencipta promo buatan.
          - Saat toggle nonaktif: elemen kartu tidak tampil.
          - Saat toggle aktif + promo nyata valid: elemen kartu tampil berdasarkan data promo nyata.
          - Saat toggle aktif + mode Simulasi Diskon aktif: elemen kartu tampil menggunakan data simulasi 50%.
          - Saat toggle aktif + tanpa promo nyata dan tanpa simulasi: elemen promo TIDAK tampil pada kartu produk, dan petunjuk singkat tampil di panel editor.
          - **Harga Coret**: Menghapus pembuatan harga coret pembanding tiruan (`Math.round(basePrice * 1.3)`). Harga coret pada kartu hanya muncul jika terdapat promo nyata atau simulasi diskon aktif.
          - **Label Diskon**: Menghapus rendering lencana diskon buatan `- % 50` saat simulasi mati. Lencana diskon pada foto hanya tampil jika ada promo nyata dengan persentase sah atau saat simulasi diskon aktif.
          - **Countdown**: Promo nyata wajib memiliki waktu berakhir (`promo_end_date`) yang valid dan belum lewat waktu. Countdown tidak dirender jika tanggal berakhir promo kosong atau sudah kedaluwarsa, dan editor menampilkan petunjuk khusus: *"Atur waktu berakhir promo untuk menampilkan countdown."* Dalam mode Simulasi Diskon, countdown menggunakan contoh simulasi bawaan.
          - Evaluasi ulang syarat tampil berjalan real-time saat toggle, input promo diskon, tanggal berakhir promo, atau simulasi diskon diubah.
          - Panel pengaturan custom (warna dan radius) tetap dapat dikonfigurasi saat toggle aktif meskipun syarat promo belum aktif.
          - Terverifikasi tidak ada data simulasi yang tersimpan ke produk, preset tema, maupun transaksi.
        - **Tipografi & Standarisasi UI Tools**:
          - Seluruh teks tools editor menggunakan `font-weight: 400` (`font-normal`), termasuk dropdown trigger, opsi listbox, petunjuk promo, label, dan tombol.
          - Tipografi kartu pratinjau etalase tetap dipertahankan sesuai desain kartu aslinya.
          - Seluruh fitur R4 (Outline None, input angka radius px, single span Terjual, dan perlindungan Step 2) tetap terjaga 100%.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengecekan whitespace (`git diff --check`), serta pengujian fungsional dan DOM simulation komprehensif (`scratch/test_card_promo_09c_r6.js` bersama seluruh rangkaian tes regresi sebelumnya) lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Perapian Tipografi Label Editor Kartu Mobile (`SC-ADMIN-CARD-MOBILE-TYPOGRAPHY-09C-R7`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu pada tampilan mobile (viewport `<640px`). Merapikan seluruh label di atas input tools editor kartu mobile agar memiliki tipografi yang nyaman dibaca, proporsional, dan konsisten tanpa transformasi huruf kapital paksa (*uppercase*) maupun spasi renggang (*letter-spacing*).
        - **Spesifikasi Tipografi Label Input Mobile**:
          - `font-size: 11px;`
          - `line-height: 16px;`
          - `font-weight: 400;` (`font-normal`)
          - `letter-spacing: normal;`
          - `text-transform: none;` (penulisan biasa / Title Case)
        - **Penerapan Konsisten pada Seluruh 28 Label Input Tools Mobile**:
          - Diterapkan pada seluruh label input di dalam panel `#card-customization-section-mob`:
            * Judul Produk, Harga Utama, Tombol Beli
            * Latar Belakang, Warna Outline, Outline, Radius Sudut
            * Posisi Label, Warna Teks (Diskon & Label Khusus), Warna Garis, Warna Ikon, Warna Harga Coret
            * Teks Label Khusus, Warna Latar (Diskon & Label Khusus), Radius Diskon & Label Khusus
            * Warna Latar Countdown, Warna Teks Countdown, Radius Countdown
            * Teks Footer 1 & 2, Latar Footer 1 & 2, Warna Teks Footer 1 & 2
          - Seluruh label input tools mobile dilengkapi class penanda `.card-tool-label` serta class Tailwind `text-[11px] leading-4 font-normal text-slate-500`.
          - Label checkbox Simulasi Diskon mobile dirapikan menggunakan `font-normal` (konsisten dengan desktop).
        - **Proteksi Scoped CSS (`css/admin.css`)**:
          - Ditambahkan aturan scoped CSS media query:
            ```css
            @media (max-width: 639.98px) {
              #card-customization-section-mob .card-tool-label {
                font-size: 11px !important;
                line-height: 16px !important;
                font-weight: 400 !important;
                letter-spacing: normal !important;
                text-transform: none !important;
              }
            }
            ```
          - Deklarasi `!important` menjamin spesifikasi tipografi mobile tidak ditimpa oleh aturan CSS warisan atau utilitas umum lainnya.
        - **Integritas Fitur & Non-Regresi**:
          - Tidak mengubah logika fitur, penamaan ID/name, sinkronisasi state `primaryState.card_config`, parser konfigurasi, snapshot, maupun live preview kartu produk.
          - Menjaga ukuran teks nilai input, nilai HEX, angka radius, opsi dropdown posisi diskon, judul accordion, baris toggle (Rating, Terjual, Ikon Tiket, Countdown), tombol preset, dan area sentuh minimal 44 px.
          - Tampilan tablet/desktop (`>=640px`) pada `#card-customization-section` tetap mempertahankan struktur dan gaya aslinya tanpa perubahan.
          - Tidak ada teks tebal (*semibold/bold*) pada seluruh tools editor Desain Kartu.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengecekan whitespace (`git diff --check`), pengujian unit R7 (`scratch/test_card_mobile_typography_09c_r7.js`), dan seluruh suite tes regresi R6, R4, R3 lulus 100% PASS. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Pilihan Sumber Metrik Otomatis / Manual Pratinjau Admin (`SC-ADMIN-CARD-METRIC-SOURCES-10`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu (desktop dan mobile) pada kelompok "Teks & Informasi". Menambahkan pilihan sumber "Otomatis" / "Manual" secara independen untuk Rating dan Terjual pada kartu pratinjau Admin Step 1 sebagai data contoh pratinjau tanpa mengubah perilaku, perhitungan, atau penyimpanan data ulasan dan transaksi nyata.
        - **Pemisahan Data yang Ketat**:
          - Sumber dan nilai manual disimpan dalam objek metadata pratinjau tersendiri per produk:
            ```javascript
            admin_card_preview_metrics: {
              rating: { source: "auto", manual_value: null },
              sales:  { source: "auto", manual_value: null }
            }
            ```
          - Disimpan di luar `card_config` dan preset tema toko (`card_variants_config`).
          - Nilai manual murni data contoh untuk pratinjau Admin; tidak pernah disalin ke ulasan nyata, `rating_avg`, `review_count`, `sales_count`, `show_sales_count`, transaksi, statistik, atau agregasi.
          - Metadata tidak dikonsumsi oleh kartu etalase pembeli (`buyer-store.js`) maupun Mini PDP Step 2.
        - **UI Teks & Informasi (Desktop & Mobile)**:
          - Eye toggle Rating dan Terjual dipertahankan untuk mengontrol visibilitas.
          - Di bawah masing-masing fitur yang aktif, terdapat subpanel Sumber Data:
            * Label: "Sumber Data" (pada mobile mengikuti tipografi R7: 11px, line-height 16px, font-normal).
            * Tombol pilihan segmented: "Otomatis" / "Manual" (default untuk produk lama maupun baru: Otomatis).
            * Saat Manual dipilih:
              - Rating: Menggunakan komponen Input/Pilih (Combobox) dengan saran angka profesional (`5.0`, `4.9`, `4.8`, `4.7`) serta mendukung ketik bebas manual (rentang 0–5, normalisasi koma otomatis).
              - Terjual: Menggunakan komponen Input/Pilih (Combobox) dengan saran angka bertahap (`50`, `100`, `500`, `1000` / `1RB+`, `10000` / `10RB+`) serta mendukung ketik bebas manual (angka nonnegatif ≥ 0, normalisasi pemisah ribuan otomatis). Pemilihan opsi saran otomatis mengisi nilai numerik ke input dan menyinkronkan live preview tanpa mengubah struktur/tipe data konfigurasi sebelumnya.
              - Keterangan resmi: *"Data contoh untuk pratinjau Admin."*
          - Rating dan Terjual memiliki pilihan sumber independen (misal Rating Otomatis dan Terjual Manual).
          - Mematikan eye toggle tidak menghapus sumber atau nilai manual yang tersimpan.
          - Aturan eksklusivitas metrik tunggal pada Kartu Minimalis (Model B) tetap ditegakkan.
        - **Perilaku Peralihan & Formatter**:
          - Otomatis → Manual: memakai nilai manual terakhir yang dimasukkan untuk produk tersebut.
          - Manual → Otomatis: membaca data statistik nyata terbaru melalui jalur database yang tersedia.
          - Jika nilai manual belum diisi: tidak mengisi otomatis angka 5 atau angka penjualan contoh palsu, dan menampilkan petunjuk pengisian di bawah input tools. Nilai 0 yang sengaja dimasukkan tetap dianggap sah.
          - Input manual Terjual menerima angka mentah dan diformat menggunakan formatter resmi yang sama (`formatSalesCount`).
        - **Penanda Pratinjau Admin "Data contoh"**:
          - Saat metrik manual terlihat pada kartu, penanda kecil "Data contoh" (`#preview-sample-data-badge` dan `#preview-sample-data-badge-mob`) otomatis tampil di area pembungkus pratinjau Admin di luar desain kartu yang disimpan, dan tetap terlihat pada kedua tab Step 1 (Pratinjau dan Desain Kartu).
        - **Snapshot Batal, Simpan, & Integrasi DB**:
          - Snapshot Batal memulihkan metadata pratinjau ke baseline sesi/simpan terakhir secara terpisah dari preset desain.
          - Tombol "Gunakan Desain Bawaan" hanya mengubah desain, tanpa menyentuh metadata pratinjau ini.
          - "Gunakan Sebagai Default" tidak menyertakan sumber maupun angka manual ke preset tema toko.
          - `DB.createProduct` dan `DB.updateProduct` mempreservasi `admin_card_preview_metrics` tanpa menimpa data penjualan/ulasan nyata.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengecekan whitespace (`git diff --check`), serta pengujian unit terfokus (`scratch/test_card_metric_sources_10.js`) bersama seluruh suite regresi (R7, R6, R4, R3) lulus 100% PASS. Mode Git: NO COMMIT / NO PUSH sesuai instruksi. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Penyempurnaan Dua Baris Footer Kartu Detail / Model C (`TASK: SC-ADMIN-DETAIL-CARD-FOOTER-11`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu (desktop dan mobile) pada accordion kelompok "Footer Kartu". Merapikan pengaturan dua baris footer horizontal (Strip 1 dan Strip 2) pada Kartu Detail (Model C) tanpa mengubah perilaku data rating, ulasan, atau transaksi nyata.
        - **Akar Masalah Pemilih Ikon yang Hilang**:
          - Pemilih ikon footer sebelumnya (`#select-card-footer-icon` dan `#select-card-footer-2-icon`) berada di blok form legacy (`#section-card-footer-config`) di luar accordion.
          - Saat restrukturisasi editor kartu berbasis accordion pada Task 08/09, hanya input teks dan color picker yang dipindahkan ke `#accordion-group-footer` dan `#accordion-group-footer-mob`, sedangkan pemilih ikon tertinggal di bagian form lama yang tersembunyi.
          - Solusi: Memulihkan dan memodernisasi kontrol pemilih ikon ke dalam grid 3-kolom ringkas (Ikon, Latar, Teks/Ikon) di kedua panel desktop dan mobile tanpa merusak form legacy.
        - **Batas Karakter & Penghitung Real-Time**:
          - Batas maksimal 32 karakter diberlakukan untuk teks Strip 1 (`footer_text`) dan Strip 2 (`footer_2_text`).
          - Menghitung panjang karakter berdasarkan code point Unicode (mendukung emoji, simbol, dan multilang).
          - Penghitung real-time format `X/32` di samping label input (`#footer-text-char-count-side`, `-mob`, `#footer-2-text-char-count-side`, `-mob`).
          - Memberikan peringatan visual saat mendekati batas (>=28 karakter: oranye) dan saat mencapai batas (>=32 karakter: merah tebal).
          - Mencegah pengetikan melebihi 32 karakter via atribut `maxlength="32"`, event listener `input`, serta validasi saat simpan desain kartu (`handleSaveCardDesign`) dan simpan produk (`validateForm`).
        - **Placeholder & Aturan Default Tanpa Teks Sampel Hardcoded**:
          - Nilai default footer teks pada produk baru diinisialisasi sebagai string kosong `""` (bukan teks sampel hardcoded).
          - Input teks menggunakan placeholder pemandu:
            * Strip 1: `placeholder="Tersedia berbagai Variasi"`
            * Strip 2: `placeholder="Pengiriman Cepat"`
          - Seluruh pembacaan konfigurasi di `js/db.js`, `js/product-form.js`, dan `js/buyer-store.js` dibersihkan dari fallback teks hardcoded lama (`'Proses Hanya Dalam 1Jam'` dan `'Variasi Paket Tersedia/tidak tersedia'`).
        - **Katalog 24 Ikon Kurasi Lucide**:
          - Katalog terpusat `FOOTER_ICONS_CATALOG` berisi 24 ikon relevan: `none` ("Tanpa Ikon" / ban), `truck`, `clock`, `zap`, `shield-check`, `minus`, `check-circle`, `package`, `calendar`, `layers`, `settings`, `wrench`, `palette`, `tag`, `badge-percent`, `gift`, `map-pin`, `leaf`, `graduation-cap`, `headphones`, `sparkles`, `award`, `printer`, `star`.
          - Kompatibilitas mundur penuh: Mendukung pemetaan ID legacy (`truck`, `clock`, `zap`, `shield-check`, `minus`, `check-circle`, `package`, `calendar`, `none`).
          - Tampilan dropdown compact 6 kolom (mobile: 4 kolom) dengan ukuran ikon grid seragam 18×18 px dan preview strip kartu 14×14 px.
          - Dilengkapi state aktif, navigasi keyboard (Enter/Space, Escape), ARIA attributes (`aria-expanded`, `aria-haspopup="listbox"`, `role="listbox"`, `role="option"`, `aria-selected`), dan penutupan otomatis saat klik di luar area atau tombol Escape.
          - Opsi "Tanpa Ikon" (`none`) tidak merender tag `<i>` maupun spacing ikon ekstra pada kartu.
        - **Render Kondisional Independen & Kelengkungan Sudut (Border-Radius)**:
          - Jika teks strip kosong `""`, strip tersebut tidak dirender sama sekali (baik pada live preview Admin maupun etalase pembeli `buyer-store.js`).
          - Jika kedua strip kosong (dan countdown timer tidak aktif), pembungkus luar footer kartu tidak dirender sama sekali, mencegah strip kosong atau celah kosong di bawah kartu.
          - Penyesuaian kelengkungan sudut bawah (`rounded-b-2xl`):
            * Jika Strip 1 dan Strip 2 sama-sama aktif: Strip 1 memiliki pemisah bawah `border-b border-black/10`, dan Strip 2 memiliki kelengkungan bawah `rounded-b-2xl`.
            * Jika hanya Strip 1 yang aktif: Strip 1 otomatis mendapatkan kelengkungan bawah `rounded-b-2xl` tanpa border bawah.
            * Jika hanya Strip 2 yang aktif: Strip 2 mendapatkan kelengkungan bawah `rounded-b-2xl`.
        - **Integrasi Snapshot Batal & DB Persistence**:
          - Pembatalan desain kartu (`handleCancelCardDesign`) memulihkan pratinjau tombol pemilih ikon dan penghitung karakter ke kondisi baseline snapshot.
          - Konfigurasi disimpan dan dimuat secara bersih di `js/db.js` (`addProduct`, `updateProduct`, preset tema toko).
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengecekan whitespace (`git diff --check`), serta pengujian unit terfokus 9 test suites (`scratch/test_detail_card_footer_11.js`) bersama seluruh suite regresi (Task 10, R7, R6, R4, R3) lulus 100% PASS. Mode Git: STRICTLY NO STAGING / NO COMMIT / NO PUSH sesuai instruksi. Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Perapian Tampilan & Tipografi Tools Desain Kartu Mobile & Penamaan Footer (`TASK: SC-ADMIN-CARD-TOOLS-UI-12A`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu (desktop `#card-customization-section` dan mobile `#card-customization-section-mob`). Memperbaiki tampilan visual, layout kontrol, dan tipografi tools tanpa mengubah aturan penyimpanan, snapshot, default label, atau metrik produk nyata.
        - **Akar Masalah Label Tools Masih Tampil Tebal (Bold)**:
          - Ditemukan aturan global di `css/admin.css` baris 2358: `#view-product-form label:not(.cursor-pointer):not(.relative):not(.sr-only)` dengan `font-weight: 600 !important;` pada media query `@media (max-width: 640px)`.
          - Aturan tersebut memiliki spesifisitas CSS `(1, 3, 1) !important` yang mengalahkan aturan `.card-tool-label` dengan spesifisitas `(1, 1, 0) !important`, sehingga label tools kartu (Judul Produk, Harga Utama, Outline, dll.) dipaksa tampil tebal (semibold 600) di perangkat mobile.
          - Solusi: Menambahkan pengecualian `:not(.card-tool-label):not(.card-custom-label)` pada selector baris 2358, serta menambahkan isolasi tipografi berkekuatan tinggi `(2, 0, 0)`: `#view-product-form #card-customization-section *` dan `#view-product-form #card-customization-section-mob *` dengan `font-weight: 400 !important;` (tetap mempertahankan `font-mono` untuk angka HEX).
          - Menghapus penambahan kelas `font-semibold` pada penghitung karakter footer error di `updateFooterCharCounter` dan menormalkan popover header ikon menjadi `font-normal`.
        - **Restrukturisasi & Penamaan Strip Footer Kartu Detail (Model C)**:
          - Mengubah label kontrol:
            * "Teks Footer 1" → "Label Footer 1 *" (dengan tanda bintang wajib).
            * "Teks Footer 2" → "Label Footer 2 (Opsional)".
            * Di dalam masing-masing grup strip, label warna disederhanakan menjadi "Warna Latar" dan "Warna Teks" (tanpa pengulangan angka seperti "Warna Latar 1/2").
          - Mempertahankan integritas atribut `for` dan `id` yang berpasangan secara valid tanpa duplikasi ID di DOM.
        - **Tata Letak & Kepadatan Kontrol Mobile (Viewport 320px–640px)**:
          - Tombol pemilih ikon diperkecil menjadi 52 px di mobile (`w-[52px] h-7 px-1.5`) dan 56 px di desktop (`w-14 h-7 px-1.5`) dengan area sentuh nyaman, hanya menampilkan ikon aktif dan panah chevron kecil.
          - Tata letak baris kontrol warna menggunakan grid 3 kolom: `grid-cols-[52px_minmax(0,1fr)_minmax(0,1fr)]` (desktop: `56px`), di mana dua kolom warna berbagi sisa ruang secara merata dengan `min-w-0` pada kontainer dan input teks HEX untuk mencegah *overflow*.
          - Fallback viewport sempit (<350px): Menggunakan kelas responsif `max-[350px]:grid-cols-2` dan `max-[350px]:col-span-2`, memindahkan kedua kontrol warna ke baris baru secara proporsional.
          - Popover daftar ikon memiliki lebar independen (`w-56 max-w-[calc(100vw-3rem)]`) sehingga tidak terpotong atau terikat lebar tombol pemilih, dengan grid ikon 6 kolom (18×18 px) yang nyaman disentuh.
          - Satuan "px" pada kontrol radius (Radius Kartu, Label Khusus, Label Diskon, Countdown) diubah menjadi elemen flex sibling sejajar (`flex items-center gap-1.5`), dengan input angka `w-14 text-center`, sehingga tombol spinner angka bawaan browser (up/down) terlihat sepenuhnya tanpa tertutupi teks.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengecekan whitespace (`git diff --check`), serta rangkaian pengujian unit terfokus (`scratch/test_card_tools_ui_12a.js`, `test_detail_card_footer_11.js`, `test_card_mobile_typography_09c_r7.js`, `test_card_metric_sources_10.js`, `test_card_promo_09c_r6.js`, `test_card_controls_09c_r4.js`, `test_preview_recovery_09c_r3.js`) lulus 100% PASS. Mode Git: STRICTLY NO STAGING / NO COMMIT / NO PUSH (ditangguhkan hingga Fase 12B selesai). Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Aturan Label Footer Per Produk, Input/Pilih Riwayat Saran, & Pemisahan Konten dari Default Desain (`TASK: SC-ADMIN-FOOTER-PRODUCT-LABELS-12B`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu (desktop dan mobile) pada Model C (Kartu Detail). Mengatur bahwa isi teks label footer merupakan konten spesifik produk (bukan bagian preset default desain), menambahkan combobox saran riwayat tersimpan, batas 32 grapheme cluster konsisten, resolusi warna latar sekunder (secondary brand), dan validasi inline.
        - **Aturan Konten Label Footer Model C / Kartu Detail**:
          * `Label Footer 1`: Wajib diisi untuk menyimpan produk final (`publish` / `active`). Whitespace saja dianggap kosong (`.trim() === ''`).
          * `Label Footer 2`: Bersifat opsional. Jika kosong, tidak merender strip, ikon, divider, atau ruang kosong, namun konfigurasi warna dan ikon tetap disimpan agar siap pakai jika teks diisi kemudian.
          * Batas panjang maksimal 32 karakter grapheme cluster terlihat (`Intl.Segmenter` / Unicode grapheme), tidak memotong emoji gabungan (ZWJ sequences). Tepat 32 karakter tetap valid.
          * Model A dan Model B tidak terkena kewajiban pengisian ini.
          * Simpan Draf (`isDraft: true`) tetap diizinkan menyimpan produk dengan label footer yang belum lengkap.
          * Tidak menampilkan alert/modal validasi saat mengetik atau membuka editor. Validasi editor kartu (`handleSaveCardDesign`) menampilkan pesan kesalahan inline dekat input (`#error-card-footer-text-side`, `-mob`, `#error-card-footer-2-text-side`, `-mob`).
          * Pengecualian Produk Legacy: Perubahan produk lama yang tidak terkait footer tidak diblokir oleh data legacy yang tidak disentuh (`formMode === 'edit'` && `!isFooterTouched` && `!initialCardFooterText`). Data legacy tidak pernah dipotong atau dibersihkan secara diam-diam.
        - **Combobox Input / Pilih & Riwayat Saran**:
          * Menggunakan integrasi `clean-datalist` yang mendukung input teks bebas, memilih riwayat saran yang pernah berhasil disimpan, navigasi keyboard (ArrowDown, ArrowUp, Enter, Escape), klik di luar, dan atribut ARIA.
          * Pemilihan saran otomatis mengisi input, memperbarui live preview, dan memperbarui penghitung karakter tanpa menyimpan produk secara otomatis.
          * Riwayat saran disimpan ke storage berskala tenant (`STORAGE_KEYS.FOOTER_TEXTS_HISTORY`) hanya setelah penyimpanan berhasil (`handleSaveCardDesign` atau `submitForm`), bukan pada setiap ketikan atau saat pembatalan (Batal).
          * Placeholder (`"Tersedia berbagai Variasi"`, `"Pengiriman Cepat"`) dan string kosong/tidak valid/melebihi 32 karakter secara ketat dilarang masuk ke riwayat saran.
          * Deduplikasi riwayat berbasis case-insensitive dengan mempertahankan penulisan huruf kapital/kecil terbaru pengguna, serta dibatasi maksimal 30 saran terbaru.
        - **Pemisahan Default Desain dari Konten Produk**:
          * Konten teks Label Footer 1 dan 2 (`card_footer_text`, `card_footer_2_text`) serta metadata metrik pratinjau manual (`admin_card_preview_metrics`) dikeluarkan secara tegas dari preset "Gunakan Sebagai Default" / `saveCardModelPreset`.
          * Preset visual hanya menyimpan pengaturan desain tema: warna strip, ikon strip, dan visibilitas metrik.
          * Menerapkan desain bawaan ("Gunakan Desain Bawaan" / `handleApplyDefaultCardDesign`) tidak menghapus teks label produk aktif maupun metadata manual.
          * Produk baru tidak mewarisi teks produk terakhir atau preset lama; teks selalu diawali string kosong `""`.
          * Tindakan Batal (`handleCancelCardDesign`) memulihkan seluruh label, ikon, warna, dan snapshot baseline tanpa menambah riwayat saran serta menyembunyikan pesan kesalahan inline.
        - **Resolusi Latar Footer 2 Berbasis Brand Secondary**:
          * Latar Footer 2 diselesaikan dengan hirarki: `warna kustom produk` (`custom_footer_2.bg_color` / `footer_2_bg_color`) → `default desain tema aktif` (`config.footer_2_bg_color`) → `brand secondary` (`settings.secondary_color` / `--color-secondary`, default `#f59e0b`).
          * Diimplementasikan secara konsisten pada live preview admin (`updateProductCardLivePreview`) dan etalase pembeli (`buyer-store.js` `renderCardModelC`).
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengecekan whitespace (`git diff --check`), serta pengujian unit terfokus (`scratch/test_footer_product_labels_12b.js`) bersama seluruh suite regresi (12A, 11, 10, R7, R6, R4, R3) lulus 100% PASS (8 test suites).
      - **Penyelarasan Input/Pilih & Contoh Tampilan Footer Pratinjau Admin Step 1 (`TASK: SC-ADMIN-FOOTER-COMBOBOX-PREVIEW-12C`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu (desktop `#card-customization-section` dan mobile `#card-customization-section-mob`) pada Model C (Kartu Detail).
        - **Penyelarasan Komponen Input/Pilih Label Footer**:
          * Menyamakan struktur dan perilaku komponen Input/Pilih label footer dengan komponen referensi label variasi `#input-var-label-tier1`: menggunakan wrapper `.clean-datalist-input-box`, panah dropdown terlihat `.clean-datalist-arrow` (`▼`), popover daftar saran `.clean-datalist-popover`, dan tombol pembersih `.btn-clear-datalist` (`bi-x`).
          * Memungkinkan pengetikan teks bebas (`input.clean-datalist-input`), klik panah dropdown untuk membuka popover saran, pemilihan opsi otomatis mengisi input, memperbarui live preview, dan memperbarui penghitung karakter.
          * Menjamin sinkronisasi dua arah otomatis antara panel sidebar desktop dan drawer mobile melalui `syncF1Str` dan `syncF2Str`, didukung helper `_syncDatalistControls()` untuk visibilitas tombol panah dan clear.
          * Mengambil opsi saran langsung dari storage riwayat `DB.getFooterTextsHistory()`, dilengkapi fallback 7 saran berkualitas tinggi jika storage belum memiliki riwayat.
          * Mempertahankan placeholder bersih saat input kosong:
            - Label Footer 1: `placeholder="Tersedia berbagai Variasi"`
            - Label Footer 2: `placeholder="Pengiriman Cepat"`
            - Penghitung karakter awal: `0/32`.
          * Menghapus input teks mengosongkan nilai input secara bersih dan menampilkan placeholder tanpa menyuntikkan teks contoh ke dalam input.
          * Menegakkan batas maksimal 32 karakter grapheme cluster terlihat (`Intl.Segmenter`) baik saat pengetikan maupun saat pemilihan opsi dari popover saran.
        - **Contoh Tampilan Footer pada Live Preview Admin Step 1 & Badge Keterangan**:
          * Untuk tujuan demonstrasi desain di Admin Step 1 (baik tab Pratinjau maupun Desain Kartu, desktop dan mobile), Kartu Detail / Model C selalu menampilkan dua baris strip footer:
            - Jika Label Footer 1 terisi pengguna $\rightarrow$ tampilkan teks pengguna.
            - Jika Label Footer 1 kosong $\rightarrow$ tampilkan teks contoh demonstrasi: `"Tersedia berbagai Variasi"`.
            - Jika Label Footer 2 terisi pengguna $\rightarrow$ tampilkan teks pengguna.
            - Jika Label Footer 2 kosong $\rightarrow$ tampilkan teks contoh demonstrasi: `"Pengiriman Cepat"`.
          * Pemberitahuan Luar Kartu:
            - Ditambahkan badge keterangan di luar kartu: `#preview-footer-sample-badge` (desktop) dan `#preview-footer-sample-badge-mob` (mobile) dengan teks `"Footer kosong ditampilkan sebagai contoh."`.
            - Tampil jika salah satu atau kedua footer menggunakan teks contoh demonstrasi.
            - Otomatis tersembunyi jika kedua label footer telah diisi oleh teks pengguna sendiri.
            - Beroperasi secara independen tanpa mengganggu badge data contoh metrik rating/terjual dari Task 10 (`#preview-sample-badge`).
        - **Isolasi Total Data Contoh**:
          * Teks contoh demonstrasi footer hanya hidup secara lokal saat perenderan preview Step 1 kartu.
          * Tidak pernah disuntikkan ke `primaryState.card_footer_text`, `primaryState.card_footer_2_text`, `primaryState.custom_footer_1`, `primaryState.custom_footer_2`, konfigurasi kartu `card_config`, input DOM, preset desain toko, snapshot pembatalan, draft, atau payload simpan produk.
          * Aturan validasi simpan final produk tetap mewajibkan Label Footer 1 diisi pengguna asli (tidak lolos validasi hanya karena preview menampilkan contoh). Simpan Draf tetap diizinkan.
        - **Perilaku Etalase Toko Pembeli (`buyer-store.js`) Tetap Berbeda**:
          * Halaman pembeli hanya merender strip label footer yang benar-benar tersimpan oleh penjual.
          * Jika Footer 2 kosong, strip footer kedua tidak dirender sama sekali dan tidak menyisakan ruang/divider kosong.
          * Badge keterangan contoh demonstrasi tidak pernah muncul di etalase pembeli.
        - *Status Verifikasi*: Pengujian sintaks JavaScript (`node --check`), pengecekan whitespace (`git diff --check`), serta pengujian unit terfokus (`scratch/test_footer_combobox_preview_12c.js`) bersama seluruh suite regresi (12B, 12A, 11, 10, R7, R6, R4, R3) lulus 100% PASS (9 test suites). Hasil visual akhir dicatat berstatus menunggu pemeriksaan visual pengguna (*pending user visual inspection*).
      - **Dropdown Preset Desain Kartu (Outline & Radius) + Dukungan 1 atau 2 Footer Kartu Detail (`TASK: SC-ADMIN-CARD-PRESET-DROPDOWNS-13B`)**:
        - **Cakupan & Fokus**: Admin → Tambah/Edit Produk → Step 1 → Desain Kartu (desktop `#card-customization-section` & mobile `#card-customization-section-mob` pada `#mobile-preview-sheet`), Step 2 sinkronisasi footer, persistensi database `js/db.js`, serta renderer etalase pembeli `js/buyer-store.js`.
        - **Konversi 5 Kontrol Outline & Radius ke Dropdown Buka/Tutup (`role="listbox"`)**:
          * Menggantikan input angka bebas, spinner, dan deretan tombol preset pada desktop maupun mobile menjadi kontrol dropdown pilihan preset tertutup (label `"Outline"` / `"Radius Sudut"` + nilai aktif + chevron, tanpa mengetik angka bebas; input tersembunyi dipertahankan untuk integrasi snapshot/DOM):
            - Outline bingkai (`border_width`): `None (0 px)`, `Tipis (1 px)`, `Sedang (2 px)`, `Tebal (3 px)`. Memilih `None (0 px)` menonaktifkan kontrol warna outline tanpa menghapus nilai warnanya.
            - Radius bingkai kartu (`border_radius`): `0 px`, `8 px`, `16 px`, `24 px`.
            - Radius Label Khusus (`badge_radius`), Label Diskon (`discount_badge_radius`), & Countdown (`countdown_radius`): `0 px`, `4 px`, `6 px`, `8 px`, `12 px`.
          * Portal & Kliping: Daftar opsi (`data-card-preset-portal="true"`, `z-index: 98`, `position: fixed`) di-mount pada `document.body` dan diposisikan ulang agar berada di atas drawer (`95`) namun tetap di bawah dialog modal (`100`) tanpa melepas `overflow: hidden` drawer 13A, serta otomatis tertutup saat klik luar, `Escape`, `Tab`, scroll luar menu, perpindahan tab Pratinjau/Desain, perpindahan step (`goToStep`), pembatalan form (`showCancelConfirmationModal`), atau penutupan drawer mobile.
          * Tipografi & Tema: Mempertahankan `font-weight: 400`, ukuran mobile `11px` / `line-height: 16px`, dan menandai opsi terpilih dengan variabel warna tema (`--color-primary`, `--color-primary-subtle`) + ikon centang. Navigasi keyboard penuh (`ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Space`, `Escape`, `Tab`).
          * Kompatibilitas Nilai Lama: Nilai valid di luar preset (mis. `10px` pada `0–24px`, `5px`/`3px`/`7px` pada `0–12px`) dipertahankan utuh saat memuat edit produk lama, menampilkan opsi `${n} px (Tersimpan)` hanya untuk produk/snapshot tersebut (terisolasi dari produk lain), dipulihkan tepat saat klik Batal (termasuk perbaikan `countdown_radius` 0/nilai lama), serta tidak dibulatkan diam-diam.
        - **Dukungan Satu atau Dua Footer Kartu Detail (Model C) & Persistensi `card_config`**:
          * Step 2 (`#section-card-footer-config`: `#input-card-footer-text`, `#input-card-footer-2-text`, `#select-card-footer-icon`, `#select-card-footer-2-icon`) dan sinkronisasi state tidak lagi menyuntikkan teks bawaan palsu `'Proses Cepat'` atau `'Variasi Tersedia'` saat Footer 2 kosong; dropdown ikon Step 2 mendukung penuh seluruh `FOOTER_ICONS_CATALOG` termasuk `'none'` (*Tanpa Ikon*). Mini PDP Step 2 dan bagian detail produk Step 2 lainnya tidak diubah.
          * Etalase Pembeli (`js/buyer-store.js` `renderCardVariantC`) & Pratinjau Step 1: Footer 2 opsional (`null`/`undefined`/kosong/spasi menyembunyikan strip Footer 2, divider `border-b`, ikon, dan ruang kosong sepenuhnya). Jika Footer 1 kosong di Pratinjau Admin Step 1, ditampilkan teks contoh lokal `"Tersedia berbagai Variasi"` **tanpa ikon** + penanda `#preview-footer-sample-badge(-mob)` bertuliskan `"Label Footer 1 belum diisi; pratinjau menggunakan contoh."` tanpa memutasi input/state/payload. Menghapus `rounded-b-2xl` hardcoded agar strip terbawah mewarisi `border_radius` kartu (`0px`/`8px`/`16px`/`24px`/`10px`) secara konsisten di Admin maupun Pembeli.
          * Database (`js/db.js`): `DB.createProduct()` dan `DB.updateProduct()` kini menyimpan serta mempertahankan `use_default_card_design`, `card_config`, dan `countdown_radius` (termasuk nilai `0` dan nilai legacy) secara konsisten saat buat, perbarui, dan muat ulang edit produk.
      - **Penyempurnaan Lapisan Portal, Keterikatan Ikon-Teks, & Validasi Antarfooter (`TASK: SC-ADMIN-CARD-PRESET-DROPDOWNS-13B-R1`)**:
        - *Lapisan Portal Dropdown (`css/admin.css` & `js/product-form.js`)*: Menurunkan `.card-preset-select-menu` dari `z-index: 99999` menjadi `z-index: 98` sesuai hierarki overlay proyek (Backdrop `90`, Drawer Sheet `95`, Portal Dropdown `98`, Dialog Modal `100`), menyingkirkan blok CSS `.card-preset-select-*` duplikat, dan memastikan portal ikut tertutup saat `goToStep()` serta `showCancelConfirmationModal()`.
        - *Keterikatan Ikon dengan Teks Valid (`getEffectiveFooterIconId` & `resolveEffectiveFooterIcon`)*: Ikon footer hanya aktif apabila teks footer valid (non-whitespace dan `<= 32` grapheme). Saat teks kosong/whitespace, tombol picker Step 1 & `<select>` Step 2 dinonaktifkan (`disabled`) dan divisualkan `'none'` (*Tanpa Ikon*) tanpa merusak ID ikon maupun warna latar/teks tersimpan di `primaryState`; `syncStateFromDOM()` melewati pembacaan nilai `'none'` dari `<select>` Step 2 yang sedang nonaktif. Teks contoh preview tidak pernah mengaktifkan ikon.
        - *Validasi Keunikan Teks & Ikon Dua Arah*: Saat kedua footer memiliki teks valid, perbandingan teks ternormalisasi (`trim`, collapse whitespace, lowercase) yang identik memunculkan pesan `"Label Footer 2 harus berbeda dari Label Footer 1."`. Ikon non-`'none'` (ternormalisasi via `normalizeFooterIconId`) yang aktif dipakai footer lainnya dinonaktifkan pada picker dan `<select>` Step 2 (`"Digunakan pada footer lainnya."`), sedangkan `'none'` diizinkan di kedua footer. Data legacy edit dengan ikon aktif identik langsung menampilkan `"Pilih ikon berbeda atau gunakan Tanpa Ikon."` tanpa menghapus ikon tersimpan, dan hanya memblokir `handleSaveCardDesign()` / `validateForm(false)` setelah footer tersentuh (`isFooterTouched`), dengan fokus otomatis ke kontrol bermasalah serta pemulihan utuh saat `Batal` (`cardDesignSnapshot.isFooterTouched`).
        - *Status Verifikasi*: `node --check` (`js/product-form.js`, `js/buyer-store.js`), `git diff --check`, `verify_mobile_drawer_13a.js`, dan suite runtime Node VM `verify_13b.js` lulus seluruhnya setelah edit final; pemeriksaan visual peramban dicatat *pending user visual inspection*.
      - **Pemulihan Stabilitas Layer & Isi Drawer Preview Mobile Desain Kartu (`TASK: SC-ADMIN-MOBILE-DRAWER-RECOVERY-13B-R2`)**:
        - *Penyebab Aktual*: Penambahan `overflow: hidden !important` dan `border-radius: 1rem 1rem 0 0 !important` pada `#mobile-preview-sheet` (Task `13A`) berinteraksi dengan kelas Tailwind `.transform` (`translate(0,0)`) dan `transition-transform` yang tetap aktif sesudah drawer terbuka di atas `#mobile-preview-backdrop` (`backdrop-filter: blur(2px)`), bersama kontainer scroll anak `#mobile-preview-body` (`-webkit-overflow-scrolling: touch`, `transition-colors`, tanpa `min-height: 0`/`overflow-x: hidden`), pelacakan scroll frame terluar `#mobile-preview-sheet` pada `scrollSelectors`, serta pemanggilan `.focus()` tanpa `preventScroll: true` saat menutup dropdown portal (`closeAllCardPresetDropdowns`) dan fokus error validasi.
        - *Perbaikan (`css/admin.css` & `js/product-form.js`)*:
          * Menambahkan `overflow: clip !important` setelah `overflow: hidden !important` pada `#mobile-preview-sheet` agar klip sudut atas `1rem` 13A tetap terjaga tanpa menciptakan scroll container atau clipping mask bermasalah pada permukaan drawer terluar.
          * Menambahkan kelas siklus hidup `.mobile-preview-settled` pada `#mobile-preview-sheet` setelah animasi masuk selesai (`transitionend` + fallback timer yang dibersihkan saat tutup drawer) sehingga `transform: none !important; transition: none !important;` aktif selama interaksi Desain Kartu tanpa membuang animasi slide buka/tutup.
          * Menetapkan konteks lapisan internal (`#mobile-preview-header` `z-index: 2`, `#mobile-preview-body` `z-index: 1`, `min-height: 0 !important`, `min-width: 0 !important`, `width: 100% !important`, `overflow-x: hidden !important`), menyingkirkan `-webkit-overflow-scrolling: touch` pada `#mobile-preview-body`, serta menghapus `transition-colors` pada markup `#mobile-preview-body`.
          * Menghapus `#mobile-preview-sheet` dari `scrollSelectors` di `updateProductCardLivePreview()`, mengunci `scrollTop = 0` dan `scrollLeft = 0` pada frame drawer saat render/buka, dan menggunakan `{ preventScroll: true }` pada `.focus()` setelah menutup dropdown preset/posisi diskon serta target error footer.
        - *Status Verifikasi*: `node --check js/product-form.js`, `git diff --check` (pada file tugas), `verify_mobile_drawer_13a.js`, `verify_13b.js`, dan suite sekuensial Node VM skenario `A–J` (`verify_mobile_drawer_recovery_13b_r2.js`) lulus setelah edit final; verifikasi render visual peramban mobile dicatat *pending user visual inspection*.
      - **Peniadaan Tombol Chip Preset Label Khusus Step 1 (`CLEANUP: SC-ADMIN-STEP1-PRESET-LABELS-REMOVAL`)**:
        - *Latar Belakang*: Bagian tombol pill chip preset instan `#custom-labels-preset-group` (`.btn-preset-label-step1`: `+ Free Ongkir`, `+ Best Seller`, `+ Paling Laris`, `+ Garansi 100%`, `+ Siap 1 Jam`, `+ Diskon Spesial`) di Step 1 sudah tidak diperlukan karena styling visual (gaya solid/outline, radius sudut, dan warna) label khusus telah dipusatkan pada Accordion Desain Kartu (kelompok Promo & Diskon), sedangkan saran teks label telah terintegrasi langsung pada popover riwayat Combobox Datalist (`custom-labels-history-list`).
        - *Perubahan*:
          * Menghapus markup `<div id="custom-labels-preset-group">` beserta wrapper-nya pada `#container-custom-labels-inputs` di `js/product-form.js`.
          * Menghapus border pembatas sisa (`pt-2 border-t border-slate-100`) pada `#grid-custom-labels-inputs` agar transisi antar-elemen input rapi tanpa garis bertumpuk.
          * Membersihkan listener klik `.btn-preset-label-step1` dan menyederhanakan `updateQuickLabelChipsLockState()` menjadi no-op function yang aman.
          * Menghapus selektor `.btn-preset-label-step1` dan `.btn-preset-label` pada `css/admin.css`.
        - *Status Verifikasi*: `node --check js/product-form.js`, `git diff --check`, `verify_mobile_drawer_13a.js`, `verify_13b.js`, dan `verify_mobile_drawer_recovery_13b_r2.js` lulus 100% PASS.
  - [x] **Penyempurnaan Terpadu Informasi Kartu Produk Step 1, Ketersediaan Etalase, Live Preview & Pemulihan Warna Teks Terjual (Task 2.10C-6C s.d. 7F-B)**:
    - Pemisahan Card 1 (Informasi Dasar) dan Card 2 (Informasi Kartu Produk) mandiri pada Step 1 dengan progressive gating saat etalase aktif atau nonaktif.
    - Pemindahan kontrol metrik Rating Toko dan Teks Terjual ke Card 2 Step 1 dengan independensi sumber data (Otomatis vs Manual), validasi bertingkat, dan aturan mutual exclusivity pada Model B (Kartu Minimalis).
    - Otomatisasi Footer Kartu Detail (Model C): pratinjau live dua strip contoh permanen, input manual tanpa default contoh, pergeseran otomatis Footer 2 -> 1 saat F1 dikosongkan, mutual exclusion saran teks, dan katalog ikon outline/solid.
    - Default ON Label Khusus untuk produk baru Model A & C dengan pelacakan interaksi manual seller (`custom_labels_manually_toggled`) dan proteksi penonaktifan Model B.
    - Pembersihan kontrol sakelar/mata duplikat dari Tab Desain Kartu (Desktop & Mobile) dan penegasan rendering harga coret promo murni berbasis kondisi diskon (`origStrikePrice > 0`).
    - Pemulihan kontrol warna visual untuk Teks Terjual pada Tab Desain Kartu (Desktop `#cfg-sales-color` / `#cfg-sales-hex` dan Mobile `#cfg-sales-color-mob` / `#cfg-sales-hex-mob`), default `#64748b` (Slate-500), live preview Model A/B/C dengan inline styling dinamis, sanitasi HEX aman, dan persistensi penuh pada state, database, dan store pembeli (`buyer-store.js`) (Task 2.10C-7F-B).
    - Penyelarasan tata letak tombol aksi vertikal full-width pada mobile untuk Step 1 dan Step 2.
    - Penyelarasan pengujian regresi Playwright 100% PASS pada seluruh 10 test suite (Task 6C, 6D, 6E-1, 6E-2, 6F-1, 6F-2, 7B, 7C, 7D, 7E, 7F-B). Dokumentasi detail dipelihara di `docs/PRD_PRODUCT_MASTER.md`.
  - [x] **Penyeragaman UI/UX & Data "Daftar Produk" (`js/product-list.js`) Mengacu ke Standar "Tambah Produk"** (Spesifikasi lengkap di [PRD_PRODUCT_LIST.md](PRD_PRODUCT_LIST.md)):
    - [x] Kontainer fluid `w-full max-w-none`, kartu metrik/filter/tabel flat (`rounded-lg border-0 shadow-none`), dan tombol/kontrol `rounded-md border-slate-300`.
    - [x] Tata letak dua mode (Kartu Mobile `<768px` & Tabel 6 Kolom Desktop `Produk | Stok | Harga | Status | Program | Aksi`), label status `Aktif` / `Jeda` / `Draf`, tampilan `pos_name`, modal re-stok `#modal-restock` (`Perbarui Stok`), serta panel detail expand 1 baris (*accordion*) dengan metrik (`Terjual`, `Rating`, `Ulasan`) & item program (`Promo Bulanan`, `Promo Harian`, `Afiliasi`).
    - [x] Batas lebar kolom `Harga` maksimal 2 baris (`line-clamp-2`) agar tidak memotong kolom `Aksi`.
  - [x] **Penyempurnaan Terpadu Step 1, Desain Kartu, Simulasi Diskon, Mode Edit, DB Persistensi, & Pemeliharaan Data (`v1.0.31–v1.0.40`)**:
    - [x] **Step 1 & Desain Kartu**: Model kartu (`A`/`B`/`C`) mengikuti `DB.getSettings().default_card_variant` (tanpa tebakan otomatis kategori; `getSuggestedCardVariantForCategory()` dihapus), preset default per model kartu (`card_variants_config`), `Deferred Save` (`pendingDefaultCardPreset` baru tersimpan ke default toko saat produk benar-benar disimpan/diterbitkan, bukan saat batal/draf), dan penghapusan auto-zoom gambar kartu saat hover.
    - [x] **Preview & Simulasi Diskon**: Seluruh elemen diskon di preview Kartu Step 1 & Mini PDP Step 2 dikunci penuh oleh toggle `Simulasi Diskon`.
    - [x] **Mode Edit Produk (`formMode === 'edit'`)**: Tombol `Simpan Draft` tersembunyi permanen, tombol `Simpan Perubahan` disabled bila belum ada perubahan, modal konfirmasi muncul hanya jika ada perubahan (`Batal` & `Simpan Perubahan`), dan tombol `Kembali` Step 2 hanya kembali ke Step 1.
    - [x] **Pengiriman & Inventaris Step 2 + Fallback Netral DB**: Persistensi permanen `has_shipping` (otomatis `false` untuk `non_physical`), penyimpanan penuh `Promo Bulanan`, penyimpanan state Step 2 (`stock_mode_tiers`, `same_price_tiers`, `same_cost_tiers`, `is_unlimited_max_order`, `has_variant_dimensions`, `variant_dimensions`, serta field baris `materials`), serta penghapusan fallback angka/teks semu di `DB.getProducts()` (`price: 0`, `stock: 0` non-unlimited, `card_footer_text: ''`, `sales_count: 0`, `rating_avg: 0`, `review_count: 0`) dan tanpa auto-seed demo.
    - [x] **Auto-Backup `.json` & Visibilitas Fullscreen Mobile**: Auto-backup ke 1 file `.json` yang sama melalui File System Access API (`DB.connectAutoBackupFile()`, `DB.syncAutoBackupFile()`) saat diakses lewat `http://localhost:3000/admin.html`; tombol expand/fullscreen mobile hanya tampil di browser mobile biasa dan tersembunyi di mode aplikasi/PWA (`standalone`) maupun desktop (`>= 1024px`).
  - [x] **Penguncian Kontrak Spesifikasi Mode Produk Fisik (`Kasir & Toko Online` vs `Khusus Kasir (POS)`), Auto-Format Harga Ribuan, Ikon Default `package`, & Custom Dropdown `Saluran Penjualan *` (`v1.0.51`, `js/product-form.js`, `js/pos-cashier.js`, `js/product-list.js`, `docs/PRD_PRODUCT_MASTER.md`, `docs/PRD_MASTER.md`)**:
    - Mengunci aturan umum dan percabangan eksplisit `product_type === 'physical' && is_active === true` vs `product_type === 'physical' && is_active === false` (termasuk guardrail isolasi fitur Non-Fisik/Digital).
  - [ ] **Step 1 Bercabang (`Jenis Produk *` & `Detail Produk *`) serta Dual `Nama Produk *`**:
    - [x] Implementasi sub-pilihan `Detail Produk *` (`Produk Digital` vs `Jasa/Layanan`) saat `Non Fisik` dipilih + kompatibilitas data lama `'digital'`.
    - [x] Implementasi dual input `Etalase Toko` & `POS Kasir` dengan generator saran adaptif maks. 10 chip (`generatePosNameSuggestions()`) dan kunci `pos_name_manual_override`.
    - [ ] Tahap berikutnya: implementasi template detail `Jasa/Layanan` (`Paket 1–5` / `[+ Variasi Paket]` ala Tab Fiverr) sambil menjaga logika Step 2 `Produk Fisik` tetap terkunci.
  - [ ] Upgrade `js/product-form.js`: Input 4 tipe produk dan konfigurasi DP.
  - [ ] Upgrade `js/category-manager.js`: Input komisi affiliate per-kategori.
  - [ ] Pembuatan tampilan dan logika **Riwayat Mutasi Stok** (`#view-stock-mutation`) di `admin.html` dan `admin-app.js`.
  - [ ] Upgrade **Manajemen Pesanan 3 Lapis Status** (`payment_status`, `order_status`, `production_status`) di Admin Panel.

- [ ] **TAHAP 6: POS Kasir Upgrade (Dukungan DP, Tambah Pelanggan, Integrasi IndexedDB & Shared Invoice Counter)**
  - [ ] Dukungan input pembayaran Down Payment (DP) langsung di layar Kasir POS.
  - [ ] Pembaruan cetak struk thermal 58mm/80mm memuat rincian DP dan sisa tagihan.
  - [ ] Fitur tambah pelanggan cepat (*Quick Add Customer*) di layar POS.
  - [ ] Integrasi modul IndexedDB `offline-db.js` dan shared invoice sequence.

- [ ] **TAHAP 7: Marketing Engine, Affiliate System (Per-Produk/Kategori & Withdrawal), serta CMS Terpadu**
  - [ ] Pengaturan promosi popup, kupon voucher, dan flash sale di `js/promo-manager.js`.
  - [ ] **Rencana Penambahan Submenu `Marketing > Affiliate`**: Mengatur komisi afiliasi secara Global (default seluruh produk toko) maupun Spesifik per Produk / Kategori, riwayat komisi referral, audit transaksi afiliasi, dan verifikasi persetujuan pencairan saldo (withdrawal).
  - [ ] Integrasi pembacaan komisi per-produk (`has_affiliate_commission`) dan fallback komisi global/kategori pada kalkulasi order affiliasi.
  - [ ] Pembuatan modul CMS Terpadu di Admin Panel (Blog & Artikel SEO, Banner Slider, Testimoni, Halaman Statis).

- [ ] **TAHAP 8: Pengaturan Integrasi Terpadu (DOKU, KiriminAja, PPN, Fonnte Broadcast) & Persiapan Migrasi Backend**
  - [ ] **Konfigurasi Lokasi Bertingkat Seller di Pengaturan Akun**: Penetapan hirarki lokasi Seller (Negara, Provinsi, Kota/Kabupaten, Kecamatan, Desa/Kelurahan) pada saat pendaftaran maupun di menu Akun / Pengaturan Toko (`settings.html`), dilengkapi toggle tampilkan lokasi publik dan arahan pengaktifan lokasi otomatis jika produk memerlukan jasa kirim.
  - [ ] Pembuatan tab konfigurasi DOKU, KiriminAja, Pajak PPN, dan WhatsApp Fonnte di `settings.html` dan `js/settings.js`.
  - [ ] Pembuatan fitur WhatsApp Broadcast massal dengan proteksi anti-ban delay queue.
  - [ ] Pembaruan skema `prisma/schema.prisma` mencakup seluruh entitas baru.
  - [ ] Pembuatan REST API endpoint Node.js / penyusunan rute migrasi ke Laravel 12 + React 18 (Inertia.js v2).

---
*Dokumen ini sah dan mengikat seluruh alur kerja pengembangan proyek POS By Songer Creative.*
