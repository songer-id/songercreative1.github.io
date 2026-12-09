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
    { name: 'Mobile 390x844', width: 390, height: 844, isMobile: true },
    { name: 'Mobile 375x667', width: 375, height: 667, isMobile: true },
    { name: 'Desktop 1366x768', width: 1366, height: 768, isMobile: false }
  ];

  for (const vp of viewports) {
    console.log(`\n==================================================`);
    console.log(`TESTING VIEWPORT: ${vp.name}`);
    console.log(`==================================================`);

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

    // Setup Admin App & Navigasi ke Edit Product (demo product)
    await page.evaluate(() => {
      const login = document.getElementById('admin-login-screen');
      if (login) {
        login.classList.add('hidden');
        login.style.display = 'none';
      }
      const app = document.getElementById('admin-app');
      if (app) app.classList.remove('hidden');

      const prods = window.DB ? DB.getProducts() : [];
      AdminApp.navigate('edit-product', prods[0].id);

      const p = ProductForm.getPrimaryState();
      p.show_badge = false;
      p.has_custom_labels = false;
      const toggle = document.getElementById('toggle-enable-custom-labels');
      if (toggle) toggle.checked = false;

      document.getElementById('btn-step-1-next')?.click();
    });
    await page.waitForTimeout(600);

    // Jika mobile, buka drawer preview
    if (vp.isMobile) {
      await page.evaluate(() => {
        ProductForm.openMobilePreview();
      });
      await page.waitForTimeout(400);

      const drawerBefore = await page.evaluate(() => {
        const s = document.getElementById('mobile-preview-sheet');
        const b = document.getElementById('mobile-preview-backdrop');
        return {
          isSheetOpen: !s.classList.contains('translate-y-full'),
          isBackdropOpen: !b.classList.contains('hidden'),
          bodyLocked: document.body.classList.contains('overflow-hidden')
        };
      });
      assert(drawerBefore.isSheetOpen, `Drawer preview mobile terbuka sebelum validasi muncul (${vp.name})`);
      assert(drawerBefore.isBackdropOpen, `Backdrop mobile preview aktif (${vp.name})`);
      assert(drawerBefore.bodyLocked, `Body scroll terkunci saat preview drawer terbuka (${vp.name})`);
    }

    // Trigger tombol Uji Coba (prods[0] memiliki stok variasi yang belum terisi)
    console.log(`\n--- Test A: Validasi dari Tombol Uji Coba (${vp.name}) ---`);
    const triggerRes = await page.evaluate((isMobile) => {
      const btnId = isMobile ? 'btn-preview-mode-test-mob' : 'btn-preview-mode-test';
      const btn = document.getElementById(btnId);
      if (btn) btn.click();

      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      return {
        isAlertVisible: root && !root.classList.contains('hidden'),
        title: root ? root.querySelector('h3')?.textContent.trim() : null
      };
    }, vp.isMobile);

    assert(triggerRes.isAlertVisible, `Popup validasi muncul saat Uji Coba ditekan data belum valid (${vp.name})`);
    assert(triggerRes.title === 'Data Produk Belum Lengkap', `Judul popup validasi persis 'Data Produk Belum Lengkap' (${vp.name})`);

    // Klik OK / Mengerti pada modal validasi
    await page.evaluate((isMobile) => {
      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      const okBtn = root ? root.querySelector('.btn-confirm-validation-ok') : null;
      if (okBtn) okBtn.click();
    }, vp.isMobile);

    // Tunggu transisi penutupan drawer mobile (320ms + jeda settle)
    await page.waitForTimeout(650);

    // Verifikasi status penutupan
    const dismissRes = await page.evaluate((isMobile) => {
      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      const sheet = document.getElementById('mobile-preview-sheet');
      const backdrop = document.getElementById('mobile-preview-backdrop');
      const sidePreview = document.getElementById('product-form-preview-sidebar');

      const highlightedEl = document.querySelector('.ring-amber-400');

      return {
        isAlertHidden: root ? root.classList.contains('hidden') : true,
        isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
        isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
        bodyScrollRestored: !document.body.classList.contains('overflow-hidden'),
        sidePreviewVisible: sidePreview ? !sidePreview.classList.contains('hidden') : true,
        hasHighlightRing: !!highlightedEl
      };
    }, vp.isMobile);

    assert(dismissRes.isAlertHidden, `Popup validasi berhasil tertutup (${vp.name})`);

    if (vp.isMobile) {
      assert(dismissRes.isSheetClosed, `Drawer preview mobile tertutup otomatis (translate-y-full) (${vp.name})`);
      assert(dismissRes.isBackdropHidden, `Backdrop mobile preview tertutup otomatis (hidden) (${vp.name})`);
      assert(dismissRes.bodyScrollRestored, `Scroll document.body dipulihkan normal (${vp.name})`);
      assert(dismissRes.hasHighlightRing, `Target input yang tidak valid mendapat highlight ring amber (${vp.name})`);
    } else {
      assert(dismissRes.sidePreviewVisible, `Sidebar preview desktop tetap terlihat normal dan tidak terpengaruh (${vp.name})`);
      assert(dismissRes.hasHighlightRing, `Target input yang tidak valid mendapat highlight ring amber pada desktop (${vp.name})`);
    }

    assert(consoleErrors.length === 0, `Tidak ada JavaScript console error (${vp.name})`);
    await context.close();
  }

  // ----------------------------------------------------
  // REGRESSION TESTING (Mobile Viewport)
  // ----------------------------------------------------
  console.log(`\n==================================================`);
  console.log(`TESTING REGRESI (Mobile 390px)`);
  console.log(`==================================================`);

  const regContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const regPage = await regContext.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await regPage.goto(fileUrl, { waitUntil: 'load' });
  await regPage.waitForTimeout(600);

  // Setup admin app dan load demo product
  await regPage.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();
  });
  await regPage.waitForTimeout(600);

  // Helper untuk setup state valid dan aktifkan mode Uji Coba
  const activateTestModeWithValidData = async () => {
    await regPage.evaluate(() => {
      const mats = ProductForm.getMaterialsState();
      mats.forEach(m => {
        m.stock = 100;
        m.max_order = 10;
        m.price = 20000;
      });
      const fins = ProductForm.getFinishingsState();
      if (fins.main) fins.main.forEach(f => { f.stock = 100; });
      if (fins.extra_1) fins.extra_1.forEach(f => { f.stock = 100; });

      document.querySelectorAll('.variation-option-row input[data-field="price"]').forEach(inp => {
        inp.value = '20000';
      });
      document.querySelectorAll('.variation-option-row input[data-field="stock"]').forEach(inp => {
        inp.value = '100';
      });

      ProductForm.openMobilePreview();
      document.getElementById('btn-preview-mode-test-mob')?.click();
    });
    await regPage.waitForTimeout(400);
  };

  // Regresi 1: Data valid -> aktifkan Uji Coba -> lalu ubah data menjadi tidak valid -> Uji tombol Beli Sekarang
  console.log(`\n--- Regresi 1: Validasi dari Tombol Beli Sekarang saat Data Berubah Tidak Valid ---`);
  await activateTestModeWithValidData();

  const isTestActive1 = await regPage.evaluate(() => {
    const btn = document.getElementById('btn-preview-mode-test-mob');
    return btn ? btn.classList.contains('btn-primary-brand') : false;
  });
  assert(isTestActive1, `Mode Uji Coba berhasil diaktifkan dengan data valid`);

  // Kosongkan harga variasi 1 agar data menjadi tidak valid
  await regPage.evaluate(() => {
    const mats = ProductForm.getMaterialsState();
    mats[0].price = '';
    const priceInp = document.querySelector('.variation-option-row[data-tier="tier1"] input[data-field="price"]');
    if (priceInp) priceInp.value = '';
  });

  // Klik Beli Sekarang di dalam preview
  const buyTrigger = await regPage.evaluate(() => {
    const buyBtns = Array.from(document.querySelectorAll('.btn-preview-buy-now'));
    const buyBtn = buyBtns[buyBtns.length - 1];
    if (buyBtn) buyBtn.click();
    const root = document.getElementById('preview-scoped-modal-root-mob');
    return root && !root.classList.contains('hidden');
  });
  assert(buyTrigger, `Modal validasi muncul saat tombol Beli Sekarang ditekan dengan data yang telah berubah tidak valid`);
  await regPage.waitForTimeout(300);

  // Klik OK pada modal
  await regPage.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    root?.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await regPage.waitForTimeout(650);

  const buyDismiss = await regPage.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const highlightedEl = document.querySelector('.ring-amber-400');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      hasHighlightRing: !!highlightedEl
    };
  });
  assert(buyDismiss.isSheetClosed, `Drawer mobile tertutup otomatis setelah OK dari tombol Beli Sekarang`);
  assert(buyDismiss.isBackdropHidden, `Backdrop mobile tertutup setelah OK dari tombol Beli Sekarang`);
  assert(buyDismiss.hasHighlightRing, `Target input mendapat highlight amber setelah OK dari tombol Beli Sekarang`);

  // Regresi 2: Uji tombol Tambah ke Keranjang saat Data Tidak Valid
  console.log(`\n--- Regresi 2: Validasi dari Tombol Tambah ke Keranjang saat Data Tidak Valid ---`);
  await activateTestModeWithValidData();

  // Kosongkan harga variasi 1 lagi
  await regPage.evaluate(() => {
    const mats = ProductForm.getMaterialsState();
    mats[0].price = '';
    const priceInp = document.querySelector('.variation-option-row[data-tier="tier1"] input[data-field="price"]');
    if (priceInp) priceInp.value = '';
  });

  // Klik Tambah ke Keranjang
  const cartTrigger = await regPage.evaluate(() => {
    const cartBtns = Array.from(document.querySelectorAll('.btn-preview-add-cart'));
    const cartBtn = cartBtns[cartBtns.length - 1];
    if (cartBtn) cartBtn.click();
    const root = document.getElementById('preview-scoped-modal-root-mob');
    return root && !root.classList.contains('hidden');
  });
  assert(cartTrigger, `Modal validasi muncul saat tombol Tambah Keranjang ditekan dengan data tidak valid`);
  await regPage.waitForTimeout(300);

  // Klik OK pada modal
  await regPage.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    root?.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await regPage.waitForTimeout(650);

  const cartDismiss = await regPage.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const highlightedEl = document.querySelector('.ring-amber-400');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      hasHighlightRing: !!highlightedEl
    };
  });
  assert(cartDismiss.isSheetClosed, `Drawer mobile tertutup otomatis setelah OK dari tombol Tambah Keranjang`);
  assert(cartDismiss.isBackdropHidden, `Backdrop mobile tertutup setelah OK dari tombol Tambah Keranjang`);
  assert(cartDismiss.hasHighlightRing, `Target input mendapat highlight amber setelah OK dari tombol Tambah Keranjang`);

  // Regresi 3: Dismiss Melalui Klik Backdrop Gelap
  console.log(`\n--- Regresi 3: Dismiss Modal Validasi Melalui Klik Backdrop Gelap ---`);
  await activateTestModeWithValidData();

  // Kosongkan harga variasi 1 lagi
  await regPage.evaluate(() => {
    const mats = ProductForm.getMaterialsState();
    mats[0].price = '';
    const priceInp = document.querySelector('.variation-option-row[data-tier="tier1"] input[data-field="price"]');
    if (priceInp) priceInp.value = '';
  });

  // Trigger modal validasi lagi
  await regPage.evaluate(() => {
    const buyBtns = Array.from(document.querySelectorAll('.btn-preview-buy-now'));
    const buyBtn = buyBtns[buyBtns.length - 1];
    if (buyBtn) buyBtn.click();
  });
  await regPage.waitForTimeout(300);

  // Klik root backdrop
  await regPage.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    if (root) {
      root.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });
  await regPage.waitForTimeout(650);

  const backdropDismiss = await regPage.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const highlightedEl = document.querySelector('.ring-amber-400');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      hasHighlightRing: !!highlightedEl
    };
  });
  assert(backdropDismiss.isSheetClosed, `Drawer mobile tertutup otomatis saat modal validasi ditutup via klik backdrop`);
  assert(backdropDismiss.isBackdropHidden, `Backdrop mobile tertutup saat modal validasi ditutup via klik backdrop`);
  assert(backdropDismiss.hasHighlightRing, `Target input mendapat highlight amber saat modal ditutup via backdrop`);

  await regContext.close();
  await browser.close();

  console.log(`\n==================================================`);
  console.log(`FINAL RESULT: ${passed} PASS, ${failed} FAIL`);
  if (failed > 0) {
    console.error(`Failed assertions:\n - ${errors.join('\n - ')}`);
    process.exit(1);
  } else {
    console.log(`ALL EXHAUSTIVE TASK 2.8C TESTS PASSED! (100%)`);
    process.exit(0);
  }
})();
