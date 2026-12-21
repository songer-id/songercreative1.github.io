# PRD DAFTAR PRODUK — SONGER CREATIVE
**Single Source of Truth (SSOT): Modul Daftar Produk (`js/product-list.js` & `js/db.js`)**  
**Dokumen Acuan**: `docs/PRD_PRODUCT_LIST.md`  
**Status**: Spesifikasi Implementasi (Tahap 1 Selesai)  
**Terakhir Diperbarui**: 21 Desember 2026 (WIB)  
**Acuan UI/UX**: `docs/PRD_PRODUCT_MASTER.md` (Bagian 7.2) & `docs/PRD_MASTER.md` (Bagian 1.3)

---

## 1. Tujuan & Elemen yang Dihapus

Perombakan **Daftar Produk** bertujuan menyelaraskan tampilan, struktur data, dan pengalaman pengguna awam agar 100% seragam dengan halaman **Tambah Produk** (`js/product-form.js`), ramah layar ponsel (*mobile-first*), dan mendukung data produk terbaru (`pos_name`, `product_type`, `non_physical_subtype`).

### 1.1. Elemen yang Dihapus dari `js/product-list.js`
- **Header & Tombol Lama**:
  - Judul `"Daftar Produk"` dan subjudul `"Kelola katalog produk, kategori order invoice, dan varian card etalase."` dihapus agar ringkas dan fokus pada tombol aksi.
  - Tombol `↻ Reset Data Demo` (`#btn-quick-reset-demo`) dan tombol `SQL Schema` (`#btn-export-sql`) beserta modal `#modal-sql` dihapus seluruhnya.
  - Tombol reset demo di empty state / error fallback tidak lagi ditampilkan sebagai tombol pengembang (`SQL` / `Reset Demo`); sisakan tombol ramah pengguna (`+ Tambah Produk Baru` dan `Reset Filter`).
- **Kategori Order Internal Lama**:
  - Hapus seluruh filter, dropdown, fungsi helper, dan badge kode order internal (`DnC`, `Ctk`/`CtK`, `DsN`, `SpL`, `order_category`, `#filter-order-category`, `getOrderCategoryBadge()`).
  - Hapus badge tipe harga teknis yang membingungkan pengguna awam (seperti `KombF`, `KombStep`, `Tipe 1–7`) dan ganti dengan informasi bisnis yang jelas (Jenis Produk, Status Tayang, Harga, dan Stok).

### 1.2. Elemen Header yang Dipertahankan
- Pertahankan 1 tombol aksi utama **`+ Tambah Produk Baru`** (`#btn-add-product-main`):
  ```html
  btn-primary-brand px-4 py-2.5 rounded-md text-xs font-bold text-white shadow-none transition flex items-center justify-center gap-1.5 cursor-pointer
  ```

---

## 2. Standar UI/UX Seragam dengan "Tambah Produk"

Seluruh komponen **Daftar Produk** wajib mengikuti acuan desain dari **Tambah Produk** (`js/product-form.js` & `css/admin.css`):

| Komponen | Standar Kelas / Nilai Wajib | Catatan |
| :--- | :--- | :--- |
| Kontainer Utama | `w-full max-w-none space-y-3 px-2 sm:px-0 py-2 sm:py-0 pb-6 sm:pb-12` | Fluid tanpa `max-w-7xl`; `px-2 py-2` di `<640px` mengkompensasi `#admin-main-viewport` yang memiliki `padding: 0 !important;` di mobile. |
| Kartu Metrik, Filter, Tabel & State Kosong | `bg-white rounded-lg border-0 shadow-none` | Radius tegas `8px` (`rounded-lg`), datar tanpa border luar dan tanpa shadow. |
| Modal Konfirmasi Hapus (`#modal-delete`) | `bg-white rounded-lg border border-slate-200 shadow-xl` | Selaras dengan `#modal-cancel-form-confirm` di Tambah Produk. |
| Tombol, Tab Status, Input & Select | `rounded-md shadow-none` (`6px`), input/select `h-9 sm:h-10 border border-slate-300` | Focus state mengikuti `--color-primary` & ring `--color-primary-subtle`. |
| Thumbnail Produk & Icon Box Metrik | `rounded-md` (thumbnail) / `rounded-lg` (icon box metrik) | Seragam tanpa campuran `rounded-xl` / `rounded-2xl`. |
| Warna Brand | `--color-primary`, `--color-primary-hover`, `--color-primary-subtle` | Dilarang memakai `shadow-md` atau warna statis baru di luar variabel tema & semantik status. |
| Tipografi | Sans `'Inter'`, Monospace `'JetBrains Mono'` (`font-mono`) untuk angka harga, stok, SKU/ID | Nama produk bersih `font-normal` / `font-medium text-slate-900` (tanpa bold berlebihan). |

---

## 3. Desain Mobile-First (Dua Mode Tampilan)

Tampilan daftar produk dipisah secara responsif menjadi 2 mode dalam satu render agar nyaman dibaca di layar ponsel maupun layar besar:

### 3.1. Mode Mobile (`<768px` — `md:hidden`)
Menampilkan daftar kartu ringkas vertikal (`bg-white rounded-lg p-3 space-y-2.5 border border-slate-200/80`):
1. **Baris Atas (Identitas Produk)**:
   - Thumbnail `w-14 h-14 rounded-md border border-slate-200 overflow-hidden shrink-0 bg-slate-100`.
   - Nama **Etalase Toko** (`prod.name`, `text-sm font-medium text-slate-900 truncate`) maksimal 1 baris (`...`, dilengkapi `title`).
   - Label kecil nama **POS Kasir**: `POS: {prod.pos_name}` (`text-[11px] text-slate-500 truncate`) maksimal 1 baris — **hanya ditampilkan jika `prod.pos_name` terisi dan berbeda dari `prod.name`**.
   - Ringkasan **Program**: `-` bila `0` program aktif, atau teks bersih berwarna brand **`1 Program Aktif`** / **`2 Program Aktif`** / **`3 Program Aktif`** (tanpa background).
2. **Baris Tengah (Ringkasan Harga & Stok)**:
   - Harga (`font-mono text-xs font-semibold text-slate-900`): tampilkan nominal tunggal `formatIDR(price)` atau rentang harga variasi (`Rp min – Rp max`).
   - Stok (`.btn-open-restock`, `font-mono text-xs`): tampilkan `Unlimited` atau jumlah stok numerik; dapat diklik untuk membuka modal re-stok `#modal-restock`.
3. **Baris Bawah (Status & Aksi)**:
   - **Dropdown Status** (`.pl-status-select`) berlatar putih bersih (`bg-white`), border & chevron `var(--color-primary)`, teks `slate-900`, dengan titik indikator `•` untuk pilihan **`Aktif`** (`published`, `is_active: true`), **`Jeda`** (`published`, `is_active: false`), dan **`Draf`** (`draft`, `is_active: false`).
   - Tombol ikon **Share** (`.btn-share-product`, `bi bi-share`, salin tautan produk), **`Edit`** (`.btn-edit-product`), & **`Hapus`** (`.btn-delete-product`) dengan tinggi sentuh minimal **`36–40px`** (`min-h-[36px] sm:min-h-[40px] rounded-md text-xs font-semibold`).
4. **Panel Detail Expand (`.product-detail-container`)**:
   - Mengetuk area kartu membuka panel detail sejajar di desktop dan tersusun rapi di mobile berisi:
     * Metrik **`Terjual`**, **`Rating`** (masing-masing dengan toggle ikon mata & ikon gerigi `bi bi-gear` menuju modal `#modal-metric-edit`), dan **`Ulasan`** (link ke menu Ulasan dengan `sessionStorage.setItem('review_filter_product_id', id)`).
     * Program: bila aktif/terkonfigurasi tampil berlatar putih (`bg-white border border-slate-200`) dengan teks brand `var(--color-primary)` (format nilai asli, mis. `Promo Bulanan 10%`, `{monthly_promo_label || 'Promo Harian'} Rp1.000`, `Afiliasi 10%` atau `(Grosir)`), checkbox ON/OFF, dan ikon gerigi `bi bi-gear`; bila tidak aktif/belum diatur tampil abu-abu lembut (`bg-slate-50 text-slate-400`: `Promo Bulanan`, `Promo Harian`, `Program Afiliasi`) tanpa checkbox/gerigi.

### 3.2. Mode Desktop (`>=768px`)
Menampilkan tabel 6 kolom bersih di dalam kartu `bg-white rounded-lg border-0 shadow-none overflow-hidden`:

| Kolom | Isi yang Ditampilkan |
| :--- | :--- |
| 1. **Produk** | Thumbnail (`w-12 h-12 rounded-md`) + Nama Etalase (`prod.name`, truncate 1 baris + `title`) + sub-label `POS: {prod.pos_name}` (jika ada & berbeda dari `name`, truncate 1 baris) + nama Kategori / Sub-kategori (`text-[11px] text-slate-500`). |
| 2. **Stok** | Tombol stok klikabel (`.btn-open-restock`, `Unlimited` atau total/unit stok, `font-mono`) yang membuka modal `#modal-restock` (tanpa ikon dekoratif, judul grup sesuai `variation_labels`, tombol `Perbarui Stok`). |
| 3. **Harga** | Harga jual (`formatIDR`, `font-mono`) tunggal atau rentang variasi. |
| 4. **Status** | Custom dropdown Status (`.pl-status-select` putih bersih dengan titik indikator `Aktif`, `Jeda`, `Draf`). |
| 5. **Program** | Ringkasan jumlah program aktif (`-` atau teks brand `1–3 Program Aktif` tanpa background). |
| 6. **Aksi** | Tombol ikon Share (`.btn-share-product`), `Edit` (`.btn-edit-product`), & `Hapus` (`.btn-delete-product`) bergaya `rounded-md border border-slate-300`. |

Setiap baris tabel dapat diklik (di luar tombol aksi/status/stok) untuk membuka baris detail expand (`.product-detail-row`) sejajar horizontal yang memuat metrik (`Terjual`, `Rating`, `Ulasan`) serta item program (`Promo Bulanan`, `Promo Harian`, `Afiliasi`) dengan ikon gerigi `bi bi-gear`.

---

## 4. Sistem Filter, Pencarian & Kontrak Data (`js/db.js`)

### 4.1. Pencarian & Filter di `Daftar Produk`
- **Pencarian Real-Time (`#search-product-input`)**:
  - Mencocokkan kata kunci (case-insensitive) ke:
    1. `prod.name` (Nama Etalase Toko)
    2. `prod.pos_name` (Nama POS Kasir)
    3. `prod.sku` (Kode SKU)
    4. `prod.barcode` (Barcode)
- **Tab Status (`.quick-status-tab[data-status]`)**:
  1. `Semua` (`all`)
  2. `Aktif` (`active` — `status !== 'draft' && is_active === true`)
  3. `Jeda` (`pos_only` — `status !== 'draft' && is_active === false`)
  4. `Draf` (`draft` — `status === 'draft'`)
- **Filter Dropdown (`h-9 rounded-md border border-slate-300`)**:
  1. **Jenis Produk** (`#filter-product-type`):
     - `Semua Jenis` (`all`)
     - `Fisik` (`physical`)
     - `Produk Digital` (`non_physical:digital`)
     - `Jasa/Layanan` (`non_physical:service`)
  2. **Kategori** (`#filter-category-id-trigger`):
     - `Semua Kategori` (`all`) + daftar kategori dari `DB.getCategories()`.
     - **Wajib mengaktifkan penyaringan `targetFilters.category_id` di `DB.getProducts()`** (`js/db.js`).
  3. **Program** (`#filter-program-trigger`):
     - `Semua Program` (`all`), `Promo Bulanan` (`monthly_promo`), `Promo Harian` (`daily_promo`), `Afiliasi` (`affiliate`), `Tanpa Program` (`none`) — disaring lokal di `js/product-list.js`.
  4. **Status** (`#filter-status-trigger`):
     - `Semua Status` (`all`), `Aktif` (`active`), `Jeda` (`pos_only`), `Draf` (`draft`).

### 4.2. Kontrak Data & Fallback Produk Lama (`js/db.js`)
- **Normalisasi & Fallback di `DB.getProducts()`**:
  - `product_type`: nilai kosong atau selain `'non_physical'` / `'non_fisik'` otomatis menjadi `'physical'`; `'non_fisik'` dinormalisasi menjadi `'non_physical'`.
  - `non_physical_subtype`: jika `product_type === 'non_physical'` dan kosong/tidak valid $\rightarrow$ otomatis diperlakukan sebagai `'digital'`; jika `product_type === 'physical'` $\rightarrow$ `''`.
  - `pos_name`: jika kosong / tidak tersedia $\rightarrow$ `''`.
- **Persistensi di `DB.createProduct()` & `DB.updateProduct()`**:
  - Menyimpan `pos_name` (`productData.pos_name ? String(productData.pos_name).trim() : ''`) dan `non_physical_subtype` (menggunakan aturan fallback di atas) secara permanen ke `localStorage` sehingga terbaca ulang saat halaman dimuat kembali, diedit, maupun ditampilkan di Daftar Produk dan POS Kasir.

---

## 5. Aturan Teknis Aksi (Anti-Bug)

1. **Sinkronisasi Dropdown Status 2 Mode**:
   - Karena kartu mobile dan baris tabel desktop berada di dalam DOM secara bersamaan, handler perubahan `.pl-status-option` pada `.pl-status-select[data-id]` **wajib** memperbarui seluruh elemen terkait menggunakan `document.querySelectorAll`:
     * `document.querySelectorAll(\`.pl-status-select[data-id="${id}"]\`)` $\rightarrow$ samakan label, warna trigger, dot status, dan ikon centang `bi-check2` secara serentak, serta perbarui kartu metrik & hitungan tab status.
2. **Penghindaran Double Handler Edit (`navigate('edit', id)`)**:
   - Saat ini `js/admin-app.js` sudah memiliki delegasi global `document.addEventListener('click', ...)` untuk `.btn-edit-product`, sementara `js/product-list.js` juga memasang listener langsung pada `.btn-edit-product`.
   - Perombakan wajib memakai **satu jalur handler saja** (misal melalui delegasi bersih tanpa memicu `navigate('edit', id)` dua kali dalam satu klik).
3. **Preservasi Kontainer & Modal Wajib**:
   - Pertahankan ID wadah utama `#list-container` (di dalam `#view-product-list`) serta modal konfirmasi hapus `#modal-delete` (`#delete-modal-msg`, `#btn-cancel-delete`, `#btn-confirm-delete`) agar seluruh integrasi router `admin-app.js` tetap stabil.

---

## 6. Rencana Eksekusi Bertahap

- [x] **Tahap 1**: Penyusunan dokumen acuan `docs/PRD_PRODUCT_LIST.md` sebagai SSOT perombakan Daftar Produk.
- [ ] **Tahap 2**: Pembaruan kontrak data, fallback produk lama, persistensi `pos_name` & `non_physical_subtype`, serta aktivasi filter `category_id`, `product_type`/`non_physical_subtype`, `pos_name`/`sku`/`barcode`, dan status `draft`/`pos_only` di `js/db.js`.
- [ ] **Tahap 3**: Perombakan antarmuka UI/UX 2 mode (Mobile Card + Desktop Table), penghapusan elemen legacy (`Reset Data Demo`, `SQL Schema`, kode order internal), perbaikan anti-bug toggle & edit di `js/product-list.js`, serta eksekusi `npm run bump-assets`.
