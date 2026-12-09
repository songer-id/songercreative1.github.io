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

  // Open mobile preview
  await page.evaluate(() => {
    ProductForm.openMobilePreview();
  });
  await page.waitForTimeout(400);

  // Empty name & trigger validation
  const triggerRes = await page.evaluate(() => {
    ProductForm.getPrimaryState().name = '';
    const inp = document.getElementById('step2-input-name');
    if (inp) inp.value = '';
    document.getElementById('btn-preview-mode-test-mob')?.click();

    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      isOpen: root && !root.classList.contains('hidden'),
      rootClass: root?.className
    };
  });
  console.log('Validation popup before backdrop click:', triggerRes);

  // Click backdrop
  await page.evaluate(() => {
    const root = document.getElementById('preview-scoped-modal-root-mob');
    if (root) {
      root.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });
  await page.waitForTimeout(700);

  const afterBackdrop = await page.evaluate(() => {
    const sheet = document.getElementById('mobile-preview-sheet');
    const backdrop = document.getElementById('mobile-preview-backdrop');
    const root = document.getElementById('preview-scoped-modal-root-mob');
    return {
      isSheetClosed: sheet ? sheet.classList.contains('translate-y-full') : true,
      isBackdropHidden: backdrop ? backdrop.classList.contains('hidden') : true,
      isRootHidden: root ? root.classList.contains('hidden') : true
    };
  });
  console.log('After backdrop click:', afterBackdrop);

  await browser.close();
})();
