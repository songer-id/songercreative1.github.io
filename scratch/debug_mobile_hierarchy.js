const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) {
      login.classList.add('hidden');
      login.style.display = 'none';
    }
    const prods = window.DB ? DB.getProducts() : [];
    if (prods.length > 0) {
      AdminApp.navigate('edit', prods[0].id);
    }
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(600);

  // Apply CSS
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.id = 'test-step2-mobile-fix';
    style.innerHTML = `
      #mobile-preview-sheet:has(.mini-pdp-card) {
        height: 88dvh !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) {
        overflow: hidden !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        padding-top: 0.5rem !important;
        padding-bottom: calc(0.5rem + env(safe-area-inset-bottom, 0px)) !important;
        flex: 1 1 0% !important;
        min-height: 0 !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) #wrapper-simulate-discount-preview-mob {
        flex-shrink: 0 !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) #preview-card-outer-wrapper-mob,
      #mobile-preview-body:has(.mini-pdp-card) #mobile-card-preview-container {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        width: 100% !important;
        max-width: 260px !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) .mini-pdp-card {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        max-height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) .mini-pdp-card > .preview-custom-scrollbar {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        overflow-y: auto !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) .mini-pdp-bottom-bar {
        flex-shrink: 0 !important;
      }
    `;
    document.head.appendChild(style);
  });
  await page.waitForTimeout(300);

  const hierarchy = await page.evaluate(() => {
    const elements = [
      document.getElementById('mobile-preview-sheet'),
      document.getElementById('mobile-preview-body'),
      document.getElementById('preview-card-outer-wrapper-mob'),
      document.getElementById('mobile-card-preview-container'),
      document.querySelector('#mobile-card-preview-container .mini-pdp-card'),
      document.querySelector('#mobile-card-preview-container .mini-pdp-card > .preview-custom-scrollbar')
    ];

    return elements.map(el => {
      const s = window.getComputedStyle(el);
      return {
        id: el.id || el.className.slice(0, 30),
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        display: s.display,
        flex: s.flex,
        height: s.height,
        minHeight: s.minHeight,
        maxHeight: s.maxHeight,
        overflow: s.overflowY
      };
    });
  });

  console.log('HIERARCHY:', JSON.stringify(hierarchy, null, 2));

  await browser.close();
})();
