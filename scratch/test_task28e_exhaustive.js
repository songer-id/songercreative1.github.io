const { chromium } = require('playwright');
const path = require('path');

(async () => {
  let passed = 0;
  let failed = 0;
  const errors = [];

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
      errors.push(message);
    }
  }

  const browser = await chromium.launch({ channel: 'chrome', headless: true });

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

    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile
    });
    const page = await context.newPage();

    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(600);

    // Helper: Reset and initialize form in Step 2 as Single Product (All Valid)
    async function resetToStep2Single() {
      await page.evaluate(() => {
        const login = document.getElementById('admin-login-screen');
        if (login) login.classList.add('hidden');
        const app = document.getElementById('admin-app');
        if (app) app.classList.remove('hidden');

        const prods = window.DB ? DB.getProducts() : [];
        AdminApp.navigate('edit-product', prods[0].id);

        const p = ProductForm.getPrimaryState();
        p.name = 'Produk Uji Coba Asli Songer';
        const nameInp = document.getElementById('input-prod-name');
        if (nameInp) nameInp.value = p.name;

        p.has_variants = false;
        p.price = 75000;
        p.cost_price = 45000;
        p.stock = 50;
        p.is_unlimited_stock = false;
        p.show_badge = false;
        p.has_custom_labels = false;
        p.is_unlimited_max_order = true;
        p.max_order = null;

        const toggle = document.getElementById('toggle-enable-custom-labels');
        if (toggle) toggle.checked = false;

        const mats = ProductForm.getMaterialsState();
        if (mats && mats.length > 0) {
          mats[0].name = 'Produk Standar';
          mats[0].price = 75000;
          mats[0].cost_price = 45000;
          mats[0].stock = 50;
          mats[0].is_unlimited_max_order = true;
          mats[0].max_order = null;
        }

        document.getElementById('btn-step-1-next')?.click();
      });
      await page.waitForTimeout(500);

      // Pastikan form inputs terisi sinkron
      await page.evaluate(() => {
        const pInp = document.getElementById('input-single-price');
        if (pInp) { pInp.value = '75000'; pInp.dispatchEvent(new Event('input', { bubbles: true })); }
        const sInp = document.getElementById('input-stock-qty');
        if (sInp) { sInp.value = '50'; sInp.dispatchEvent(new Event('input', { bubbles: true })); }
      });
      await page.waitForTimeout(200);
    }

    // Helper: Reset and initialize form in Step 2 with Variants (All Valid)
    async function resetToStep2Variants() {
      await page.evaluate(() => {
        const login = document.getElementById('admin-login-screen');
        if (login) login.classList.add('hidden');
        const app = document.getElementById('admin-app');
        if (app) app.classList.remove('hidden');

        const prods = window.DB ? DB.getProducts() : [];
        AdminApp.navigate('edit-product', prods[0].id);

        const p = ProductForm.getPrimaryState();
        p.name = 'Kemeja Variasi Songer Premium';
        const nameInp = document.getElementById('input-prod-name');
        if (nameInp) nameInp.value = p.name;

        p.has_variants = true;
        p.show_badge = false;
        p.has_custom_labels = false;
        p.is_unlimited_max_order = true;
        p.max_order = null;

        const toggle = document.getElementById('toggle-enable-custom-labels');
        if (toggle) toggle.checked = false;

        const mats = ProductForm.getMaterialsState();
        if (mats && mats.length > 0) {
          mats.forEach((m, idx) => {
            m.name = m.name || ('Varian ' + (idx + 1));
            m.price = m.price || 85000;
            m.cost_price = m.cost_price || 50000;
            m.stock = m.stock || 25;
            m.is_unlimited_max_order = true;
            m.max_order = null;
          });
        }

        document.getElementById('btn-step-1-next')?.click();
      });
      await page.waitForTimeout(500);
    }

    // Helper: Activate Test Mode via Button
    async function activateTestMode() {
      if (vp.isMobile) {
        await page.evaluate(() => {
          ProductForm.openMobilePreview();
        });
        await page.waitForTimeout(300);
        await page.evaluate(() => {
          document.getElementById('btn-preview-mode-test-mob')?.click();
        });
      } else {
        await page.evaluate(() => {
          ProductForm.setSidebarState(true);
        });
        await page.waitForTimeout(200);
        await page.evaluate(() => {
          document.getElementById('btn-preview-mode-test')?.click();
        });
      }
      await page.waitForTimeout(300);
    }

    // --- Skenario 1: Aktifkan Uji Coba, lalu ubah nama produk ---
    console.log(`\n--- Skenario 1: Aktifkan Uji Coba, lalu ubah nama produk (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    const isTestActive1 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive1, `Mode Uji Coba berhasil aktif sebelum pengujian (${vp.name})`);

    // Seller mengubah nama produk di Step 2
    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    await page.fill('#step2-input-name', 'Nama Produk Diubah Oleh Seller');
    await page.waitForTimeout(300);

    const testStateAfter1 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    const isPreviewTestModeAfter1 = await page.evaluate(() => ProductForm.getIsPreviewTestMode());
    assert(testStateAfter1 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat nama produk diubah (${vp.name})`);
    assert(!isPreviewTestModeAfter1, `Flag isPreviewTestMode bernilai false (${vp.name})`);

    const headerText1 = await page.evaluate(() => {
      const activeBtn = document.querySelector('#btn-preview-mode-passive') || document.querySelector('#btn-preview-mode-passive-mob');
      return activeBtn?.classList.contains('font-extrabold') || activeBtn?.classList.contains('bg-white');
    });
    assert(headerText1, `Tombol Pratinjau di header menunjukkan status aktif (${vp.name})`);

    const alertHidden1 = await page.evaluate(() => {
      const alertDesk = document.getElementById('preview-test-mode-alert');
      const alertMob = document.getElementById('preview-test-mode-alert-mob');
      return (!alertDesk || alertDesk.classList.contains('hidden')) && (!alertMob || alertMob.classList.contains('hidden'));
    });
    assert(alertHidden1, `Tidak ada popup validasi yang muncul saat seller mengedit nama (${vp.name})`);

    // --- Skenario 2: Aktifkan Uji Coba, lalu ubah harga jual ---
    console.log(`\n--- Skenario 2: Aktifkan Uji Coba, lalu ubah harga jual (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    const isTestActive2 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive2, `Mode Uji Coba aktif sebelum ubah harga (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    await page.fill('#input-single-price', '99000');
    await page.waitForTimeout(300);

    const testStateAfter2 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter2 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat harga diubah (${vp.name})`);

    const priceVal2 = await page.evaluate(() => ProductForm.getPrimaryState().price);
    assert(priceVal2 === 99000, `Harga jual terbaru (99000) tersimpan utuh di primaryState (${vp.name})`);

    // --- Skenario 3: Aktifkan Uji Coba, lalu ubah stok ---
    console.log(`\n--- Skenario 3: Aktifkan Uji Coba, lalu ubah stok (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    const isTestActive3 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive3, `Mode Uji Coba aktif sebelum ubah stok (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    await page.fill('#input-stock-qty', '300');
    await page.waitForTimeout(300);

    const testStateAfter3 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter3 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat stok diubah (${vp.name})`);

    const stockVal3 = await page.evaluate(() => ProductForm.getPrimaryState().stock);
    assert(stockVal3 === 300, `Stok terbaru (300) tersimpan utuh di primaryState (${vp.name})`);

    // --- Skenario 4: Aktifkan Uji Coba, lalu ubah kategori ---
    console.log(`\n--- Skenario 4: Aktifkan Uji Coba, lalu ubah kategori (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    const isTestActive4 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive4, `Mode Uji Coba aktif sebelum ubah kategori (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    // Seller memilih kategori lain
    await page.evaluate(() => {
      const cats = DB.getCategories ? DB.getCategories() : [];
      const newCatId = cats.length > 1 ? cats[1].id : 'cat_sample_2';
      const opt = document.querySelector(`.cat-option-item[data-id="${newCatId}"]`);
      if (opt) {
        opt.click();
      } else {
        const sel = document.getElementById('select-step2-cat');
        if (sel) {
          sel.value = newCatId;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
    await page.waitForTimeout(300);

    const testStateAfter4 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter4 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat kategori diubah (${vp.name})`);

    // --- Skenario 5: Aktifkan Uji Coba, lalu ubah variasi (label/nama variasi) ---
    console.log(`\n--- Skenario 5: Aktifkan Uji Coba, lalu ubah label variasi (${vp.name}) ---`);
    await resetToStep2Variants();
    await activateTestMode();

    const isTestActive5 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive5, `Mode Uji Coba aktif pada produk bervariasi (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    const varLabelInp = await page.$('#input-var-label-tier1, #input-variation-1-label');
    if (varLabelInp) {
      await varLabelInp.fill('Pilihan Ukuran Baru');
      await page.waitForTimeout(300);
    }

    const testStateAfter5 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter5 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat label variasi diubah (${vp.name})`);

    // --- Skenario 6: Aktifkan Uji Coba, lalu ubah harga variasi ---
    console.log(`\n--- Skenario 6: Aktifkan Uji Coba, lalu ubah harga variasi (${vp.name}) ---`);
    await resetToStep2Variants();
    await activateTestMode();

    const isTestActive6 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive6, `Mode Uji Coba aktif sebelum ubah harga variasi (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    await page.evaluate(() => {
      const priceInp = document.querySelector('#materials-rows-container .variation-option-row[data-idx="0"] input[data-field="price"]');
      if (priceInp) {
        priceInp.value = '125000';
        priceInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const testStateAfter6 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter6 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat harga variasi diubah (${vp.name})`);

    // --- Skenario 7: Aktifkan Uji Coba, lalu ubah stok variasi ---
    console.log(`\n--- Skenario 7: Aktifkan Uji Coba, lalu ubah stok variasi (${vp.name}) ---`);
    await resetToStep2Variants();
    await activateTestMode();

    const isTestActive7 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive7, `Mode Uji Coba aktif sebelum ubah stok variasi (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    await page.evaluate(() => {
      const stockInp = document.querySelector('#materials-rows-container .variation-option-row[data-idx="0"] input[data-field="stock"]');
      if (stockInp) {
        stockInp.value = '750';
        stockInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    const testStateAfter7 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter7 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat stok variasi diubah (${vp.name})`);

    // --- Skenario 8: Aktifkan Uji Coba, lalu tambah/hapus variasi ---
    console.log(`\n--- Skenario 8: Aktifkan Uji Coba, lalu tambah/hapus variasi (${vp.name}) ---`);
    await resetToStep2Variants();
    await activateTestMode();

    const isTestActive8 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive8, `Mode Uji Coba aktif sebelum tambah tier variasi 2 (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    // Seller mengklik tambah / hapus variasi (misal: tombol tutup Variasi 2 atau pemicu variasi)
    await page.evaluate(() => {
      const btnClose2 = document.getElementById('btn-close-variasi-2');
      const btnDelMat = document.querySelector('.btn-delete-mat');
      const btnTrigger4 = document.getElementById('btn-trigger-variasi-4');
      const btn = btnClose2 || btnTrigger4 || btnDelMat;
      if (btn) btn.click();
    });
    await page.waitForTimeout(300);

    const testStateAfter8 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter8 === 'preview', `Mode Uji Coba otomatis kembali ke 'preview' saat variasi diubah/dihapus (${vp.name})`);

    // --- Skenario 9: Ubah data tetapi tetap valid: tetap kembali ke Pratinjau ---
    console.log(`\n--- Skenario 9: Ubah data tetap valid (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    const isTestActive9 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive9, `Mode Uji Coba aktif (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    // Ubah nama menjadi nama valid lain
    await page.fill('#step2-input-name', 'Sepatu Sneakers Pria Songer Asli');
    await page.waitForTimeout(300);

    const testStateAfter9 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter9 === 'preview', `Tetap kembali ke Pratinjau meskipun data baru valid (${vp.name})`);
    const nameVal9 = await page.evaluate(() => ProductForm.getPrimaryState().name);
    assert(nameVal9 === 'Sepatu Sneakers Pria Songer Asli', `Data nama valid tetap tersimpan utuh (${vp.name})`);

    // --- Skenario 10: Ubah data hingga tidak valid: tetap kembali ke Pratinjau tanpa kehilangan data ---
    console.log(`\n--- Skenario 10: Ubah data hingga tidak valid (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    const isTestActive10 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive10, `Mode Uji Coba aktif (${vp.name})`);

    if (vp.isMobile) {
      await page.evaluate(() => ProductForm.closeMobilePreview());
      await page.waitForTimeout(200);
    }
    // Kosongkan nama produk
    await page.fill('#step2-input-name', '');
    await page.waitForTimeout(300);

    const testStateAfter10 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter10 === 'preview', `Otomatis kembali ke Pratinjau saat data dihapus/tidak valid (${vp.name})`);

    const alertShown10 = await page.evaluate(() => {
      const alertDesk = document.getElementById('preview-test-mode-alert');
      const alertMob = document.getElementById('preview-test-mode-alert-mob');
      return (alertDesk && !alertDesk.classList.contains('hidden')) || (alertMob && !alertMob.classList.contains('hidden'));
    });
    assert(!alertShown10, `Tidak ada popup validasi yang muncul tiba-tiba saat seller mengosongkan data (${vp.name})`);

    // --- Skenario 11: Berinteraksi dengan kontrol visual Preview tanpa mengubah data ---
    console.log(`\n--- Skenario 11: Berinteraksi dengan kontrol visual Preview tanpa mengubah data (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    const isTestActive11 = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab === 'test');
    assert(isTestActive11, `Mode Uji Coba aktif sebelum uji kontrol preview (${vp.name})`);

    // 11a: Klik kontrol Simulasi Diskon (Ikon Mata)
    await page.evaluate(() => {
      const btnEye = document.getElementById('btn-simulate-discount-preview') || document.getElementById('btn-simulate-discount-preview-mob');
      if (btnEye) btnEye.click();
    });
    await page.waitForTimeout(300);

    const testStateAfter11a = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter11a === 'test', `Uji Coba TETAP AKTIF setelah klik tombol Simulasi Diskon (${vp.name})`);

    // 11b: Buka drawer simulasi Beli Sekarang
    await page.evaluate(() => {
      const btnBuy = document.querySelector('.btn-preview-buy-now') || document.querySelector('#mobile-preview-sheet .btn-preview-buy-now');
      if (btnBuy) btnBuy.click();
    });
    await page.waitForTimeout(300);

    const testStateAfter11b = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    const isDrawerOpen11b = await page.evaluate(() => ProductForm.getPreviewTestState().isDrawerOpen);
    assert(testStateAfter11b === 'test', `Uji Coba TETAP AKTIF saat membuka drawer simulasi pembelian (${vp.name})`);
    assert(isDrawerOpen11b, `Drawer simulasi berhasil terbuka (${vp.name})`);

    // 11c: Ubah kuantitas di dalam drawer simulasi
    await page.evaluate(() => {
      const btnPlus = document.querySelector('.btn-shopee-qty-plus');
      if (btnPlus) btnPlus.click();
    });
    await page.waitForTimeout(200);

    const testStateAfter11c = await page.evaluate(() => ProductForm.getPreviewTestState().sidebarTab);
    assert(testStateAfter11c === 'test', `Uji Coba TETAP AKTIF saat mengubah quantity di drawer simulasi (${vp.name})`);

    // --- Skenario 12: Pastikan mode Pratinjau desktop dan mobile tersinkronisasi ---
    console.log(`\n--- Skenario 12: Sinkronisasi Desktop & Mobile (${vp.name}) ---`);
    await resetToStep2Single();
    await activateTestMode();

    // Mode Uji Coba aktif pada kedua header
    const headersTest12 = await page.evaluate(() => {
      const dBtn = document.getElementById('btn-preview-mode-test');
      const mBtn = document.getElementById('btn-preview-mode-test-mob');
      const dActive = dBtn?.classList.contains('btn-primary-brand') || dBtn?.classList.contains('font-extrabold');
      const mActive = mBtn?.classList.contains('btn-primary-brand') || mBtn?.classList.contains('font-extrabold');
      return { dActive, mActive };
    });
    assert(headersTest12.dActive && headersTest12.mActive, `Header desktop dan mobile tersinkronisasi dalam mode Uji Coba (${vp.name})`);

    // Ubah data di form
    await page.fill('#step2-input-name', 'Nama Produk Sinkronisasi Multi-Device');
    await page.waitForTimeout(300);

    const headersPreview12 = await page.evaluate(() => {
      const dPassive = document.getElementById('btn-preview-mode-passive');
      const mPassive = document.getElementById('btn-preview-mode-passive-mob');
      const dActive = dPassive?.classList.contains('bg-white') && dPassive?.classList.contains('font-extrabold');
      const mActive = mPassive?.classList.contains('bg-white') && mPassive?.classList.contains('font-extrabold');
      return { dActive, mActive };
    });
    assert(headersPreview12.dActive && headersPreview12.mActive, `Header desktop dan mobile tersinkronisasi kembali ke mode Pratinjau (${vp.name})`);

    // Cek tidak ada console error
    assert(consoleErrors.length === 0, `Tidak ada JavaScript console errors selama pengujian (${vp.name})`);
    if (consoleErrors.length > 0) {
      console.error('Console errors:', consoleErrors);
    }

    await context.close();
  }

  await browser.close();

  console.log(`\n======================================================================`);
  console.log(`PENGUJIAN TASK 2.8E SELESAI: ${passed} PASS, ${failed} FAIL`);
  if (failed === 0) {
    console.log(`SEMUA 12 SKENARIO PENGUJIAN BERHASIL 100%!`);
  } else {
    console.error(`BEBERAPA PENGUJIAN GAGAL:`);
    errors.forEach(err => console.error(`- ${err}`));
    process.exit(1);
  }
})();
