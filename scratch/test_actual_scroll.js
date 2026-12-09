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

  // Check desktop scroll
  console.log('--- TEST DESKTOP SCROLL ---');
  const deskBefore = await page.evaluate(() => {
    const bar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    const body = document.getElementById('desktop-preview-body');
    const scrollContent = document.querySelector('#desktop-preview-body .mini-pdp-card .preview-custom-scrollbar');
    return {
      barTop: bar ? bar.getBoundingClientRect().top : null,
      barBottom: bar ? bar.getBoundingClientRect().bottom : null,
      bodyScrollTop: body.scrollTop,
      bodyScrollHeight: body.scrollHeight,
      bodyClientHeight: body.clientHeight,
      contentScrollTop: scrollContent ? scrollContent.scrollTop : null,
      contentScrollHeight: scrollContent ? scrollContent.scrollHeight : null,
      contentClientHeight: scrollContent ? scrollContent.clientHeight : null
    };
  });
  console.log('Before scroll:', deskBefore);

  // Scroll desktop body
  await page.evaluate(() => {
    const body = document.getElementById('desktop-preview-body');
    body.scrollTop = 100;
  });
  await page.waitForTimeout(200);

  const deskAfterBodyScroll = await page.evaluate(() => {
    const bar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');
    const body = document.getElementById('desktop-preview-body');
    return {
      barTop: bar ? bar.getBoundingClientRect().top : null,
      barBottom: bar ? bar.getBoundingClientRect().bottom : null,
      bodyScrollTop: body.scrollTop
    };
  });
  console.log('After body scroll:', deskAfterBodyScroll);

  // Scroll mobile
  console.log('\n--- TEST MOBILE SCROLL ---');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(500);

  const mobBefore = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const body = document.getElementById('mobile-preview-body');
    const bar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');
    return {
      sheetBottom: sheet.getBoundingClientRect().bottom,
      barTop: bar ? bar.getBoundingClientRect().top : null,
      barBottom: bar ? bar.getBoundingClientRect().bottom : null,
      bodyScrollTop: body.scrollTop,
      bodyScrollHeight: body.scrollHeight,
      bodyClientHeight: body.clientHeight
    };
  });
  console.log('Mobile before scroll:', mobBefore);

  await page.evaluate(() => {
    const body = document.getElementById('mobile-preview-body');
    body.scrollTop = 80;
  });
  await page.waitForTimeout(200);

  const mobAfterScroll = await page.evaluate(() => {
    const bar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');
    const body = document.getElementById('mobile-preview-body');
    return {
      barTop: bar ? bar.getBoundingClientRect().top : null,
      barBottom: bar ? bar.getBoundingClientRect().bottom : null,
      bodyScrollTop: body.scrollTop
    };
  });
  console.log('Mobile after scroll:', mobAfterScroll);

  await browser.close();
})();
