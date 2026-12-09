const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // 1. Load valid product and go to Step 2
  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) { login.classList.add('hidden'); login.style.display = 'none'; }
    document.getElementById('admin-app')?.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);
    ProductForm.goToStep(2);
  });
  await page.waitForTimeout(600);

  // Verify we are in Step 2
  const inStep2 = await page.evaluate(() => {
    return document.getElementById('step-pane-2')?.style.display !== 'none' && !document.getElementById('step-pane-2')?.classList.contains('hidden');
  });
  console.log('In Step 2:', inStep2);

  // 2. Make price invalid in Step 2
  await page.evaluate(() => {
    const pInp = document.getElementById('input-single-price');
    if (pInp) {
      pInp.value = '';
      pInp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await page.waitForTimeout(200);

  // 3. Click Uji Coba in Step 2 -> Should trigger validation popup!
  const alertRes = await page.evaluate(() => {
    const btn = document.getElementById('btn-preview-mode-test');
    if (btn) btn.click();

    const root = document.getElementById('preview-scoped-modal-root');
    const isVisible = root && !root.classList.contains('hidden');
    const titleEl = root?.querySelector('h3');
    const helperEl = root?.querySelector('p.text-slate-500');
    const modalBox = root?.querySelector('.animate-modal-pop');
    const okBtn = root?.querySelector('.btn-confirm-validation-ok');

    return {
      isVisible,
      title: titleEl?.textContent.trim(),
      titleFontSize: titleEl ? window.getComputedStyle(titleEl).fontSize : null,
      titleFontWeight: titleEl ? window.getComputedStyle(titleEl).fontWeight : null,
      hasHelper: !!helperEl,
      modalRadius: modalBox ? window.getComputedStyle(modalBox).borderRadius : null,
      okBtnRadius: okBtn ? window.getComputedStyle(okBtn).borderRadius : null
    };
  });
  console.log('Validation alert result:', alertRes);

  // 4. Close alert via OK
  await page.evaluate(() => {
    document.querySelector('.btn-confirm-validation-ok')?.click();
  });
  await page.waitForTimeout(200);

  // 5. Restore valid price
  await page.evaluate(() => {
    const pInp = document.getElementById('input-single-price');
    if (pInp) {
      pInp.value = '50000';
      pInp.dispatchEvent(new Event('input', { bubbles: true }));
    }
    // Now activate Uji Coba
    document.getElementById('btn-preview-mode-test')?.click();
  });
  await page.waitForTimeout(300);

  // 6. Test Cart Simulation Modal
  const cartRes = await page.evaluate(() => {
    const addCartBtn = document.querySelector('#card-live-preview-box .btn-preview-add-cart, .btn-preview-add-cart');
    if (addCartBtn) addCartBtn.click();

    const root = document.getElementById('preview-scoped-modal-root');
    const isVisible = root && !root.classList.contains('hidden');
    const titleEl = root?.querySelector('h3');
    const descEl = root?.querySelector('p.text-slate-500');
    const modalBox = root?.querySelector('.animate-modal-pop');
    const closeBtn = root?.querySelector('.btn-close-sim-modal:not(.absolute)');

    return {
      isVisible,
      title: titleEl?.textContent.trim(),
      desc: descEl?.textContent.trim(),
      modalRadius: modalBox ? window.getComputedStyle(modalBox).borderRadius : null,
      btnRadius: closeBtn ? window.getComputedStyle(closeBtn).borderRadius : null
    };
  });
  console.log('Cart simulation modal result:', cartRes);

  // Close cart modal
  await page.evaluate(() => {
    document.querySelector('.btn-close-sim-modal:not(.absolute)')?.click();
  });
  await page.waitForTimeout(200);

  // 7. Test Buy Simulation Modal
  const buyRes = await page.evaluate(() => {
    const buyBtn = document.querySelector('#card-live-preview-box .btn-preview-buy-now, .btn-preview-buy-now');
    if (buyBtn) buyBtn.click();

    const submitBtn = document.querySelector('#btn-shopee-drawer-confirm, .mini-pdp-drawer-root .btn-shopee-submit');
    if (submitBtn) submitBtn.click();

    const root = document.getElementById('preview-scoped-modal-root');
    const isVisible = root && !root.classList.contains('hidden');
    const titleEl = root?.querySelector('h3');
    const descEl = root?.querySelector('p.text-slate-500');
    const modalBox = root?.querySelector('.animate-modal-pop');
    const closeBtn = root?.querySelector('.btn-close-sim-modal:not(.absolute)');

    const drawer = document.querySelector('.mini-pdp-drawer-root');
    const drawerOpen = drawer && !drawer.classList.contains('hidden');

    return {
      isVisible,
      title: titleEl?.textContent.trim(),
      hasDesc: !!descEl,
      modalRadius: modalBox ? window.getComputedStyle(modalBox).borderRadius : null,
      btnRadius: closeBtn ? window.getComputedStyle(closeBtn).borderRadius : null,
      drawerOpen
    };
  });
  console.log('Buy simulation modal result:', buyRes);

  await browser.close();
})();
