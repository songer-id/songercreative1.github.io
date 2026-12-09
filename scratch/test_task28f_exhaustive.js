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
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');

  // Helper setup valid single product in Step 2
  async function setupStep2Valid(page, isMobile = false) {
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(400);

    await page.evaluate(() => {
      document.getElementById('admin-login-screen')?.classList.add('hidden');
      document.getElementById('admin-app')?.classList.remove('hidden');

      const prods = window.DB ? DB.getProducts() : [];
      AdminApp.navigate('edit-product', prods[0].id);

      const p = ProductForm.getPrimaryState();
      p.name = 'Produk Uji Coba Task 2.8F';
      p.has_variants = false;
      p.has_custom_dimension = false;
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
        mats[0].name = 'Bahan Standar';
        mats[0].price = 75000;
        mats[0].cost_price = 45000;
        mats[0].stock = 50;
        mats[0].is_unlimited_max_order = true;
        mats[0].max_order = null;
      }

      ProductForm.syncStateFromDOM();
      document.getElementById('btn-step-1-next')?.click();
    });
    await page.waitForTimeout(500);

    if (isMobile) {
      await page.evaluate(() => {
        ProductForm.openMobilePreview();
        document.getElementById('btn-preview-mode-test-mob')?.click();
      });
    } else {
      await page.evaluate(() => {
        ProductForm.setSidebarState(true);
        document.getElementById('btn-preview-mode-test')?.click();
      });
    }
    await page.waitForTimeout(300);
  }

  // =========================================================================
  // VIEWPORTS LIST
  // =========================================================================
  const mobileViewports = [
    { name: 'Mobile 390x844', width: 390, height: 844 },
    { name: 'Mobile 375x667', width: 375, height: 667 }
  ];

  const desktopViewports = [
    { name: 'Desktop 1366x768', width: 1366, height: 768 },
    { name: 'Desktop 1024x768', width: 1024, height: 768 }
  ];

  // =========================================================================
  // SUITE 1: MOBILE VIEWPORTS (390x844 & 375x667)
  // =========================================================================
  console.log('======================================================================');
  console.log('SUITE 1: PENGUJIAN MOBILE (390x844 & 375x667)');
  console.log('======================================================================');

  for (const vp of mobileViewports) {
    console.log(`\n--- PENGUJIAN PADA VIEWPORT ${vp.name} ---`);
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: true, hasTouch: true });
    const page = await context.newPage();

    page.on('pageerror', err => errors.push(`[${vp.name}] ${err.message}`));

    // --- SKENARIO M1: Popup Keranjang -> Klik Backdrop Drawer Preview ---
    await setupStep2Valid(page, true);

    // Buka popup keranjang
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    const m1Before = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      return {
        isOpen: !root.classList.contains('hidden'),
        text: root.innerText
      };
    });
    assert(`${vp.name} - M1.1: Popup Keranjang berhasil terbuka`, m1Before.isOpen && m1Before.text.includes('Simulasi Berhasil'));

    // Klik backdrop drawer mobile (di koordinat 100, 30 di luar sheet)
    await page.mouse.click(100, 30);
    await page.waitForTimeout(350);

    const m1After = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const bd = document.getElementById('mobile-preview-backdrop');
      return {
        modalHidden: root.classList.contains('hidden'),
        sheetClosed: sheet.classList.contains('translate-y-full'),
        bdHidden: bd.classList.contains('hidden')
      };
    });
    assert(`${vp.name} - M1.2: Drawer Preview tertutup setelah backdrop diklik`, m1After.sheetClosed);
    assert(`${vp.name} - M1.3: Backdrop Drawer tersembunyi`, m1After.bdHidden);
    assert(`${vp.name} - M1.4: Popup Keranjang tertutup setelah klik backdrop drawer`, m1After.modalHidden);

    // Buka kembali preview drawer via FAB
    await page.evaluate(() => {
      ProductForm.openMobilePreview();
    });
    await page.waitForTimeout(300);

    const m1Reopen = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      return {
        modalHidden: root.classList.contains('hidden'),
        computedDisplay: window.getComputedStyle(root).display
      };
    });
    assert(`${vp.name} - M1.5: Saat drawer dibuka kembali, popup keranjang lama TIDAK muncul`, m1Reopen.modalHidden && m1Reopen.computedDisplay === 'none');

    // --- SKENARIO M2: Popup Pembelian -> Klik Backdrop Drawer Preview ---
    // Buka drawer checkout Shopee lalu klik konfirmasi
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-buy-now')?.click();
    });
    await page.waitForTimeout(200);

    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet #btn-shopee-drawer-confirm')?.click();
    });
    await page.waitForTimeout(200);

    const m2Before = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      return {
        isOpen: !root.classList.contains('hidden'),
        text: root.innerText
      };
    });
    assert(`${vp.name} - M2.1: Popup Pembelian berhasil terbuka`, m2Before.isOpen && m2Before.text.includes('Simulasi Pembelian Berhasil'));

    // Klik backdrop drawer mobile
    await page.mouse.click(100, 30);
    await page.waitForTimeout(350);

    const m2After = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const bd = document.getElementById('mobile-preview-backdrop');
      return {
        modalHidden: root.classList.contains('hidden'),
        sheetClosed: sheet.classList.contains('translate-y-full'),
        bdHidden: bd.classList.contains('hidden')
      };
    });
    assert(`${vp.name} - M2.2: Drawer Preview tertutup`, m2After.sheetClosed);
    assert(`${vp.name} - M2.3: Popup Pembelian tertutup setelah klik backdrop drawer`, m2After.modalHidden);

    // Buka kembali preview drawer via FAB
    await page.evaluate(() => {
      ProductForm.openMobilePreview();
    });
    await page.waitForTimeout(300);

    const m2Reopen = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      return {
        modalHidden: root.classList.contains('hidden')
      };
    });
    assert(`${vp.name} - M2.4: Saat drawer dibuka kembali, popup pembelian lama TIDAK muncul`, m2Reopen.modalHidden);

    // --- SKENARIO M3: Popup Validasi -> Klik Backdrop Drawer Preview ---
    // Tampilkan popup validasi via showPreviewTestModeAlert
    await page.evaluate(() => {
      ProductForm.showPreviewTestModeAlert({
        title: 'Data Produk Belum Lengkap',
        missingItems: ['Nama Produk'],
        targetEl: document.getElementById('step2-input-name') || document.getElementById('input-prod-name')
      });
    });
    await page.waitForTimeout(200);

    const m3Before = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      return {
        isOpen: !root.classList.contains('hidden'),
        text: root.innerText
      };
    });
    assert(`${vp.name} - M3.1: Popup Validasi berhasil terbuka`, m3Before.isOpen && m3Before.text.includes('Data Produk Belum Lengkap'));

    // Catat posisi scroll viewport sebelum klik backdrop
    const vpScrollBefore = await page.evaluate(() => {
      const vpEl = document.getElementById('admin-main-viewport');
      return vpEl ? vpEl.scrollTop : 0;
    });

    // Klik backdrop drawer mobile
    await page.mouse.click(100, 30);
    await page.waitForTimeout(350);

    const m3After = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const bd = document.getElementById('mobile-preview-backdrop');
      const vpEl = document.getElementById('admin-main-viewport');
      return {
        modalHidden: root.classList.contains('hidden'),
        sheetClosed: sheet.classList.contains('translate-y-full'),
        bdHidden: bd.classList.contains('hidden'),
        scrollTop: vpEl ? vpEl.scrollTop : 0
      };
    });
    assert(`${vp.name} - M3.2: Drawer Preview tertutup`, m3After.sheetClosed);
    assert(`${vp.name} - M3.3: Popup Validasi tertutup setelah klik backdrop drawer`, m3After.modalHidden);
    assert(`${vp.name} - M3.4: Tidak memicu navigasi paksa hanya karena klik backdrop drawer`, Math.abs(m3After.scrollTop - vpScrollBefore) < 5);

    // Buka kembali preview drawer via FAB
    await page.evaluate(() => {
      ProductForm.openMobilePreview();
    });
    await page.waitForTimeout(300);

    const m3Reopen = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      return {
        modalHidden: root.classList.contains('hidden')
      };
    });
    assert(`${vp.name} - M3.5: Saat drawer dibuka kembali, popup validasi lama TIDAK muncul`, m3Reopen.modalHidden);

    // --- SKENARIO M4: Klik Tombol X Drawer (#btn-close-mobile-preview) saat modal aktif ---
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    await page.evaluate(() => {
      document.getElementById('btn-close-mobile-preview')?.click();
    });
    await page.waitForTimeout(300);

    const m4After = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      return {
        sheetClosed: sheet.classList.contains('translate-y-full'),
        modalHidden: root.classList.contains('hidden')
      };
    });
    assert(`${vp.name} - M4.1: Tombol X Drawer menutup drawer`, m4After.sheetClosed);
    assert(`${vp.name} - M4.2: Tombol X Drawer menutup popup aktif`, m4After.modalHidden);

    await context.close();
  }

  // =========================================================================
  // SUITE 2: DESKTOP VIEWPORTS (1366x768 & 1024x768)
  // =========================================================================
  console.log('\n======================================================================');
  console.log('SUITE 2: PENGUJIAN DESKTOP (1366x768 & 1024x768)');
  console.log('======================================================================');

  for (const vp of desktopViewports) {
    console.log(`\n--- PENGUJIAN PADA VIEWPORT ${vp.name} ---`);
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    page.on('pageerror', err => errors.push(`[${vp.name}] ${err.message}`));

    // --- SKENARIO D1: Popup Keranjang -> Klik Form Admin di Luar Sidebar ---
    await setupStep2Valid(page, false);

    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    const d1Before = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root');
      return {
        isOpen: !root.classList.contains('hidden'),
        text: root.innerText
      };
    });
    assert(`${vp.name} - D1.1: Desktop Popup Keranjang terbuka`, d1Before.isOpen && d1Before.text.includes('Simulasi Berhasil'));

    // Klik di area form admin di luar sidebar
    const clickX = Math.floor(vp.width / 3);
    const clickY = 300;
    await page.mouse.click(clickX, clickY);
    await page.waitForTimeout(200);

    const d1After = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root');
      const sb = document.getElementById('desktop-preview-sidebar');
      return {
        modalHidden: root.classList.contains('hidden'),
        sidebarOpen: !sb.classList.contains('translate-x-full'),
        activeElementTag: document.activeElement?.tagName
      };
    });
    assert(`${vp.name} - D1.2: Popup Keranjang tertutup setelah klik form admin`, d1After.modalHidden);
    assert(`${vp.name} - D1.3: Sidebar Preview Desktop TETAP TERBUKA`, d1After.sidebarOpen);

    // --- SKENARIO D2: Popup Pembelian -> Klik Form Admin di Luar Sidebar ---
    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar .btn-preview-buy-now')?.click();
    });
    await page.waitForTimeout(200);

    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar #btn-shopee-drawer-confirm')?.click();
    });
    await page.waitForTimeout(200);

    const d2Before = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root');
      return {
        isOpen: !root.classList.contains('hidden'),
        text: root.innerText
      };
    });
    assert(`${vp.name} - D2.1: Desktop Popup Pembelian terbuka`, d2Before.isOpen && d2Before.text.includes('Simulasi Pembelian Berhasil'));

    // Klik di area form admin di luar sidebar
    await page.mouse.click(clickX, clickY);
    await page.waitForTimeout(200);

    const d2After = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root');
      const sb = document.getElementById('desktop-preview-sidebar');
      return {
        modalHidden: root.classList.contains('hidden'),
        sidebarOpen: !sb.classList.contains('translate-x-full')
      };
    });
    assert(`${vp.name} - D2.2: Popup Pembelian tertutup setelah klik form admin`, d2After.modalHidden);
    assert(`${vp.name} - D2.3: Sidebar Desktop TETAP TERBUKA`, d2After.sidebarOpen);

    // --- SKENARIO D3: Popup Validasi -> Klik Form Admin di Luar Sidebar ---
    await page.evaluate(() => {
      ProductForm.showPreviewTestModeAlert({
        title: 'Data Produk Belum Lengkap',
        missingItems: ['Harga Jual'],
        targetEl: document.getElementById('input-single-price') || document.querySelector('.input-price')
      });
    });
    await page.waitForTimeout(200);

    const d3Before = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root');
      return {
        isOpen: !root.classList.contains('hidden'),
        text: root.innerText
      };
    });
    assert(`${vp.name} - D3.1: Desktop Popup Validasi terbuka`, d3Before.isOpen && d3Before.text.includes('Data Produk Belum Lengkap'));

    // Klik di area form admin di luar sidebar
    await page.mouse.click(clickX, clickY);
    await page.waitForTimeout(200);

    const d3After = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root');
      const sb = document.getElementById('desktop-preview-sidebar');
      return {
        modalHidden: root.classList.contains('hidden'),
        sidebarOpen: !sb.classList.contains('translate-x-full')
      };
    });
    assert(`${vp.name} - D3.2: Popup Validasi tertutup setelah klik form admin`, d3After.modalHidden);
    assert(`${vp.name} - D3.3: Sidebar Desktop TETAP TERBUKA`, d3After.sidebarOpen);

    // --- SKENARIO D4: Tutup Sidebar via Tombol Toggle (#btn-toggle-preview-sidebar) saat modal aktif ---
    // Buka popup keranjang
    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    // Klik tombol ciutkan sidebar (#btn-toggle-preview-sidebar)
    await page.evaluate(() => {
      document.getElementById('btn-toggle-preview-sidebar')?.click();
    });
    await page.waitForTimeout(300);

    const d4After = await page.evaluate(() => {
      const sb = document.getElementById('desktop-preview-sidebar');
      const root = document.getElementById('preview-scoped-modal-root');
      return {
        sidebarClosed: sb.classList.contains('translate-x-full'),
        modalHidden: root.classList.contains('hidden'),
        tabState: ProductForm.getPreviewTestState ? ProductForm.getPreviewTestState().sidebarTab : 'test'
      };
    });
    assert(`${vp.name} - D4.1: Sidebar Desktop menciut saat toggle diklik`, d4After.sidebarClosed);
    assert(`${vp.name} - D4.2: Popup tertutup bersih saat sidebar menciut`, d4After.modalHidden);

    // Buka kembali sidebar via dock toggle button (#btn-dock-toggle-preview)
    await page.evaluate(() => {
      document.getElementById('btn-dock-toggle-preview')?.click();
    });
    await page.waitForTimeout(300);

    const d4Reopen = await page.evaluate(() => {
      const sb = document.getElementById('desktop-preview-sidebar');
      const root = document.getElementById('preview-scoped-modal-root');
      return {
        sidebarOpen: !sb.classList.contains('translate-x-full'),
        modalHidden: root.classList.contains('hidden'),
        isStillInTestMode: ProductForm.getPreviewTestState ? (ProductForm.getPreviewTestState().sidebarTab === 'test') : true
      };
    });
    assert(`${vp.name} - D4.3: Sidebar dibuka kembali`, d4Reopen.sidebarOpen);
    assert(`${vp.name} - D4.4: Popup lama TIDAK muncul setelah sidebar dibuka kembali`, d4Reopen.modalHidden);
    assert(`${vp.name} - D4.5: Status Uji Coba TIDAK ter-reset saat sidebar dibuka kembali`, d4Reopen.isStillInTestMode);

    await context.close();
  }

  // =========================================================================
  // SUITE 3: PENGUJIAN REGRESI (BACKDROP, X, OK/MENGERTI, DRAWER SHOPEE)
  // =========================================================================
  console.log('\n======================================================================');
  console.log('SUITE 3: PENGUJIAN REGRESI PERILAKU EXISTING');
  console.log('======================================================================');

  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', err => errors.push(`[Regression] ${err.message}`));

    await setupStep2Valid(page, true);

    // Regresi 1: Klik backdrop modal (root.onclick) hanya menutup modal, TIDAK menutup Drawer Preview
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      root.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    });
    await page.waitForTimeout(200);

    const r1 = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      return {
        modalHidden: root.classList.contains('hidden'),
        sheetOpen: !sheet.classList.contains('translate-y-full')
      };
    });
    assert('R1: Klik backdrop modal hanya menutup modal & mempertahankan Drawer Preview tetap terbuka', r1.modalHidden && r1.sheetOpen);

    // Regresi 2: Tombol Tutup / X modal hanya menutup modal, TIDAK menutup Drawer Preview
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      root.querySelector('.btn-close-sim-modal')?.click();
    });
    await page.waitForTimeout(200);

    const r2 = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      return {
        modalHidden: root.classList.contains('hidden'),
        sheetOpen: !sheet.classList.contains('translate-y-full')
      };
    });
    assert('R2: Tombol Tutup/X modal hanya menutup modal & mempertahankan Drawer Preview', r2.modalHidden && r2.sheetOpen);

    // Regresi 3: Tombol OK/Mengerti pada validasi menutup popup dan drawer, lalu mengarahkan fokus ke input invalid (Task 2.8C & 2.8D)
    await page.evaluate(() => {
      ProductForm.showPreviewTestModeAlert({
        title: 'Data Produk Belum Lengkap',
        missingItems: ['Nama Produk'],
        targetEl: document.getElementById('step2-input-name') || document.getElementById('input-prod-name')
      });
    });
    await page.waitForTimeout(200);

    await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      root.querySelector('.btn-confirm-validation-ok')?.click();
    });
    await page.waitForTimeout(500); // delay 320ms for settle

    const r3 = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const activeEl = document.activeElement;
      return {
        modalHidden: root.classList.contains('hidden'),
        sheetClosed: sheet.classList.contains('translate-y-full'),
        activeIsInput: activeEl?.tagName === 'INPUT' || activeEl?.id?.includes('name') || activeEl?.classList?.contains('input-name')
      };
    });
    assert('R3.1: OK/Mengerti menutup modal validasi', r3.modalHidden);
    assert('R3.2: OK/Mengerti menutup mobile preview sheet', r3.sheetClosed);
    assert('R3.3: OK/Mengerti tetap menjalankan navigasi dan fokus ke field invalid (Task 2.8C/2.8D)', r3.activeIsInput);

    // Regresi 4: Drawer variasi Shopee tetap terbuka ketika hanya modal simulasi yang ditutup
    await page.evaluate(() => {
      ProductForm.openMobilePreview();
      document.getElementById('btn-preview-mode-test-mob')?.click();
    });
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-buy-now')?.click();
    });
    await page.waitForTimeout(200);

    // Konfirmasi pembelian -> modal simulasi muncul
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet #btn-shopee-drawer-confirm')?.click();
    });
    await page.waitForTimeout(200);

    // Tutup modal simulasi via tombol X modal
    await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      root.querySelector('.btn-close-sim-modal')?.click();
    });
    await page.waitForTimeout(200);

    const r4 = await page.evaluate(() => {
      const root = document.getElementById('preview-scoped-modal-root-mob');
      const shopeeDrawer = document.querySelector('#mobile-preview-sheet .mini-pdp-drawer-root');
      return {
        modalHidden: root.classList.contains('hidden'),
        shopeeDrawerVisible: shopeeDrawer && !shopeeDrawer.classList.contains('hidden')
      };
    });
    assert('R4: Drawer variasi Shopee tetap terbuka saat modal simulasi ditutup via tombol modal', r4.modalHidden && r4.shopeeDrawerVisible);

    await context.close();
  }

  await browser.close();

  console.log('\n======================================================================');
  console.log(`HASIL AKHIR PENGUJIAN: ${passCount} PASS, ${failCount} FAIL`);
  if (errors.length > 0) {
    console.error(`Terdapat ${errors.length} Console Errors:`, errors);
  } else {
    console.log('Console Errors: 0');
  }
  console.log('======================================================================');

  if (failCount > 0 || errors.length > 0) {
    process.exit(1);
  }
})();
