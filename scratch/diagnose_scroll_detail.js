const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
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

  const scrollAnalysis = await page.evaluate(() => {
    const body = document.getElementById('desktop-preview-body');
    const outerWrap = document.getElementById('preview-card-outer-wrapper');
    const card = document.querySelector('.mini-pdp-card');
    const scrollContent = card ? card.querySelector('.preview-custom-scrollbar') : null;
    const bottomBar = document.querySelector('.mini-pdp-bottom-bar');

    function info(el, name) {
      if (!el) return { name, exists: false };
      const r = el.getBoundingClientRect();
      const s = window.getComputedStyle(el);
      return {
        name,
        exists: true,
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        height: Math.round(r.height),
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        overflowY: s.overflowY,
        maxHeight: s.maxHeight,
        flex: s.flex
      };
    }

    return {
      desktopPreviewBody: info(body, 'desktop-preview-body'),
      previewCardOuterWrapper: info(outerWrap, 'preview-card-outer-wrapper'),
      miniPdpCard: info(card, 'mini-pdp-card'),
      previewCustomScrollbar: info(scrollContent, 'preview-custom-scrollbar'),
      miniPdpBottomBar: info(bottomBar, 'mini-pdp-bottom-bar')
    };
  });

  console.log('SCROLL ANALYSIS DESKTOP:\n', JSON.stringify(scrollAnalysis, null, 2));

  // Now test mobile
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(500);

  const scrollAnalysisMobile = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const body = document.getElementById('mobile-preview-body');
    const card = document.querySelector('#mobile-card-preview-container .mini-pdp-card');
    const scrollContent = card ? card.querySelector('.preview-custom-scrollbar') : null;
    const bottomBar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');

    function info(el, name) {
      if (!el) return { name, exists: false };
      const r = el.getBoundingClientRect();
      const s = window.getComputedStyle(el);
      return {
        name,
        exists: true,
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        height: Math.round(r.height),
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        overflowY: s.overflowY,
        maxHeight: s.maxHeight
      };
    }

    return {
      mobilePreviewSheet: info(sheet, 'mobile-preview-sheet'),
      mobilePreviewBody: info(body, 'mobile-preview-body'),
      miniPdpCard: info(card, 'mini-pdp-card'),
      previewCustomScrollbar: info(scrollContent, 'preview-custom-scrollbar'),
      miniPdpBottomBar: info(bottomBar, 'mini-pdp-bottom-bar')
    };
  });

  console.log('SCROLL ANALYSIS MOBILE:\n', JSON.stringify(scrollAnalysisMobile, null, 2));

  await browser.close();
})();
