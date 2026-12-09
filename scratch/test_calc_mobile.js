const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Setup ke Step 2
  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.name = 'Kemeja Formal Pria Songer Premium';
    p.has_variants = true;
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  // Set scroll to 500
  await page.evaluate(() => {
    document.getElementById('admin-main-viewport').scrollTop = 500;
  });
  await page.waitForTimeout(200);

  const calc = await page.evaluate(() => {
    const activeEl = document.getElementById('step2-input-name');
    const vp = document.getElementById('admin-main-viewport');
    const vpRect = vp.getBoundingClientRect();
    const elRect = activeEl.getBoundingClientRect();

    const subnavEl = document.getElementById('step2-subnav-fixed');
    const subnavHeight = subnavEl ? subnavEl.offsetHeight : 0;
    const topClearance = subnavHeight + 20;

    const currentScrollTop = vp.scrollTop;
    const targetScrollTop = currentScrollTop + (elRect.top - vpRect.top) - topClearance;

    return {
      vpRectTop: vpRect.top,
      elRectTop: elRect.top,
      subnavHeight,
      subnavBottom: subnavEl.getBoundingClientRect().bottom,
      topClearance,
      currentScrollTop,
      targetScrollTop
    };
  });
  console.log('Calculation on mobile:', calc);

  await page.evaluate(() => {
    const inp = document.getElementById('step2-input-name');
    ProductForm.focusAndHighlightValidationTarget(inp);
  });
  await page.waitForTimeout(700);

  const after = await page.evaluate(() => {
    const activeEl = document.getElementById('step2-input-name');
    const vp = document.getElementById('admin-main-viewport');
    const subnavEl = document.getElementById('step2-subnav-fixed');
    return {
      vpScrollTop: vp.scrollTop,
      elRectTop: activeEl.getBoundingClientRect().top,
      subnavBottom: subnavEl.getBoundingClientRect().bottom
    };
  });
  console.log('After execution on mobile:', after);

  await browser.close();
})();
