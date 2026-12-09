const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const fileUrl = 'file:///' + path.resolve('admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('edit-product', DB.getProducts()[0].id);
    document.getElementById('toggle-enable-custom-labels').checked = false;
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(500);

  // 1. Populate valid state & activate test mode
  await page.evaluate(() => {
    const mats = ProductForm.getMaterialsState();
    mats.forEach(m => {
      m.stock = 100;
      m.max_order = 10;
    });
    const fins = ProductForm.getFinishingsState();
    if (fins.main) fins.main.forEach(f => { f.stock = 100; });
    if (fins.extra_1) fins.extra_1.forEach(f => { f.stock = 100; });

    document.querySelectorAll('.variation-option-row input[data-field="stock"]').forEach(inp => {
      inp.value = '100';
    });

    ProductForm.openMobilePreview();
    document.getElementById('btn-preview-mode-test-mob')?.click();
  });
  await page.waitForTimeout(400);

  // 2. Invalidate price of first variation
  await page.evaluate(() => {
    const mats = ProductForm.getMaterialsState();
    mats[0].price = '';
    const priceInp = document.querySelector('.variation-option-row[data-tier="tier1"] input[data-field="price"]');
    if (priceInp) priceInp.value = '';
  });

  // 3. Click Buy Now in preview
  const buyRes = await page.evaluate(() => {
    const buyBtns = Array.from(document.querySelectorAll('.btn-preview-buy-now'));
    const buyBtn = buyBtns[buyBtns.length - 1];
    if (buyBtn) buyBtn.click();

    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      alertVisible: root && !root.classList.contains('hidden'),
      title: root ? root.querySelector('h3')?.textContent.trim() : null
    };
  });
  console.log('Buy click with invalid variation price:', buyRes);

  // 4. Click OK
  await page.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    root?.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await page.waitForTimeout(650);

  // 5. Verify dismissal and highlight
  const finalDismiss = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const highlightedEl = document.querySelector('.ring-amber-400');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      bodyScrollRestored: !document.body.classList.contains('overflow-hidden'),
      hasHighlightRing: !!highlightedEl
    };
  });
  console.log('Final dismiss state:', finalDismiss);

  await browser.close();
})();
