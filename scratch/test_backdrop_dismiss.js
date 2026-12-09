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
    ProductForm.openMobilePreview();
  });
  await page.waitForTimeout(500);

  // 1. Trigger validation popup via Uji Coba button
  await page.evaluate(() => {
    document.getElementById('btn-preview-mode-test-mob')?.click();
  });
  await page.waitForTimeout(300);

  // 2. Click backdrop
  const resBefore = await page.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      alertVisible: root && !root.classList.contains('hidden')
    };
  });
  console.log('Alert before backdrop click:', resBefore);

  await page.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    if (root) root.click();
  });
  await page.waitForTimeout(650);

  const resAfter = await page.evaluate(() => {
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
  console.log('Result after backdrop dismiss:', resAfter);

  await browser.close();
})();
