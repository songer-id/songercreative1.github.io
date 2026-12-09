const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  console.log('======================================================================');
  console.log('AUDIT MOBILE (390x844)');
  console.log('======================================================================');
  {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();
    const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(600);

    // Setup valid single product in Step 2
    async function setupSingleValid() {
      await page.evaluate(() => {
        const login = document.getElementById('admin-login-screen');
        if (login) login.classList.add('hidden');
        const app = document.getElementById('admin-app');
        if (app) app.classList.remove('hidden');

        const prods = window.DB ? DB.getProducts() : [];
        AdminApp.navigate('edit-product', prods[0].id);

        const p = ProductForm.getPrimaryState();
        p.name = 'Produk Uji Coba Asli Songer';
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
      await page.waitForTimeout(600);

      // Open mobile preview & activate Uji Coba
      await page.evaluate(() => {
        ProductForm.openMobilePreview();
      });
      await page.waitForTimeout(300);
      await page.evaluate(() => {
        document.getElementById('btn-preview-mode-test-mob')?.click();
      });
      await page.waitForTimeout(300);
    }

    // --- Scenario A.1: Mobile - Popup Keranjang Aktif, lalu ketuk area luar Drawer Preview (mobile-preview-backdrop) ---
    console.log('\n--- Scenario A.1: Mobile - Popup Keranjang Aktif -> Ketuk Backdrop Drawer Preview ---');
    await setupSingleValid();

    // Klik tombol tambah keranjang di mobile preview
    await page.evaluate(() => {
      const btnCart = document.querySelector('#mobile-preview-sheet .btn-preview-add-cart');
      if (btnCart) btnCart.click();
    });
    await page.waitForTimeout(300);

    const cartModalBefore = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const backdrop = document.getElementById('mobile-preview-backdrop');
      return {
        rootMobVisible: !rootMob.classList.contains('hidden'),
        rootMobZIndex: window.getComputedStyle(rootMob).zIndex,
        sheetVisible: !sheet.classList.contains('translate-y-full'),
        sheetZIndex: window.getComputedStyle(sheet).zIndex,
        backdropVisible: !backdrop.classList.contains('hidden'),
        backdropZIndex: window.getComputedStyle(backdrop).zIndex,
        modalTitle: rootMob.querySelector('h3')?.textContent?.trim()
      };
    });
    console.log('Cart modal active state:', cartModalBefore);

    // Sekarang pengguna mengetuk backdrop Drawer Preview di koordinat (100, 50) yang ada di luar mobile-preview-sheet
    await page.mouse.click(100, 50);
    await page.waitForTimeout(400);

    const cartModalAfter = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const backdrop = document.getElementById('mobile-preview-backdrop');
      return {
        sheetClosed: sheet.classList.contains('translate-y-full'),
        backdropHidden: backdrop.classList.contains('hidden'),
        rootMobHidden: rootMob.classList.contains('hidden'),
        rootMobStyleDisplay: window.getComputedStyle(rootMob).display
      };
    });
    console.log('After tapping backdrop Drawer Preview:', cartModalAfter);

    // --- Scenario A.2: Mobile - Popup Pembelian Aktif -> Ketuk Backdrop Drawer Preview ---
    console.log('\n--- Scenario A.2: Mobile - Popup Pembelian Aktif -> Ketuk Backdrop Drawer Preview ---');
    await setupSingleValid();

    // Buka drawer checkout 'buy' lalu klik konfirmasi
    await page.evaluate(() => {
      const btnBuy = document.querySelector('#mobile-preview-sheet .btn-preview-buy-now');
      if (btnBuy) btnBuy.click();
    });
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      const confirmBtn = document.querySelector('#mobile-preview-sheet #btn-shopee-drawer-confirm');
      if (confirmBtn) confirmBtn.click();
    });
    await page.waitForTimeout(300);

    const buyModalBefore = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      return {
        rootMobVisible: !rootMob.classList.contains('hidden'),
        modalTitle: rootMob.querySelector('h3')?.textContent?.trim()
      };
    });
    console.log('Buy modal active state:', buyModalBefore);

    // Ketuk backdrop Drawer Preview di (100, 50)
    await page.mouse.click(100, 50);
    await page.waitForTimeout(400);

    const buyModalAfter = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const backdrop = document.getElementById('mobile-preview-backdrop');
      return {
        sheetClosed: sheet.classList.contains('translate-y-full'),
        backdropHidden: backdrop.classList.contains('hidden'),
        rootMobHidden: rootMob.classList.contains('hidden')
      };
    });
    console.log('After tapping backdrop Drawer Preview (Buy Modal):', buyModalAfter);

    // --- Scenario A.3: Mobile - Popup Validasi Uji Coba Aktif -> Ketuk Backdrop Drawer Preview ---
    console.log('\n--- Scenario A.3: Mobile - Popup Validasi Aktif -> Ketuk Backdrop Drawer Preview ---');
    // Setup invalid product (misal hapus harga)
    await page.evaluate(() => {
      ProductForm.getPrimaryState().price = null;
      document.getElementById('input-single-price').value = '';
      // Klik Uji Coba di header mobile preview
      document.getElementById('btn-preview-mode-test-mob')?.click();
    });
    await page.waitForTimeout(300);

    const valModalBefore = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      return {
        rootMobVisible: !rootMob.classList.contains('hidden'),
        modalTitle: rootMob.querySelector('h3')?.textContent?.trim()
      };
    });
    console.log('Validation modal active state:', valModalBefore);

    // Ketuk backdrop Drawer Preview di (100, 50)
    await page.mouse.click(100, 50);
    await page.waitForTimeout(400);

    const valModalAfter = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      const backdrop = document.getElementById('mobile-preview-backdrop');
      return {
        sheetClosed: sheet.classList.contains('translate-y-full'),
        backdropHidden: backdrop.classList.contains('hidden'),
        rootMobHidden: rootMob.classList.contains('hidden')
      };
    });
    console.log('After tapping backdrop Drawer Preview (Validation Modal):', valModalAfter);

    // --- Scenario A.4: Mobile - Ketuk Tombol X Modal vs Tombol Tutup vs Backdrop Modal ---
    console.log('\n--- Scenario A.4: Mobile - Ketuk Tombol Tutup / X vs Backdrop Modal ---');
    await setupSingleValid();
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    // Klik tombol 'Tutup' pada modal simulasi
    await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      const closeBtn = rootMob.querySelector('.btn-close-sim-modal');
      if (closeBtn) closeBtn.click();
    });
    await page.waitForTimeout(200);

    const afterModalCloseBtn = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      const sheet = document.getElementById('mobile-preview-sheet');
      return {
        rootMobHidden: rootMob.classList.contains('hidden'),
        sheetStillOpen: !sheet.classList.contains('translate-y-full')
      };
    });
    console.log('After clicking modal close button:', afterModalCloseBtn);

    // Buka lagi modal keranjang, lalu ketuk backdrop modal (area gelap di dalam card container tapi di luar modal pop-up box)
    await page.evaluate(() => {
      document.querySelector('#mobile-preview-sheet .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    const backdropClickRes = await page.evaluate(() => {
      const rootMob = document.getElementById('preview-scoped-modal-root-mob');
      // Trigger click on rootMob itself (e.target === rootMob)
      rootMob.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      const sheet = document.getElementById('mobile-preview-sheet');
      return {
        rootMobHidden: rootMob.classList.contains('hidden'),
        sheetStillOpen: !sheet.classList.contains('translate-y-full')
      };
    });
    console.log('After clicking modal backdrop directly:', backdropClickRes);

    await context.close();
  }

  console.log('\n====================================================');
  console.log('AUDIT DESKTOP (1366x768)');
  console.log('====================================================');
  {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 }
    });
    const page = await context.newPage();
    const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(600);

    // Setup valid single product in Step 2 Desktop
    async function setupDesktopValid() {
      await page.evaluate(() => {
        const login = document.getElementById('admin-login-screen');
        if (login) login.classList.add('hidden');
        const app = document.getElementById('admin-app');
        if (app) app.classList.remove('hidden');

        const prods = window.DB ? DB.getProducts() : [];
        AdminApp.navigate('edit-product', prods[0].id);

        const p = ProductForm.getPrimaryState();
        p.name = 'Produk Uji Coba Asli Songer';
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
      await page.waitForTimeout(600);

      await page.evaluate(() => {
        ProductForm.setSidebarState(true);
        document.getElementById('btn-preview-mode-test')?.click();
      });
      await page.waitForTimeout(300);
    }

    // --- Scenario B.1: Desktop - Popup Keranjang Aktif -> Klik area form luar Preview ---
    console.log('\n--- Scenario B.1: Desktop - Popup Keranjang Aktif -> Klik Form Area Luar Preview ---');
    await setupDesktopValid();

    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    const deskCartBefore = await page.evaluate(() => {
      const rootDesk = document.getElementById('preview-scoped-modal-root');
      const sidebar = document.getElementById('desktop-preview-sidebar');
      return {
        rootDeskVisible: !rootDesk.classList.contains('hidden'),
        rootDeskZIndex: window.getComputedStyle(rootDesk).zIndex,
        rootDeskRect: rootDesk.getBoundingClientRect(),
        sidebarRect: sidebar.getBoundingClientRect()
      };
    });
    console.log('Desktop Cart modal active info:', deskCartBefore);

    // Klik di area form di koordinat (400, 300) (di luar sidebar desktop yang lebarnya 320px di kanan: right 0, left ~1046)
    console.log('Clicking on form area at (400, 300)...');
    await page.mouse.click(400, 300);
    await page.waitForTimeout(300);

    const deskCartAfterFormClick = await page.evaluate(() => {
      const rootDesk = document.getElementById('preview-scoped-modal-root');
      const sidebar = document.getElementById('desktop-preview-sidebar');
      return {
        rootDeskHidden: rootDesk.classList.contains('hidden'),
        sidebarIsOpen: sidebar.classList.contains('translate-x-0')
      };
    });
    console.log('After clicking form area outside preview (Desktop Cart):', deskCartAfterFormClick);

    // --- Scenario B.2: Desktop - Popup Pembelian Aktif -> Klik Form Area Luar Preview ---
    console.log('\n--- Scenario B.2: Desktop - Popup Pembelian Aktif -> Klik Form Area Luar Preview ---');
    await setupDesktopValid();

    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar .btn-preview-buy-now')?.click();
    });
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar #btn-shopee-drawer-confirm')?.click();
    });
    await page.waitForTimeout(300);

    const deskBuyBefore = await page.evaluate(() => {
      const rootDesk = document.getElementById('preview-scoped-modal-root');
      return {
        rootDeskVisible: !rootDesk.classList.contains('hidden'),
        title: rootDesk.querySelector('h3')?.textContent?.trim()
      };
    });
    console.log('Desktop Buy modal active info:', deskBuyBefore);

    // Klik di area form di koordinat (400, 300)
    await page.mouse.click(400, 300);
    await page.waitForTimeout(300);

    const deskBuyAfterFormClick = await page.evaluate(() => {
      const rootDesk = document.getElementById('preview-scoped-modal-root');
      return {
        rootDeskHidden: rootDesk.classList.contains('hidden')
      };
    });
    console.log('After clicking form area outside preview (Desktop Buy):', deskBuyAfterFormClick);

    // --- Scenario B.3: Desktop - Popup Validasi Aktif -> Klik Form Area Luar Preview ---
    console.log('\n--- Scenario B.3: Desktop - Popup Validasi Aktif -> Klik Form Area Luar Preview ---');
    await page.evaluate(() => {
      ProductForm.getPrimaryState().price = null;
      document.getElementById('input-single-price').value = '';
      document.getElementById('btn-preview-mode-test')?.click();
    });
    await page.waitForTimeout(300);

    const deskValBefore = await page.evaluate(() => {
      const rootDesk = document.getElementById('preview-scoped-modal-root');
      return {
        rootDeskVisible: !rootDesk.classList.contains('hidden'),
        title: rootDesk.querySelector('h3')?.textContent?.trim()
      };
    });
    console.log('Desktop Validation modal active info:', deskValBefore);

    // Klik di area form di koordinat (400, 300)
    await page.mouse.click(400, 300);
    await page.waitForTimeout(300);

    const deskValAfterFormClick = await page.evaluate(() => {
      const rootDesk = document.getElementById('preview-scoped-modal-root');
      return {
        rootDeskHidden: rootDesk.classList.contains('hidden')
      };
    });
    console.log('After clicking form area outside preview (Desktop Validation):', deskValAfterFormClick);

    // --- Scenario B.4: Desktop - Menutup Sidebar Preview via Tombol Toggle (#btn-toggle-preview-sidebar / #btn-dock-toggle-preview) ---
    console.log('\n--- Scenario B.4: Desktop - Tutup Sidebar Preview via Toggle saat Modal Aktif ---');
    await setupDesktopValid();
    await page.evaluate(() => {
      document.querySelector('#desktop-preview-sidebar .btn-preview-add-cart')?.click();
    });
    await page.waitForTimeout(200);

    // Klik tombol toggle close sidebar (#btn-toggle-preview-sidebar)
    await page.evaluate(() => {
      document.getElementById('btn-toggle-preview-sidebar')?.click();
    });
    await page.waitForTimeout(300);

    const deskCloseSidebarRes = await page.evaluate(() => {
      const rootDesk = document.getElementById('preview-scoped-modal-root');
      const sidebar = document.getElementById('desktop-preview-sidebar');
      return {
        sidebarClosed: sidebar.classList.contains('translate-x-full'),
        rootDeskHidden: rootDesk.classList.contains('hidden')
      };
    });
    console.log('After closing desktop sidebar via toggle:', deskCloseSidebarRes);

    await context.close();
  }

  await browser.close();
})();
