const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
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
    if (window.ProductForm && window.ProductForm.setSidebarState) {
      window.ProductForm.setSidebarState(true);
    }
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
  });
  await page.waitForTimeout(600);

  // Apply prototype CSS for Step 2
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.id = 'test-step2-fixed-footer-style';
    style.innerHTML = `
      /* Step 2 Desktop: Preview container flex-column so mini-pdp-card fills height and bottom bar is pinned */
      #desktop-preview-body:has(.mini-pdp-card) {
        overflow-y: hidden !important;
        display: flex !important;
        flex-direction: column !important;
        padding-bottom: 0.75rem !important;
      }
      #desktop-preview-body:has(.mini-pdp-card) #preview-card-outer-wrapper,
      #desktop-preview-body:has(.mini-pdp-card) #product-card-preview-container,
      #desktop-preview-body:has(.mini-pdp-card) #card-live-preview-box {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
      }
      #desktop-preview-body:has(.mini-pdp-card) .mini-pdp-card {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        max-height: 100% !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
      }
      #desktop-preview-body:has(.mini-pdp-card) .mini-pdp-card > .preview-custom-scrollbar {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        overflow-y: auto !important;
      }
      #desktop-preview-body:has(.mini-pdp-card) .mini-pdp-bottom-bar {
        flex-shrink: 0 !important;
      }

      /* Step 2 Mobile */
      #mobile-preview-body:has(.mini-pdp-card) {
        overflow-y: hidden !important;
        display: flex !important;
        flex-direction: column !important;
        padding-top: 0.5rem !important;
        padding-bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px)) !important;
      }
      #mobile-preview-body:has(.mini-pdp-card) #preview-card-outer-wrapper-mob,
      #mobile-preview-body:has(.mini-pdp-card) #mobile-card-preview-container {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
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

  // Test desktop
  console.log('--- TESTING PROTOTYPE DESKTOP ---');
  const deskBefore = await page.evaluate(() => {
    const bar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    const sidebar = document.getElementById('desktop-preview-sidebar');
    return {
      sidebarBottom: sidebar.getBoundingClientRect().bottom,
      barTop: bar.getBoundingClientRect().top,
      barBottom: bar.getBoundingClientRect().bottom,
      contentScrollHeight: scrollContent.scrollHeight,
      contentClientHeight: scrollContent.clientHeight,
      contentScrollTop: scrollContent.scrollTop
    };
  });
  console.log('Desk Before Scroll:', deskBefore);

  // Scroll content inside card
  await page.evaluate(() => {
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    scrollContent.scrollTop = 150;
  });
  await page.waitForTimeout(200);

  const deskAfter = await page.evaluate(() => {
    const bar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    return {
      barTop: bar.getBoundingClientRect().top,
      barBottom: bar.getBoundingClientRect().bottom,
      contentScrollTop: scrollContent.scrollTop
    };
  });
  console.log('Desk After Scroll:', deskAfter);

  const deskBarMoved = (deskBefore.barTop !== deskAfter.barTop);
  console.log('Did desktop bar move? (Must be false):', deskBarMoved);

  // Now test mobile
  console.log('\n--- TESTING PROTOTYPE MOBILE ---');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(500);

  const mobBefore = await page.evaluate(() => {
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
      contentClientHeight: scrollContent.clientHeight
    };
  });
  console.log('Mob Before Scroll:', mobBefore);

  // Scroll mobile content
  await page.evaluate(() => {
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');
    scrollContent.scrollTop = 150;
  });
  await page.waitForTimeout(200);

  const mobAfter = await page.evaluate(() => {
    const bar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');
    const scrollContent = document.querySelector('#mobile-card-preview-container .mini-pdp-card .preview-custom-scrollbar');
    return {
      barTop: bar.getBoundingClientRect().top,
      barBottom: bar.getBoundingClientRect().bottom,
      contentScrollTop: scrollContent.scrollTop
    };
  });
  console.log('Mob After Scroll:', mobAfter);
  const mobBarMoved = (mobBefore.barTop !== mobAfter.barTop);
  console.log('Did mobile bar move? (Must be false):', mobBarMoved);

  await browser.close();
})();
