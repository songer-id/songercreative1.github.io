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

  // Now in step 2: make name empty
  await page.evaluate(() => {
    ProductForm.getPrimaryState().name = '';
    const inp = document.getElementById('step2-input-name');
    if (inp) inp.value = '';
    // Scroll down to 500
    document.getElementById('admin-main-viewport').scrollTop = 500;
  });
  await page.waitForTimeout(200);

  // Open mobile preview
  await page.evaluate(() => {
    ProductForm.openMobilePreview();
  });
  await page.waitForTimeout(400);

  // Click Uji Coba in mobile drawer
  await page.evaluate(() => {
    document.getElementById('btn-preview-mode-test-mob')?.click();
  });
  await page.waitForTimeout(300);

  // Click OK on modal
  await page.evaluate(() => {
    document.querySelector('#preview-scoped-modal-root-mob .btn-confirm-validation-ok')?.click();
  });

  // Track position over time
  for (let t = 200; t <= 1200; t += 200) {
    await page.waitForTimeout(200);
    const m = await page.evaluate(() => {
      const el = document.getElementById('step2-input-name');
      const subnav = document.getElementById('step2-subnav-fixed');
      const vp = document.getElementById('admin-main-viewport');
      return {
        elTop: el ? el.getBoundingClientRect().top : null,
        subnavBottom: subnav ? subnav.getBoundingClientRect().bottom : null,
        vpScroll: vp ? vp.scrollTop : null
      };
    });
    console.log(`At ${t + 200}ms:`, m);
  }

  await browser.close();
})();
