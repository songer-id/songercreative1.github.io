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
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  const initial = await page.evaluate(() => {
    const vp = document.getElementById('admin-main-viewport');
    const subnav = document.getElementById('step2-subnav-fixed');
    const inp = document.getElementById('step2-input-name');

    return {
      vp: vp.getBoundingClientRect(),
      vpScrollTop: vp.scrollTop,
      subnav: subnav.getBoundingClientRect(),
      inp: inp.getBoundingClientRect()
    };
  });
  console.log('Initial mobile positions (at scrollTop 0):', initial);

  // Now scroll vp down to 500
  await page.evaluate(() => {
    document.getElementById('admin-main-viewport').scrollTop = 500;
  });
  await page.waitForTimeout(200);

  const scrolledDown = await page.evaluate(() => {
    const vp = document.getElementById('admin-main-viewport');
    const subnav = document.getElementById('step2-subnav-fixed');
    const inp = document.getElementById('step2-input-name');

    return {
      vpScrollTop: vp.scrollTop,
      subnav: subnav.getBoundingClientRect(),
      inp: inp.getBoundingClientRect()
    };
  });
  console.log('After scrolling down to 500:', scrolledDown);

  // Now run focusAndHighlightValidationTarget(inp)
  await page.evaluate(() => {
    const inp = document.getElementById('step2-input-name');
    ProductForm.focusAndHighlightValidationTarget(inp);
  });
  await page.waitForTimeout(700);

  const afterFocus = await page.evaluate(() => {
    const vp = document.getElementById('admin-main-viewport');
    const subnav = document.getElementById('step2-subnav-fixed');
    const inp = document.getElementById('step2-input-name');

    return {
      vpScrollTop: vp.scrollTop,
      subnav: subnav.getBoundingClientRect(),
      inp: inp.getBoundingClientRect()
    };
  });
  console.log('After focusAndHighlightValidationTarget:', afterFocus);

  await browser.close();
})();
