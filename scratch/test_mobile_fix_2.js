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
    style.id = 'test-step2-mobile-fix-2';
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
        height: 100% !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) #wrapper-simulate-discount-preview-mob {
        flex-shrink: 0 !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) #preview-card-outer-wrapper-mob {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        height: 100% !important;
        max-height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        width: 100% !important;
        max-width: 260px !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) #mobile-card-preview-container {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        height: 100% !important;
        max-height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        width: 100% !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) .mini-pdp-card {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        max-height: 100% !important;
        height: 100% !important;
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

  const mobResult = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const bar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');
    return {
      sheetTop: sheet.getBoundingClientRect().top,
      sheetBottom: sheet.getBoundingClientRect().bottom,
      barTop: bar.getBoundingClientRect().top,
      barBottom: bar.getBoundingClientRect().bottom,
      isBarInsideSheet: (bar.getBoundingClientRect().bottom <= sheet.getBoundingClientRect().bottom),
      contentScrollHeight: scrollContent.scrollHeight,
      contentClientHeight: scrollContent.clientHeight,
      contentScrollTop: scrollContent.scrollTop
    };
  });
  console.log('Mobile Result Before Scroll:', mobResult);

  // Scroll content
  await page.evaluate(() => {
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');
    scrollContent.scrollTop = 120;
  });
  await page.waitForTimeout(200);

  const mobResultAfter = await page.evaluate(() => {
    const bar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');
    return {
      barTop: bar.getBoundingClientRect().top,
      barBottom: bar.getBoundingClientRect().bottom,
      contentScrollTop: scrollContent.scrollTop
    };
  });
  console.log('Mobile Result After Scroll:', mobResultAfter);
  console.log('Bar moved? (Must be false):', mobResult.barTop !== mobResultAfter.barTop);
  console.log('Is bar inside sheet? (Must be true):', mobResult.isBarInsideSheet);

  await browser.close();
})();
