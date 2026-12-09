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
    { name: 'Desktop 1366px', width: 1366, height: 768, isMobile: false },
    { name: 'Desktop 1024px', width: 1024, height: 768, isMobile: false },
    { name: 'Mobile 390px', width: 390, height: 844, isMobile: true },
    { name: 'Mobile 375px', width: 375, height: 667, isMobile: true }
  ];

  for (const vp of viewports) {
    console.log(`\n==================================================`);
    console.log(`TESTING VIEWPORT: ${vp.name} (${vp.width}x${vp.height})`);
    console.log(`==================================================`);

    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile
    });
    const page = await context.newPage();

    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(600);

    // 1. Setup Admin App, Load Valid Product, Navigasi ke Step 2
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

    // Jika mobile, buka bottom sheet preview
    if (vp.isMobile) {
      await page.evaluate(() => {
        if (window.ProductForm && ProductForm.openMobilePreview) {
          ProductForm.openMobilePreview();
        }
      });
      await page.waitForTimeout(400);
    }

    // ----------------------------------------------------
    // TEST 1: POPUP VALIDASI DATA PRODUK (DATA BELUM LENGKAP)
    // ----------------------------------------------------
    console.log(`\n--- Test 1: Popup Validasi Data Produk (${vp.name}) ---`);

    // Rusak data nama produk & harga jual agar validasi Uji Coba menolak
    await page.evaluate(() => {
      const nameInp = document.getElementById('input-prod-name');
      if (nameInp) {
        nameInp.value = '';
        nameInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const priceInp = document.getElementById('input-single-price');
      if (priceInp) {
        priceInp.value = '';
        priceInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(300);

    // Klik tombol "Uji Coba" di header preview
    const alertResult = await page.evaluate((isMobile) => {
      const testBtnId = isMobile ? 'btn-preview-mode-test-mob' : 'btn-preview-mode-test';
      const testBtn = document.getElementById(testBtnId);
      if (testBtn) testBtn.click();

      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      if (!root || root.classList.contains('hidden')) {
        return { isVisible: false };
      }

      const modalBox = root.querySelector('.animate-modal-pop');
      const titleEl = root.querySelector('h3');
      const helperEl = root.querySelector('p.text-slate-500');
      const listContainer = root.querySelector('.bg-amber-50\\/90, [class*="bg-amber-50"]');
      const listItems = Array.from(root.querySelectorAll('ul li')).map(li => li.textContent.trim());
      const okBtn = root.querySelector('.btn-confirm-validation-ok');

      const modalCs = modalBox ? window.getComputedStyle(modalBox) : null;
      const titleCs = titleEl ? window.getComputedStyle(titleEl) : null;
      const okBtnCs = okBtn ? window.getComputedStyle(okBtn) : null;
      const rect = modalBox ? modalBox.getBoundingClientRect() : null;

      return {
        isVisible: true,
        titleText: titleEl ? titleEl.textContent.trim() : '',
        titleFontSize: titleCs ? titleCs.fontSize : '',
        titleFontWeight: titleCs ? titleCs.fontWeight : '',
        hasOldHelper: !!helperEl,
        hasListContainer: !!listContainer,
        listItemsCount: listItems.length,
        modalBorderRadius: modalCs ? modalCs.borderRadius : '',
        okBtnBorderRadius: okBtnCs ? okBtnCs.borderRadius : '',
        rect: rect ? { width: rect.width, height: rect.height, top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right } : null,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight
      };
    }, vp.isMobile);

    assert(alertResult.isVisible, `Modal validasi muncul saat data produk belum lengkap`);
    assert(alertResult.titleText === 'Data Produk Belum Lengkap', `Judul modal validasi persis 'Data Produk Belum Lengkap' (Aktual: "${alertResult.titleText}")`);
    assert(parseFloat(alertResult.titleFontSize) <= 12, `Ukuran font judul validasi <= 12px / 11px (Aktual: ${alertResult.titleFontSize})`);
    assert(parseInt(alertResult.titleFontWeight) >= 600, `Ketebalan judul validasi bold (Aktual: ${alertResult.titleFontWeight})`);
    assert(!alertResult.hasOldHelper, `Teks helper lama 'Lengkapi data berikut...' berhasil dihapus dan tidak ditemukan`);
    assert(alertResult.hasListContainer && alertResult.listItemsCount > 0, `Daftar field yang belum lengkap tetap tampil (${alertResult.listItemsCount} item)`);
    assert(alertResult.modalBorderRadius === '8px', `Border radius modal validasi adalah 8px / rounded-lg (Aktual: ${alertResult.modalBorderRadius})`);
    assert(alertResult.okBtnBorderRadius === '8px', `Border radius tombol OK adalah 8px / rounded-lg (Aktual: ${alertResult.okBtnBorderRadius})`);

    // Uji responsivitas & batas viewport modal validasi
    if (alertResult.rect) {
      assert(alertResult.rect.left >= 0 && alertResult.rect.right <= alertResult.viewportWidth, `Modal validasi tidak overflow horizontal (${alertResult.rect.width}px di viewport ${alertResult.viewportWidth}px)`);
      assert(alertResult.rect.top >= 0 && alertResult.rect.bottom <= alertResult.viewportHeight, `Modal validasi tidak overflow vertikal (${alertResult.rect.height}px di viewport ${alertResult.viewportHeight}px)`);
    }

    // Uji tombol OK/Mengerti
    const okCloseResult = await page.evaluate((isMobile) => {
      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      const okBtn = root ? root.querySelector('.btn-confirm-validation-ok') : null;
      if (okBtn) okBtn.click();
      return {
        isHidden: root ? root.classList.contains('hidden') : true
      };
    }, vp.isMobile);
    assert(okCloseResult.isHidden, `Tombol OK / Mengerti berhasil menutup modal validasi`);

    // ----------------------------------------------------
    // KEMBALIKAN DATA LENGKAP & VALID UNTUK PENGUJIAN SIMULASI
    // ----------------------------------------------------
    await page.evaluate(() => {
      const nameInp = document.getElementById('input-prod-name');
      if (nameInp) {
        nameInp.value = 'Spanduk Banner Fleksi Outdoor High-Res';
        nameInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const priceInp = document.getElementById('input-single-price');
      if (priceInp) {
        priceInp.value = '25000';
        priceInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const stockInp = document.getElementById('input-stock-qty');
      if (stockInp) {
        stockInp.value = '100';
        stockInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const maxOrderInp = document.getElementById('input-normal-max-order');
      if (maxOrderInp) {
        maxOrderInp.value = '10';
        maxOrderInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(400);

    // Aktifkan mode Uji Coba di Step 2
    await page.evaluate((isMobile) => {
      const testBtnId = isMobile ? 'btn-preview-mode-test-mob' : 'btn-preview-mode-test';
      const testBtn = document.getElementById(testBtnId);
      if (testBtn) testBtn.click();
    }, vp.isMobile);
    await page.waitForTimeout(400);

    // ----------------------------------------------------
    // TEST 2: POPUP SIMULASI TAMBAH KE KERANJANG
    // ----------------------------------------------------
    console.log(`\n--- Test 2: Popup Simulasi Tambah ke Keranjang (${vp.name}) ---`);
    const cartResult = await page.evaluate((isMobile) => {
      const containerSelector = isMobile ? '#mobile-card-preview-container' : '#card-live-preview-box, #product-card-preview-container';
      const container = document.querySelector(containerSelector);
      const addCartBtn = container ? container.querySelector('.btn-preview-add-cart') : document.querySelector('.btn-preview-add-cart');
      if (addCartBtn) addCartBtn.click();

      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      if (!root || root.classList.contains('hidden')) {
        return { isVisible: false };
      }

      const modalBox = root.querySelector('.animate-modal-pop');
      const titleEl = root.querySelector('h3');
      const descEl = root.querySelector('p.text-slate-500');
      const closeBtn = root.querySelector('.btn-close-sim-modal:not(.absolute)');
      const closeIconBtn = root.querySelector('.btn-close-sim-modal.absolute');

      const modalCs = modalBox ? window.getComputedStyle(modalBox) : null;
      const closeBtnCs = closeBtn ? window.getComputedStyle(closeBtn) : null;
      const rect = modalBox ? modalBox.getBoundingClientRect() : null;

      return {
        isVisible: true,
        titleText: titleEl ? titleEl.textContent.trim() : '',
        descText: descEl ? descEl.textContent.trim() : '',
        modalBorderRadius: modalCs ? modalCs.borderRadius : '',
        closeBtnBorderRadius: closeBtnCs ? closeBtnCs.borderRadius : '',
        hasCloseIconBtn: !!closeIconBtn,
        rect: rect ? { width: rect.width, height: rect.height, top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right } : null,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight
      };
    }, vp.isMobile);

    assert(cartResult.isVisible, `Modal simulasi keranjang muncul saat tombol Add to Cart ditekan`);
    assert(cartResult.titleText === 'Simulasi Berhasil', `Judul modal keranjang persis 'Simulasi Berhasil' (Aktual: "${cartResult.titleText}")`);
    assert(cartResult.descText === 'Produk Dimasukkan ke keranjang', `Deskripsi modal keranjang persis 'Produk Dimasukkan ke keranjang' (Aktual: "${cartResult.descText}")`);
    assert(cartResult.modalBorderRadius === '12px', `Border radius modal keranjang adalah 12px / rounded-xl (Aktual: ${cartResult.modalBorderRadius})`);
    assert(cartResult.closeBtnBorderRadius === '8px', `Border radius tombol Tutup adalah 8px / rounded-lg (Aktual: ${cartResult.closeBtnBorderRadius})`);

    // Uji responsivitas & batas viewport modal keranjang
    if (cartResult.rect) {
      assert(cartResult.rect.left >= 0 && cartResult.rect.right <= cartResult.viewportWidth, `Modal keranjang tidak overflow horizontal (${cartResult.rect.width}px di viewport ${cartResult.viewportWidth}px)`);
      assert(cartResult.rect.top >= 0 && cartResult.rect.bottom <= cartResult.viewportHeight, `Modal keranjang tidak overflow vertikal (${cartResult.rect.height}px di viewport ${cartResult.viewportHeight}px)`);
    }

    // Uji tombol Tutup modal keranjang
    const cartCloseResult = await page.evaluate((isMobile) => {
      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      const closeBtn = root ? root.querySelector('.btn-close-sim-modal:not(.absolute)') : null;
      if (closeBtn) closeBtn.click();
      return {
        isHidden: root ? root.classList.contains('hidden') : true
      };
    }, vp.isMobile);
    assert(cartCloseResult.isHidden, `Tombol Tutup berhasil menutup modal simulasi keranjang`);

    // ----------------------------------------------------
    // TEST 3: POPUP SIMULASI PEMBELIAN BERHASIL
    // ----------------------------------------------------
    console.log(`\n--- Test 3: Popup Simulasi Pembelian Berhasil (${vp.name}) ---`);

    // 1. Klik Beli Sekarang di kartu preview untuk membuka Drawer
    await page.evaluate((isMobile) => {
      const containerSelector = isMobile ? '#mobile-card-preview-container' : '#card-live-preview-box, #product-card-preview-container';
      const container = document.querySelector(containerSelector);
      const buyBtn = container ? container.querySelector('.btn-preview-buy-now') : document.querySelector('.btn-preview-buy-now');
      if (buyBtn) buyBtn.click();
    }, vp.isMobile);
    await page.waitForTimeout(400);

    // 2. Klik konfirmasi di dalam drawer
    const buyResult = await page.evaluate((isMobile) => {
      const containerSelector = isMobile ? '#mobile-card-preview-container' : '#card-live-preview-box, #product-card-preview-container';
      const container = document.querySelector(containerSelector);
      const drawerSubmitBtn = container ? container.querySelector('.mini-pdp-drawer-root .btn-shopee-submit') : document.querySelector('.mini-pdp-drawer-root .btn-shopee-submit');
      if (drawerSubmitBtn) drawerSubmitBtn.click();

      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      if (!root || root.classList.contains('hidden')) {
        return { isVisible: false };
      }

      const modalBox = root.querySelector('.animate-modal-pop');
      const titleEl = root.querySelector('h3');
      const descEl = root.querySelector('p.text-slate-500');
      const closeBtn = root.querySelector('.btn-close-sim-modal:not(.absolute)');

      const modalCs = modalBox ? window.getComputedStyle(modalBox) : null;
      const closeBtnCs = closeBtn ? window.getComputedStyle(closeBtn) : null;
      const rect = modalBox ? modalBox.getBoundingClientRect() : null;

      // Periksa drawer di belakangnya tetap berstatus terbuka
      const drawerRoot = container ? container.querySelector('.mini-pdp-drawer-root') : document.querySelector('.mini-pdp-drawer-root');
      const isDrawerOpen = drawerRoot && !drawerRoot.classList.contains('hidden');

      return {
        isVisible: true,
        titleText: titleEl ? titleEl.textContent.trim() : '',
        hasDesc: !!descEl,
        modalBorderRadius: modalCs ? modalCs.borderRadius : '',
        closeBtnBorderRadius: closeBtnCs ? closeBtnCs.borderRadius : '',
        isDrawerStillOpen: isDrawerOpen,
        rect: rect ? { width: rect.width, height: rect.height, top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right } : null,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight
      };
    }, vp.isMobile);

    assert(buyResult.isVisible, `Modal simulasi pembelian muncul saat konfirmasi Beli Sekarang di dalam drawer ditekan`);
    assert(buyResult.titleText === 'Simulasi Pembelian Berhasil', `Judul modal pembelian persis 'Simulasi Pembelian Berhasil' (Aktual: "${buyResult.titleText}")`);
    assert(!buyResult.hasDesc, `Deskripsi modal pembelian bersih / kosong (tidak ada teks pesan berulang)`);
    assert(buyResult.modalBorderRadius === '12px', `Border radius modal pembelian adalah 12px / rounded-xl (Aktual: ${buyResult.modalBorderRadius})`);
    assert(buyResult.closeBtnBorderRadius === '8px', `Border radius tombol Tutup adalah 8px / rounded-lg (Aktual: ${buyResult.closeBtnBorderRadius})`);
    assert(buyResult.isDrawerStillOpen, `Drawer variasi di lapisan bawah tetap terbuka saat modal pembelian tampil`);

    // Uji responsivitas & batas viewport modal pembelian
    if (buyResult.rect) {
      assert(buyResult.rect.left >= 0 && buyResult.rect.right <= buyResult.viewportWidth, `Modal pembelian tidak overflow horizontal (${buyResult.rect.width}px di viewport ${buyResult.viewportWidth}px)`);
      assert(buyResult.rect.top >= 0 && buyResult.rect.bottom <= buyResult.viewportHeight, `Modal pembelian tidak overflow vertikal (${buyResult.rect.height}px di viewport ${buyResult.viewportHeight}px)`);
    }

    // Uji tombol Tutup pada modal pembelian
    const buyCloseResult = await page.evaluate((isMobile) => {
      const rootId = isMobile ? 'preview-scoped-modal-root-mob' : 'preview-scoped-modal-root';
      const root = document.getElementById(rootId);
      const closeBtn = root ? root.querySelector('.btn-close-sim-modal:not(.absolute)') : null;
      if (closeBtn) closeBtn.click();

      const containerSelector = isMobile ? '#mobile-card-preview-container' : '#card-live-preview-box, #product-card-preview-container';
      const container = document.querySelector(containerSelector);
      const drawerRoot = container ? container.querySelector('.mini-pdp-drawer-root') : document.querySelector('.mini-pdp-drawer-root');
      const isDrawerOpen = drawerRoot && !drawerRoot.classList.contains('hidden');

      return {
        isModalHidden: root ? root.classList.contains('hidden') : true,
        isDrawerOpen: isDrawerOpen
      };
    }, vp.isMobile);

    assert(buyCloseResult.isModalHidden, `Tombol Tutup berhasil menutup modal simulasi pembelian`);
    assert(buyCloseResult.isDrawerOpen, `Drawer variasi tetap terbuka setelah modal simulasi pembelian ditutup`);

    // Periksa console errors
    assert(consoleErrors.length === 0, `Tidak ada JavaScript console error pada viewport ${vp.name} (Error: ${consoleErrors.join(', ') || 'none'})`);

    await context.close();
  }

  await browser.close();

  console.log(`\n==================================================`);
  console.log(`FINAL RESULT: ${passed} PASS, ${failed} FAIL`);
  if (failed > 0) {
    console.error(`Failed assertions:\n - ${errors.join('\n - ')}`);
    process.exit(1);
  } else {
    console.log(`ALL EXHAUSTIVE BROWSER TESTS PASSED!`);
    process.exit(0);
  }
})();
