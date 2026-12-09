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

  const makeValidRes = await page.evaluate(() => {
    // Fill all stock inputs
    document.querySelectorAll('.variation-option-row input[data-field="stock"]').forEach(inp => {
      inp.value = '100';
    });

    ProductForm.openMobilePreview();
    const testBtn = document.getElementById('btn-preview-mode-test-mob');
    testBtn?.click();

    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      testActive: testBtn?.classList.contains('btn-primary-brand'),
      items: root ? Array.from(root.querySelectorAll('li')).map(l => l.textContent.trim()) : []
    };
  });
  console.log('makeValidRes:', makeValidRes);

  await browser.close();
})();
