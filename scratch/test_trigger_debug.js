const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Setup Admin App & Navigasi ke Edit Product (valid Step 1)
  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const app = document.getElementById('admin-app');
    if (app) app.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  // Now we are on Step 2! Open desktop preview sidebar:
  await page.evaluate(() => {
    ProductForm.setSidebarState(true);
  });
  await page.waitForTimeout(300);

  const checkDesktop = await page.evaluate(() => {
    const btn = document.getElementById('btn-preview-mode-test');
    const inp = document.getElementById('step2-input-name');
    return {
      hasBtn: !!btn,
      btnText: btn?.textContent.trim(),
      hasInputName: !!inp,
      currentStep: document.getElementById('step-pane-2')?.classList.contains('hidden') ? 1 : 2
    };
  });
  console.log('Step 2 checkDesktop:', checkDesktop);

  // Now in Step 2: delete the name to make it invalid
  await page.evaluate(() => {
    ProductForm.getPrimaryState().name = '';
    const inp = document.getElementById('step2-input-name');
    if (inp) {
      inp.value = '';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  // Scroll down to the bottom of Step 2 so we test that it actually scrolls UP to Name
  await page.evaluate(() => {
    const vp = document.getElementById('admin-main-viewport');
    if (vp) vp.scrollTop = 1000;
  });
  await page.waitForTimeout(200);

  const scrollBefore = await page.evaluate(() => {
    const vp = document.getElementById('admin-main-viewport');
    const el = document.getElementById('step2-input-name');
    return {
      vpScrollTop: vp.scrollTop,
      elRectTop: el.getBoundingClientRect().top
    };
  });
  console.log('Before validation trigger:', scrollBefore);

  // Click Uji Coba in the preview sidebar
  const alertRes = await page.evaluate(() => {
    document.getElementById('btn-preview-mode-test')?.click();
    const root = document.getElementById('preview-scoped-modal-root');
    const check = ProductForm.canActivateTestMode();
    return {
      isAlertVisible: root && !root.classList.contains('hidden'),
      targetElId: check.targetEl?.id,
      missingItems: check.missingItems
    };
  });
  console.log('After clicking Uji Coba:', alertRes);

  // Click OK on modal
  await page.evaluate(() => {
    document.querySelector('#preview-scoped-modal-root .btn-confirm-validation-ok')?.click();
  });
  await page.waitForTimeout(700);

  const metrics = await page.evaluate(() => {
    const el = document.getElementById('step2-input-name');
    const elRect = el.getBoundingClientRect();
    const subnavEl = document.getElementById('step2-subnav-fixed');
    const subnavRect = subnavEl.getBoundingClientRect();
    const footerEl = document.getElementById('step2-footer-actions');
    const footerRect = footerEl ? footerEl.getBoundingClientRect() : null;
    const vp = document.getElementById('admin-main-viewport');

    return {
      elRectTop: elRect.top,
      elRectBottom: elRect.bottom,
      subnavBottom: subnavRect.bottom,
      footerTop: footerRect ? footerRect.top : window.innerHeight,
      isFocused: document.activeElement === el,
      hasHighlight: el.classList.contains('ring-amber-400') || Boolean(el.closest('.space-y-1.5')?.classList.contains('ring-amber-400')),
      vpScrollTop: vp.scrollTop,
      isAboveSubnav: elRect.top >= subnavRect.bottom,
      isBelowFooter: footerRect ? elRect.bottom <= footerRect.top : true
    };
  });
  console.log('Metrics after OK click:', metrics);

  await browser.close();
})();
