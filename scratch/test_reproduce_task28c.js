const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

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

  // Open mobile preview sheet
  await page.evaluate(() => {
    ProductForm.openMobilePreview();
  });
  await page.waitForTimeout(400);

  // Trigger test mode
  const triggerResult = await page.evaluate(() => {
    const btn = document.getElementById('btn-preview-mode-test-mob');
    if (btn) btn.click();
    const root = document.getElementById('preview-scoped-modal-root-mob');
    const isVisible = root && !root.classList.contains('hidden');
    const box = root ? root.querySelector('.animate-modal-pop') : null;
    return {
      btnExists: !!btn,
      alertVisible: isVisible,
      boxHtml: box ? box.innerHTML.slice(0, 150) : null
    };
  });
  console.log('Trigger alert result:', triggerResult);

  // Check state before OK
  const stateBefore = await page.evaluate(() => {
    const s = document.getElementById('mobile-preview-sheet');
    const b = document.getElementById('mobile-preview-backdrop');
    return {
      isSheetOpen: !s.classList.contains('translate-y-full'),
      isBackdropOpen: !b.classList.contains('hidden')
    };
  });
  console.log('State before OK:', stateBefore);

  // Click OK button
  await page.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    const okBtn = root.querySelector('.btn-confirm-validation-ok');
    if (okBtn) okBtn.click();
  });
  await page.waitForTimeout(500);

  // Check state after OK
  const stateAfter = await page.evaluate(() => {
    const s = document.getElementById('mobile-preview-sheet');
    const b = document.getElementById('mobile-preview-backdrop');
    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      isAlertHidden: root ? root.classList.contains('hidden') : true,
      isSheetStillOpen: s ? !s.classList.contains('translate-y-full') : false,
      isBackdropStillOpen: b ? !b.classList.contains('hidden') : false,
      bodyHasOverflowHidden: document.body.classList.contains('overflow-hidden')
    };
  });
  console.log('State after OK (BEFORE FIX):', stateAfter);

  await browser.close();
})();
