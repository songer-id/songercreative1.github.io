const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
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
  });

  await page.waitForTimeout(500);

  // Navigate to Step 2
  await page.evaluate(() => {
    const btnNext = document.getElementById('btn-step-1-next');
    if (btnNext) btnNext.click();
  });
  await page.waitForTimeout(500);

  const desktopInfo = await page.evaluate(() => {
    const sidebar = document.getElementById('desktop-preview-sidebar');
    const header = document.querySelector('#desktop-preview-sidebar > div:nth-child(2)');
    const body = document.getElementById('desktop-preview-body');
    const card = document.querySelector('#desktop-preview-body .mini-pdp-card');
    const scrollContent = card ? card.querySelector('.preview-custom-scrollbar') : null;
    const bottomBar = document.querySelector('#desktop-preview-body .mini-pdp-bottom-bar');

    function getRect(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = window.getComputedStyle(el);
      return {
        top: r.top, bottom: r.bottom, height: r.height,
        scrollHeight: el.scrollHeight, clientHeight: el.clientHeight,
        overflowY: s.overflowY,
        display: s.display,
        position: s.position
      };
    }

    return {
      sidebar: getRect(sidebar),
      header: getRect(header),
      body: getRect(body),
      card: getRect(card),
      scrollContent: getRect(scrollContent),
      bottomBar: getRect(bottomBar)
    };
  });

  console.log('DESKTOP INFO:\n', JSON.stringify(desktopInfo, null, 2));

  // Now test mobile
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const fab = document.getElementById('btn-fab-live-preview');
    if (fab) fab.click();
  });
  await page.waitForTimeout(500);

  const mobileInfo = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const body = document.getElementById('mobile-preview-body');
    const card = document.querySelector('#mobile-card-preview-container .mini-pdp-card');
    const scrollContent = card ? card.querySelector('.preview-custom-scrollbar') : null;
    const bottomBar = document.querySelector('#mobile-card-preview-container .mini-pdp-bottom-bar');

    function getRect(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = window.getComputedStyle(el);
      return {
        top: r.top, bottom: r.bottom, height: r.height,
        scrollHeight: el.scrollHeight, clientHeight: el.clientHeight,
        overflowY: s.overflowY,
        display: s.display,
        position: s.position
      };
    }

    return {
      sheet: getRect(sheet),
      body: getRect(body),
      card: getRect(card),
      scrollContent: getRect(scrollContent),
      bottomBar: getRect(bottomBar)
    };
  });

  console.log('MOBILE INFO:\n', JSON.stringify(mobileInfo, null, 2));

  await browser.close();
})();
