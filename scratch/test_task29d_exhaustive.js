const { chromium } = require('playwright');
const path = require('path');

let passCount = 0;
let failCount = 0;
const errors = [];

function assert(desc, condition, details = '') {
  if (condition) {
    console.log(`  [PASS] ${desc}`);
    passCount++;
  } else {
    console.error(`  [FAIL] ${desc} ${details ? '- ' + details : ''}`);
    failCount++;
    errors.push(`${desc} ${details ? '- ' + details : ''}`);
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');

  const viewports = [
    { name: 'Desktop 1366x768', width: 1366, height: 768, isMobile: false },
    { name: 'Desktop 1024x768', width: 1024, height: 768, isMobile: false },
    { name: 'Mobile 390x844', width: 390, height: 844, isMobile: true },
    { name: 'Mobile 375x667', width: 375, height: 667, isMobile: true }
  ];

  for (const vp of viewports) {
    console.log(`\n======================================================================`);
    console.log(`VIEWPORT: ${vp.name}`);
    console.log(`======================================================================`);

    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('Failed to load resource') && !text.includes('net::ERR_FILE_NOT_FOUND')) {
          consoleErrors.push(text);
        }
      }
    });

    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(400);

    // Bypass login dan buka Tambah Produk
    await page.evaluate((isMob) => {
      document.getElementById('admin-login-screen')?.classList.add('hidden');
      document.getElementById('admin-app')?.classList.remove('hidden');
      AdminApp.navigate('add-product');
      ProductForm.initCreate();
      if (isMob) {
        ProductForm.openMobilePreview();
      }
    }, vp.isMobile);
    await page.waitForTimeout(300);

    // ------------------------------------------------------------------
    // SKENARIO 1: Lokasi Baru di Step 1 & Kebersihan Drawer Preview
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 1: Verifikasi Posisi DOM Step 1 & Drawer Preview (${vp.name}) ---`);

    const domCheck = await page.evaluate(() => {
      const labelsSec = document.getElementById('section-step1-input6-labels');
      const footerSec = document.getElementById('section-step1-input7-footers');
      const step1Pane = document.getElementById('step-pane-1');
      const deskCustomSec = document.getElementById('card-customization-section');
      const mobCustomSec = document.getElementById('card-customization-section-mob');

      const isInsideStep1 = step1Pane ? step1Pane.contains(footerSec) : false;
      const isDirectlyAfterLabels = labelsSec && footerSec ? (labelsSec.nextElementSibling === footerSec) : false;

      // Cek apakah ada kontrol footer yang tertinggal di drawer preview
      const deskHasFooterGroup = deskCustomSec ? Boolean(deskCustomSec.querySelector('#accordion-group-footer')) : false;
      const deskHasFooterInp = deskCustomSec ? Boolean(deskCustomSec.querySelector('#input-card-footer-text-side')) : false;
      const mobHasFooterGroup = mobCustomSec ? Boolean(mobCustomSec.querySelector('#accordion-group-footer-mob')) : false;
      const mobHasFooterInp = mobCustomSec ? Boolean(mobCustomSec.querySelector('#input-card-footer-text-mob')) : false;

      return {
        isInsideStep1,
        isDirectlyAfterLabels,
        deskHasFooterGroup,
        deskHasFooterInp,
        mobHasFooterGroup,
        mobHasFooterInp
      };
    });

    assert(`${vp.name} - 1.1: Bagian Footer berada di dalam #step-pane-1`, domCheck.isInsideStep1);
    assert(`${vp.name} - 1.2: Bagian Footer berada tepat di bawah #section-step1-input6-labels`, domCheck.isDirectlyAfterLabels);
    assert(`${vp.name} - 1.3: Drawer Desktop BEBAS dari accordion footer`, !domCheck.deskHasFooterGroup);
    assert(`${vp.name} - 1.4: Drawer Desktop BEBAS dari input footer`, !domCheck.deskHasFooterInp);
    assert(`${vp.name} - 1.5: Drawer Mobile BEBAS dari accordion footer`, !domCheck.mobHasFooterGroup);
    assert(`${vp.name} - 1.6: Drawer Mobile BEBAS dari input footer`, !domCheck.mobHasFooterInp);

    // ------------------------------------------------------------------
    // SKENARIO 2: Visibilitas Berdasarkan Model Kartu (A, B, C) & Retensi Nilai
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 2: Visibilitas Model A, B, C & Retensi Nilai (${vp.name}) ---`);

    // Model A: Footer harus tersembunyi
    let visibilityCheck = await page.evaluate(() => {
      const footerSec = document.getElementById('section-step1-input7-footers');
      return footerSec.classList.contains('hidden');
    });
    assert(`${vp.name} - 2.1: Model A menyembunyikan pengaturan footer`, visibilityCheck);

    // Beralih ke Model B: Footer harus tetap tersembunyi
    await page.evaluate(() => {
      const radB = document.querySelector('input[name="card_variant_radio"][value="B"]');
      if (radB) {
        radB.checked = true;
        radB.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    visibilityCheck = await page.evaluate(() => {
      const footerSec = document.getElementById('section-step1-input7-footers');
      return footerSec.classList.contains('hidden');
    });
    assert(`${vp.name} - 2.2: Model B menyembunyikan pengaturan footer`, visibilityCheck);

    // Beralih ke Model C: Footer harus tampil
    await page.evaluate(() => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    visibilityCheck = await page.evaluate(() => {
      const footerSec = document.getElementById('section-step1-input7-footers');
      return !footerSec.classList.contains('hidden');
    });
    assert(`${vp.name} - 2.3: Model C menampilkan pengaturan footer di Step 1`, visibilityCheck);

    // Masukkan teks di Footer 1
    await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      if (inp) {
        inp.value = 'Garansi Resmi 2 Tahun';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    // Beralih kembali ke Model A
    await page.evaluate(() => {
      const radA = document.querySelector('input[name="card_variant_radio"][value="A"]');
      if (radA) {
        radA.checked = true;
        radA.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    // Beralih kembali ke Model C dan cek apakah teks tetap ada
    await page.evaluate(() => {
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    const valRetention = await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      return inp ? inp.value : '';
    });
    assert(`${vp.name} - 2.4: Mengganti model kartu tidak menghapus teks footer yang telah diisi`, valRetention === 'Garansi Resmi 2 Tahun');

    // ------------------------------------------------------------------
    // SKENARIO 3: Live Preview, Demo 2 Footer Task 2.9B & Siklus Hidup Demo
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 3: Live Preview & Siklus Hidup Demo Footer Task 2.9B (${vp.name}) ---`);

    // Reset ke kondisi baru dengan Model C tanpa edit
    await page.evaluate((isMob) => {
      ProductForm.initCreate();
      const radC = document.querySelector('input[name="card_variant_radio"][value="C"]');
      if (radC) {
        radC.checked = true;
        radC.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (isMob) {
        ProductForm.openMobilePreview();
      }
      ProductForm.updateProductCardLivePreview();
    }, vp.isMobile);
    await page.waitForTimeout(200);

    // Cek apakah demo 2 footer muncul saat input masih kosong
    const demoCheck = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const previewCard = document.querySelector(containerSel);
      const text = previewCard ? previewCard.innerText : '';
      const hasDemo1 = text.includes('Tersedia berbagai Variasi');
      const hasDemo2 = text.includes('Pengiriman Cepat & Aman');
      return { hasDemo1, hasDemo2 };
    }, vp.isMobile);
    assert(`${vp.name} - 3.1: Produk baru Model C menampilkan Footer Contoh 1 sebelum diedit`, demoCheck.hasDemo1);
    assert(`${vp.name} - 3.2: Produk baru Model C menampilkan Footer Contoh 2 sebelum diedit`, demoCheck.hasDemo2);

    // Lakukan input pertama pada Footer 1 di Step 1
    await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = 'Pengiriman Kilat';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(150);

    // Demo harus berakhir, preview menampilkan teks seller
    const previewAfterEdit = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const previewCard = document.querySelector(containerSel);
      const text = previewCard ? previewCard.innerText : '';
      const hasSellerText = text.includes('Pengiriman Kilat');
      const hasDemo1 = text.includes('Tersedia berbagai Variasi');
      const hasDemo2 = text.includes('Pengiriman Cepat & Aman');
      return { hasSellerText, hasDemo1, hasDemo2 };
    }, vp.isMobile);
    assert(`${vp.name} - 3.3: Demo berakhir saat seller mengetik di Step 1 (teks seller tampil)`, previewAfterEdit.hasSellerText);
    assert(`${vp.name} - 3.4: Demo 1 tidak lagi tampil setelah diedit`, !previewAfterEdit.hasDemo1);
    assert(`${vp.name} - 3.5: Demo 2 tidak lagi tampil setelah diedit`, !previewAfterEdit.hasDemo2);

    // Hapus input Footer 1 menjadi kosong
    await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = '';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(150);

    // Demo TIDAK boleh bangkit kembali saat input dikosongkan
    const previewAfterClear = await page.evaluate((isMob) => {
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const previewCard = document.querySelector(containerSel);
      const text = previewCard ? previewCard.innerText : '';
      const hasDemo1 = text.includes('Tersedia berbagai Variasi');
      const hasDemo2 = text.includes('Pengiriman Cepat & Aman');
      return { hasDemo1, hasDemo2 };
    }, vp.isMobile);
    assert(`${vp.name} - 3.6: Demo TIDAK bangkit kembali saat input footer dikosongkan`, !previewAfterClear.hasDemo1 && !previewAfterClear.hasDemo2);

    // ------------------------------------------------------------------
    // SKENARIO 4: Counter Karakter & Batas Maksimal 32 Karakter
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 4: Counter Karakter & Batas 32 Karakter (${vp.name}) ---`);

    await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = 'Kualitas Terbaik 100% Original Asli'; // 35 karakter
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);

    const counterCheck = await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      const counter = document.getElementById('footer-text-char-count-side');
      return {
        valLength: inp.value.length,
        counterText: counter ? counter.innerText : ''
      };
    });
    assert(`${vp.name} - 4.1: Input dibatasi maksimal 32 karakter`, counterCheck.valLength <= 32);
    assert(`${vp.name} - 4.2: Counter karakter mencerminkan panjang input`, counterCheck.counterText.includes('/32'));

    // ------------------------------------------------------------------
    // SKENARIO 5: Validasi Teks Duplikat antara Footer 1 dan Footer 2
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 5: Validasi Teks Duplikat Footer 1 & Footer 2 (${vp.name}) ---`);

    await page.evaluate(() => {
      const inp1 = document.getElementById('input-card-footer-text-side');
      const inp2 = document.getElementById('input-card-footer-2-text-side');
      inp1.value = 'Promo Spesial';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
      inp2.value = 'Promo Spesial';
      inp2.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);

    const duplicateCheck = await page.evaluate(() => {
      const errEl = document.getElementById('error-card-footer-2-text-side');
      const isVisible = errEl && !errEl.classList.contains('hidden');
      const msg = errEl ? errEl.innerText : '';
      return { isVisible, msg };
    });
    assert(`${vp.name} - 5.1: Error muncul jika Footer 2 memiliki teks yang sama dengan Footer 1`, duplicateCheck.isVisible);
    assert(`${vp.name} - 5.2: Pesan error duplikat sesuai PRD`, duplicateCheck.msg.includes('harus berbeda'));

    // Perbaiki teks Footer 2
    await page.evaluate(() => {
      const inp2 = document.getElementById('input-card-footer-2-text-side');
      inp2.value = 'Gratis Ongkir Seluruh Indonesia';
      inp2.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);

    const duplicateResolved = await page.evaluate(() => {
      const errEl = document.getElementById('error-card-footer-2-text-side');
      return errEl ? errEl.classList.contains('hidden') : true;
    });
    assert(`${vp.name} - 5.3: Error duplikat hilang setelah teks Footer 2 diubah berbeda`, duplicateResolved);

    // ------------------------------------------------------------------
    // SKENARIO 6: Icon Picker 24 Ikon & Validasi Ikon Duplikat
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 6: Icon Picker & Validasi Ikon Duplikat (${vp.name}) ---`);

    // Pastikan teks Footer 1 dan 2 valid
    await page.evaluate(() => {
      const inp1 = document.getElementById('input-card-footer-text-side');
      const inp2 = document.getElementById('input-card-footer-2-text-side');
      inp1.value = 'Promo Mantap';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
      inp2.value = 'Gratis Ongkir';
      inp2.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);

    // Buka Icon Picker Footer 1
    await page.evaluate(() => {
      const btn = document.getElementById('btn-footer-icon-picker-side');
      btn.click();
    });
    await page.waitForTimeout(100);

    const pickerCheck = await page.evaluate(() => {
      const menu = document.getElementById('menu-footer-icon-picker-side');
      const icons = menu ? menu.querySelectorAll('.btn-footer-icon-item').length : 0;
      const isMenuVisible = menu && !menu.classList.contains('hidden');
      return { isMenuVisible, icons };
    });
    assert(`${vp.name} - 6.1: Menu Icon Picker Footer 1 terbuka saat diklik`, pickerCheck.isMenuVisible);
    assert(`${vp.name} - 6.2: Icon Picker menyajikan 24 opsi ikon`, pickerCheck.icons === 24);

    // Pilih ikon 'zap' untuk Footer 1
    await page.evaluate(() => {
      const zapBtn = document.querySelector('#menu-footer-icon-picker-side .btn-footer-icon-item[data-icon-id="zap"]');
      if (zapBtn) zapBtn.click();
    });
    await page.waitForTimeout(100);

    // Cek dropdown tertutup setelah memilih
    const menuClosed = await page.evaluate(() => {
      const menu = document.getElementById('menu-footer-icon-picker-side');
      return menu ? menu.classList.contains('hidden') : true;
    });
    assert(`${vp.name} - 6.3: Menu Icon Picker tertutup setelah ikon dipilih`, menuClosed);

    // Sekarang buka Icon Picker Footer 2 dan verifikasi bahwa ikon 'zap' (yang dipilih di Footer 1) di-disable
    await page.evaluate(() => {
      const btn = document.getElementById('btn-footer-2-icon-picker-side');
      btn.click();
    });
    await page.waitForTimeout(100);

    const iconNoticeCheck = await page.evaluate(() => {
      const zapBtn = document.querySelector('#menu-footer-2-icon-picker-side .btn-footer-icon-item[data-icon-id="zap"]');
      const noticeEl = document.getElementById('notice-footer-2-icon-picker-side');
      const isBtnDisabled = zapBtn ? (zapBtn.disabled || zapBtn.getAttribute('aria-disabled') === 'true') : false;
      const isNoticeVisible = noticeEl ? !noticeEl.classList.contains('hidden') : false;

      // Coba klik tombol yang disabled, pastikan icon tidak berubah
      if (zapBtn) zapBtn.click();
      const p = ProductForm.getPrimaryState();
      const iconNotChanged = p.footer_2_badge_icon !== 'zap';

      return {
        isBtnDisabled,
        isNoticeVisible,
        iconNotChanged
      };
    });
    assert(`${vp.name} - 6.4: Ikon duplikat di-disable dan notice 'Digunakan pada footer lainnya' tampil`, iconNoticeCheck.isBtnDisabled && iconNoticeCheck.isNoticeVisible && iconNoticeCheck.iconNotChanged);

    // ------------------------------------------------------------------
    // SKENARIO 7: Color Pickers (Bg & Text) & Sinkronisasi Hex
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 7: Color Pickers & Hex Bidirectional Sync (${vp.name}) ---`);

    await page.evaluate(() => {
      const hexInp = document.getElementById('cfg-footer-bg-hex-side');
      hexInp.value = '#10b981';
      hexInp.dispatchEvent(new Event('input', { bubbles: true }));
      hexInp.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.waitForTimeout(100);

    const colorSyncCheck = await page.evaluate(() => {
      const colInp = document.getElementById('cfg-footer-bg-color-side');
      return colInp ? colInp.value.toLowerCase() : '';
    });
    assert(`${vp.name} - 7.1: Mengubah hex latar menyinkronkan native color picker`, colorSyncCheck === '#10b981');

    // ------------------------------------------------------------------
    // SKENARIO 8: Navigasi dan Fokus Validasi Input Footer (Task 2.8C/2.8D)
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 8: Navigasi & Fokus Validasi Input Footer (${vp.name}) ---`);

    // Kosongkan Footer 1 pada Model C
    await page.evaluate(() => {
      const inp = document.getElementById('input-card-footer-text-side');
      inp.value = '';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);

    // Panggil navigasi fokus validasi footer
    await page.evaluate(() => {
      if (typeof focusAndHighlightValidationTarget === 'function') {
        const inp = document.getElementById('input-card-footer-text-side');
        focusAndHighlightValidationTarget(inp);
      }
    });
    await page.waitForTimeout(400);

    const focusCheck = await page.evaluate(() => {
      const activeEl = document.activeElement;
      return activeEl ? (activeEl.id === 'input-card-footer-text-side') : false;
    });
    assert(`${vp.name} - 8.1: Target navigasi validasi fokus ke #input-card-footer-text-side di Step 1`, focusCheck);

    // ------------------------------------------------------------------
    // SKENARIO 9: Edit Mode Memuat Footer Tersimpan & Tidak Menampilkan Demo
    // ------------------------------------------------------------------
    console.log(`\n--- Skenario 9: Edit Mode & Memuat Konfigurasi Tersimpan (${vp.name}) ---`);

    const mockSavedProduct = {
      id: 9999,
      name: 'Produk Uji Coba Footer Model C',
      category: 'Pakaian',
      price: 150000,
      stock: 50,
      card_variant: 'C',
      card_footer_text: 'Produk Terlaris Minggu Ini',
      card_footer_2_text: 'Jaminan Original 100%',
      footer_badge_icon: 'flame',
      footer_2_badge_icon: 'shield-check',
      footer_bg_color: '#ef4444',
      footer_text_color: '#ffffff',
      footer_2_bg_color: '#3b82f6',
      footer_2_text_color: '#ffffff',
      card_config: {
        card_variant: 'C',
        footer_badge_icon: 'flame',
        footer_2_badge_icon: 'shield-check',
        footer_bg_color: '#ef4444',
        footer_text_color: '#ffffff',
        footer_2_bg_color: '#3b82f6',
        footer_2_text_color: '#ffffff'
      }
    };

    await page.evaluate((payload) => {
      ProductForm.initEdit(payload.prod);
      if (payload.isMob) {
        ProductForm.openMobilePreview();
      }
      ProductForm.updateProductCardLivePreview();
    }, { prod: mockSavedProduct, isMob: vp.isMobile });
    await page.waitForTimeout(300);

    const editCheck = await page.evaluate((isMob) => {
      const inp1 = document.getElementById('input-card-footer-text-side');
      const inp2 = document.getElementById('input-card-footer-2-text-side');
      const containerSel = isMob ? '#mobile-card-preview-container' : '#product-card-preview-container';
      const previewCard = document.querySelector(containerSel);
      const cardText = previewCard ? previewCard.innerText : '';
      const hasSavedText1 = cardText.includes('Produk Terlaris Minggu Ini');
      const hasSavedText2 = cardText.includes('Jaminan Original 100%');
      const hasDemoText = cardText.includes('Tersedia berbagai Variasi') || cardText.includes('Pengiriman Cepat & Aman');

      return {
        inp1Val: inp1 ? inp1.value : '',
        inp2Val: inp2 ? inp2.value : '',
        hasSavedText1,
        hasSavedText2,
        hasDemoText
      };
    }, vp.isMobile);

    assert(`${vp.name} - 9.1: Form Step 1 memuat teks Footer 1 dari data tersimpan`, editCheck.inp1Val === 'Produk Terlaris Minggu Ini');
    assert(`${vp.name} - 9.2: Form Step 1 memuat teks Footer 2 dari data tersimpan`, editCheck.inp2Val === 'Jaminan Original 100%');
    assert(`${vp.name} - 9.3: Preview Card menampilkan teks Footer 1 tersimpan`, editCheck.hasSavedText1);
    assert(`${vp.name} - 9.4: Preview Card menampilkan teks Footer 2 tersimpan`, editCheck.hasSavedText2);
    assert(`${vp.name} - 9.5: Mode Edit TIDAK memunculkan Footer demo`, !editCheck.hasDemoText);

    // Cek Console Errors
    assert(`${vp.name} - Bebas dari console error`, consoleErrors.length === 0, consoleErrors.join('; '));

    await page.close();
  }

  await browser.close();

  console.log(`\n======================================================================`);
  console.log(`HASIL AKHIR PENGUJIAN: ${passCount} PASS, ${failCount} FAIL`);
  if (errors.length > 0) {
    console.log(`Errors:`);
    errors.forEach(e => console.log('  - ' + e));
  }
  console.log(`======================================================================\n`);

  if (failCount > 0) {
    process.exit(1);
  }
})();
