const path = require('path');
const fs = require('fs');
const { chromium, expect } = require('@playwright/test');
const { TEST_TENANT, injectDeterministicStorage } = require('../tests/fixtures/test-data');

const localAppData = process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE || '', 'AppData', 'Local');
const localChromePath = path.join(localAppData, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(localChromePath) ? localChromePath : undefined
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  try {
    await injectDeterministicStorage(page, { authenticated: true });
    await page.goto('http://localhost:3000/admin.html');

    const loginScreen = page.locator('#admin-login-screen');
    if (await loginScreen.isVisible()) {
      await page.locator('#login-store-id').fill(TEST_TENANT.store_slug);
      await page.locator('#login-username').fill('admin');
      await page.locator('#login-password').fill('admin123');
      await page.locator('#btn-submit-login').click();
      await page.waitForSelector('#admin-login-screen', { state: 'hidden' });
    }

    await page.waitForSelector('#admin-main-viewport');

    await page.evaluate(() => {
      AdminApp.navigate('create-product');
    });
    await page.waitForSelector('#step-pane-1');

    await page.locator('label:has-text("Fisik")').first().click();
    await page.locator('label:has-text("Kartu Klasik")').first().click();

    const DUMMY_PNG_BUFFER = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    await page.locator('#input-prod-image').setInputFiles({
      name: 'test-item.png',
      mimeType: 'image/png',
      buffer: DUMMY_PNG_BUFFER
    });

    await page.locator('#input-prod-name').fill('Produk Uji Coba Multi Viewport');

    // Uncheck toggle custom labels
    await page.evaluate(() => {
      const toggle = document.getElementById('toggle-enable-custom-labels');
      if (toggle && toggle.checked) toggle.click();
      const p = ProductForm.getPrimaryState();
      p.show_badge = false;
      p.has_custom_labels = false;
    });

    const btnNext = page.locator('#btn-step-1-next');
    await btnNext.click();
    await page.waitForSelector('#step-pane-2', { timeout: 5000 });
    console.log('Step pane 2 successfully loaded!');

    // Pilih kategori & subkategori
    await page.locator('#btn-step2-cat-trigger').click();
    await page.locator('.cat-option-item').first().click();
    await page.locator('#btn-step2-subcat-trigger').click();
    await page.locator('#opt-step2-subcat-none').click();
    console.log('Category & Subcat selected');

    // Isi data penjualan lengkap agar canActivateTestMode() lolos
    await page.locator('#input-single-price').fill('50000');
    await page.locator('#input-single-cost').fill('30000');
    await page.locator('#input-stock-qty').fill('50');
    await page.locator('#input-normal-max-order').fill('10');
    await page.locator('#input-package-weight').fill('200');
    await page.locator('input[name="courier_checkbox"][value="pickup"]').check();

    await page.evaluate(() => {
      const descEl = document.getElementById('input-prod-desc');
      if (descEl) descEl.value = '<p>Deskripsi produk lengkap.</p>';
      const p = ProductForm.getPrimaryState();
      p.description = '<p>Deskripsi produk lengkap.</p>';
    });

    // Cek canActivateTestMode
    const check = await page.evaluate(() => {
      return canActivateTestMode();
    });
    console.log('canActivateTestMode check:', check);

    // Buka Mobile Preview via FAB
    const fab = page.locator('#btn-fab-live-preview');
    await fab.click();
    console.log('FAB clicked');

    const sheet = page.locator('#mobile-preview-sheet');

    // Klik tab mode test
    const testModeTab = page.locator('#btn-preview-mode-test-mob');
    await testModeTab.click();
    console.log('Test mode tab clicked');

    // Cek buy button
    const buyBtn = sheet.locator('.btn-preview-buy-now').first();
    console.log('Buy button visible:', await buyBtn.isVisible());
    await buyBtn.click();
    console.log('Buy button clicked');

    const shopeeDrawerRoot = sheet.locator('.mini-pdp-drawer-root').first();
    await expect(shopeeDrawerRoot).toBeVisible();
    console.log('Shopee drawer root is visible');

    // Skenario 10: Klik di dalam drawer sheet tidak menutup
    const shopeeSheet = sheet.locator('.mini-pdp-drawer-sheet').first();
    await shopeeSheet.click();
    await expect(shopeeDrawerRoot).toBeVisible();
    console.log('Shopee sheet clicked inside, still visible');

    // Skenario 6: Klik di luar drawer sheet (misal header preview) menutup nested drawer saja
    await page.locator('#mobile-preview-header').click();
    await expect(shopeeDrawerRoot).toBeHidden();
    console.log('Header clicked, Shopee drawer successfully closed!');
    expect(await sheet.getAttribute('class')).not.toContain('translate-y-full');
    console.log('Mobile sheet still open');

    // Skenario 9: Drawer Keranjang
    await page.evaluate(() => {
      ProductForm.openShopeeCheckoutDrawer('cart');
    });
    await expect(shopeeDrawerRoot).toBeVisible();
    console.log('Cart drawer opened via openShopeeCheckoutDrawer');

    // Klik di dalam drawer keranjang tidak menutup
    await shopeeSheet.click();
    await expect(shopeeDrawerRoot).toBeVisible();
    console.log('Cart drawer clicked inside, still visible');

    // Klik di luar drawer keranjang menutup nested drawer saja
    await page.locator('#mobile-preview-header').click();
    await expect(shopeeDrawerRoot).toBeHidden();
    console.log('Header clicked, cart drawer successfully closed!');
    expect(await sheet.getAttribute('class')).not.toContain('translate-y-full');

    // Buka modal spesifikasi
    const specTrigger = sheet.locator('.btn-open-spec-drawer').first();
    if (await specTrigger.isVisible()) {
      await specTrigger.click();
      console.log('specTrigger clicked');
      const modalRootMob = page.locator('#preview-scoped-modal-root-mob');
      await expect(modalRootMob).toBeVisible();

      const specSheet = modalRootMob.locator('.spec-drawer-sheet');
      await specSheet.click();
      await expect(modalRootMob).toBeVisible();
      console.log('specSheet clicked inside, still visible');

      const okBtn = modalRootMob.locator('.btn-close-spec-drawer').first();
      await okBtn.click();
      await expect(modalRootMob).toBeHidden();
      console.log('Spec okBtn clicked, modalRootMob hidden');
      expect(await sheet.getAttribute('class')).not.toContain('translate-y-full');
    }

    // Modal simulasi konfirmasi pembelian
    await page.evaluate(() => {
      ProductForm.showBuySimulationConfirmModal();
    });
    const modalRootMob = page.locator('#preview-scoped-modal-root-mob');
    await expect(modalRootMob).toBeVisible();
    console.log('Buy sim modal visible');

    const modalCard = modalRootMob.locator('.preview-scoped-modal-card');
    await modalCard.click();
    await expect(modalRootMob).toBeVisible();
    console.log('Modal card clicked inside, still visible');

    // Tutup modal via klik luar (backdrop)
    const rootBox = await modalRootMob.boundingBox();
    await page.mouse.click(rootBox.x + 15, rootBox.y + 15);
    await expect(modalRootMob).toBeHidden();
    console.log('Modal backdrop clicked, modal hidden');
    expect(await sheet.getAttribute('class')).not.toContain('translate-y-full');

    console.log('ALL EXPERIMENTS PASSED 100% PERFECTLY!');
  } catch (err) {
    console.error('TEST ERROR:', err);
  } finally {
    await browser.close();
  }
})();
