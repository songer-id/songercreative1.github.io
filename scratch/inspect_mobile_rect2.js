const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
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

  await page.evaluate(() => {
    if (window.ProductForm && ProductForm.openMobilePreview) {
      ProductForm.openMobilePreview();
    }
  });
  await page.waitForTimeout(400);

  // Test with inline style added to list div
  const r = await page.evaluate(() => {
    const testBtn = document.getElementById('btn-preview-mode-test-mob');
    if (testBtn) testBtn.click();

    const root = document.getElementById('preview-scoped-modal-root-mob');
    const box = root ? root.querySelector('.animate-modal-pop') : null;
    const listDiv = box ? box.querySelector('div.text-left') : null;
    if (listDiv) {
      listDiv.style.maxHeight = '140px';
      listDiv.style.overflowY = 'auto';
    }
    const titleEl = box ? box.querySelector('h3') : null;
    if (titleEl) {
      titleEl.style.fontSize = '11px';
      titleEl.style.fontWeight = '700';
    }

    const rect = box ? box.getBoundingClientRect() : null;
    const titleCs = titleEl ? window.getComputedStyle(titleEl) : null;
    return {
      rect: rect ? { top: rect.top, bottom: rect.bottom, height: rect.height, width: rect.width } : null,
      titleFontSize: titleCs ? titleCs.fontSize : null,
      titleFontWeight: titleCs ? titleCs.fontWeight : null,
      windowHeight: window.innerHeight,
      isContained: rect ? (rect.top >= 0 && rect.bottom <= window.innerHeight) : false
    };
  });
  console.log('Mobile 375 with fix:', r);
  await browser.close();
})();
