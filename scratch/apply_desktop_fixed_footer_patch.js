const fs = require('fs');

console.log('=== APPLYING DESKTOP FIXED FOOTER PATCH ===');

// 1. Update js/product-form.js
let jsRaw = fs.readFileSync('js/product-form.js', 'utf8');
const isJsCrlf = jsRaw.includes('\r\n');
let js = jsRaw.replace(/\r\n/g, '\n');

// A. Step 1 Footer Container
const s1FooterTarget = `              <!-- TOMBOL AKSI BAWAH STEP 1 -->
              <div class="bg-white rounded-lg border-0 shadow-none p-4 flex items-center justify-between">
                <button type="button" id="btn-step-1-cancel"`;

const s1FooterReplacement = `              <!-- TOMBOL AKSI BAWAH STEP 1 -->
              <div id="step1-footer-actions" class="step1-footer-actions product-form-footer-actions bg-white rounded-lg border-0 shadow-none p-4 flex items-center justify-between">
                <button type="button" id="btn-step-1-cancel"`;

if (!js.includes(s1FooterTarget)) {
  console.error('s1FooterTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(s1FooterTarget, s1FooterReplacement);
console.log('Updated Step 1 footer container markup.');

// B. Step 2 Footer Container
const s2FooterTarget = `        <!-- TOMBOL AKSI BAWAH STEP 2: KEMBALI, SIMPAN DRAF, SIMPAN PRODUK -->
        <div id="step2-footer-actions" class="step2-footer-actions bg-white rounded-lg border-0 shadow-none py-2.5 px-3 sm:p-4 flex items-center justify-between flex-wrap gap-2.5 sm:gap-3">`;

const s2FooterReplacement = `        <!-- TOMBOL AKSI BAWAH STEP 2: KEMBALI, SIMPAN DRAF, SIMPAN PRODUK -->
        <div id="step2-footer-actions" class="step2-footer-actions product-form-footer-actions bg-white rounded-lg border-0 shadow-none py-2.5 px-3 sm:p-4 flex items-center justify-between flex-wrap gap-2.5 sm:gap-3">`;

if (!js.includes(s2FooterTarget)) {
  console.error('s2FooterTarget not found in js/product-form.js!');
  process.exit(1);
}
js = js.replace(s2FooterTarget, s2FooterReplacement);
console.log('Updated Step 2 footer container markup.');

fs.writeFileSync('js/product-form.js', isJsCrlf ? js.replace(/\n/g, '\r\n') : js, 'utf8');
console.log('Saved js/product-form.js successfully.');

// 2. Update css/admin.css
let cssRaw = fs.readFileSync('css/admin.css', 'utf8');
const isCssCrlf = cssRaw.includes('\r\n');
let css = cssRaw.replace(/\r\n/g, '\n');

const cssTargetBlock = `  .desktop-preview-dock-trigger:active,
  #btn-dock-toggle-preview:active {
    transform: translateY(-50%) scale(0.96) !important;
  }
}

@media (min-width: 1280px) {
  #desktop-preview-sidebar {
    width: 340px !important;
  }
}

@media (max-width: 1023.98px) {

  #desktop-preview-sidebar,
  #btn-expand-preview-sidebar,
  #btn-dock-toggle-preview,
  .desktop-preview-dock-trigger {
    display: none !important;
  }`;

const cssReplacementBlock = `  .desktop-preview-dock-trigger:active,
  #btn-dock-toggle-preview:active {
    transform: translateY(-50%) scale(0.96) !important;
  }

  /* ========================================================================
     FIXED FOOTER ACTION STEP 1 & STEP 2 (DESKTOP >= 1024px)
     ======================================================================== */
  .product-form-footer-actions,
  #step1-footer-actions,
  #step2-footer-actions {
    position: fixed !important;
    bottom: 0 !important;
    left: 4.5rem !important; /* Default: Sidebar Collapsed 72px */
    right: 0 !important;    /* Default: Drawer Closed 0px */
    width: auto !important;
    max-width: none !important;
    z-index: 30 !important;
    background-color: var(--color-primary-subtle, #f0fdf4) !important;
    border-top: 1px solid color-mix(in srgb, var(--color-primary, #33b589) 20%, #e2e8f0) !important;
    border-radius: 0 !important;
    box-shadow: 0 -3px 12px rgba(0, 0, 0, 0.04) !important;
    padding-top: 0.875rem !important;
    padding-bottom: 0.875rem !important;
    padding-left: 1.5rem !important;
    padding-right: 1.5rem !important;
    box-sizing: border-box !important;
    transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1), right 0.3s ease-in-out, background-color 0.2s ease !important;
  }

  /* Posisi Kiri: Mengikuti Kondisi Sidebar Admin Expanded (256px / 16rem) */
  body:has(#admin-main-sidebar.is-expanded) .product-form-footer-actions,
  body:has(.admin-sidebar-hover-expand.is-expanded) .product-form-footer-actions,
  body:has(#admin-main-sidebar.is-expanded) #step1-footer-actions,
  body:has(.admin-sidebar-hover-expand.is-expanded) #step1-footer-actions,
  body:has(#admin-main-sidebar.is-expanded) #step2-footer-actions,
  body:has(.admin-sidebar-hover-expand.is-expanded) #step2-footer-actions {
    left: 16rem !important; /* 256px */
  }

  /* Posisi Kanan: Mengikuti Kondisi Drawer Preview Terbuka (translate-x-0) (320px di 1024-1279px) */
  body:has(#desktop-preview-sidebar.translate-x-0) .product-form-footer-actions,
  body:has(#desktop-preview-sidebar.translate-x-0) #step1-footer-actions,
  body:has(#desktop-preview-sidebar.translate-x-0) #step2-footer-actions {
    right: 320px !important;
  }

  /* Kompensasi Ruang Bawah Form Step 1 & Step 2 saat Footer Menjadi Fixed (Desktop >= 1024px) */
  #step-pane-1,
  #step2-cards-container {
    padding-bottom: 5.5rem !important;
  }

  /* Tombol Sekunder di dalam Fixed Footer: Background Kontras Putih, Border Halus, Teks Jelas */
  .product-form-footer-actions #btn-step-1-cancel,
  .product-form-footer-actions #btn-step-2-prev,
  .product-form-footer-actions #btn-save-draft {
    background-color: #ffffff !important;
    border: 1px solid #cbd5e1 !important;
    color: #334155 !important;
    box-shadow: none !important;
    transition: all 0.15s ease !important;
  }

  .product-form-footer-actions #btn-step-1-cancel:hover,
  .product-form-footer-actions #btn-step-2-prev:hover,
  .product-form-footer-actions #btn-save-draft:hover {
    background-color: #f8fafc !important;
    border-color: #94a3b8 !important;
    color: #0f172a !important;
  }

  .product-form-footer-actions #btn-step-1-cancel:active,
  .product-form-footer-actions #btn-step-2-prev:active,
  .product-form-footer-actions #btn-save-draft:active {
    background-color: #f1f5f9 !important;
    transform: scale(0.98);
  }
}

@media (min-width: 1280px) {
  #desktop-preview-sidebar {
    width: 340px !important;
  }

  /* Posisi Kanan Fixed Footer saat Drawer Preview Terbuka di Layar Lebar (>= 1280px) */
  body:has(#desktop-preview-sidebar.translate-x-0) .product-form-footer-actions,
  body:has(#desktop-preview-sidebar.translate-x-0) #step1-footer-actions,
  body:has(#desktop-preview-sidebar.translate-x-0) #step2-footer-actions {
    right: 340px !important;
  }
}

@media (max-width: 1023.98px) {

  #desktop-preview-sidebar,
  #btn-expand-preview-sidebar,
  #btn-dock-toggle-preview,
  .desktop-preview-dock-trigger {
    display: none !important;
  }

  /* Di layar mobile/tablet (< 1024px), footer tetap mengikuti alur normal in-flow */
  .product-form-footer-actions,
  #step1-footer-actions,
  #step2-footer-actions {
    position: static !important;
    bottom: auto !important;
    left: auto !important;
    right: auto !important;
    width: 100% !important;
    max-width: 100% !important;
    z-index: auto !important;
    box-shadow: none !important;
    border-radius: 0.5rem !important;
    background-color: #ffffff !important;
    border: none !important;
  }`;

if (!css.includes(cssTargetBlock)) {
  console.error('cssTargetBlock not found in css/admin.css!');
  process.exit(1);
}
css = css.replace(cssTargetBlock, cssReplacementBlock);
fs.writeFileSync('css/admin.css', isCssCrlf ? css.replace(/\n/g, '\r\n') : css, 'utf8');
console.log('Saved css/admin.css successfully.');
