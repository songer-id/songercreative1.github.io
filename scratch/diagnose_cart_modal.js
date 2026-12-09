const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const app = document.getElementById('admin-app');
    if (app) app.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.name = 'Produk Uji Coba Asli Songer';
    p.has_variants = false;
    p.price = 75000;
    p.cost_price = 45000;
    p.stock = 50;
    p.is_unlimited_stock = false;
    p.show_badge = false;
    p.has_custom_labels = false;
    p.is_unlimited_max_order = true;
    p.max_order = null;

    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    const mats = ProductForm.getMaterialsState();
    if (mats && mats.length > 0) {
      mats[0].name = 'Produk Standar';
      mats[0].price = 75000;
      mats[0].cost_price = 45000;
      mats[0].stock = 50;
      mats[0].is_unlimited_max_order = true;
      mats[0].max_order = null;
    }

    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  const stepByStep = await page.evaluate(() => {
    ProductForm.setSidebarState(true);
    document.getElementById('btn-preview-mode-test')?.click();
    
    // Check elements
    const rootDesk = document.getElementById('preview-scoped-modal-root');
    const rootMob = document.getElementById('preview-scoped-modal-root-mob');

    // Call showCartSimulationConfirmModal manually or check what showPreviewTestModal does
    // Let's check window/scope functions
    const check = ProductForm.canActivateTestMode();

    return {
      rootDeskExists: !!rootDesk,
      rootMobExists: !!rootMob,
      check,
      hasVariations: Boolean(ProductForm.getPrimaryState().has_variants),
      primaryState: {
        has_variants: ProductForm.getPrimaryState().has_variants,
        has_custom_dimension: ProductForm.getPrimaryState().has_custom_dimension
      }
    };
  });
  console.log('StepByStep 1:', stepByStep);

  // Now let's test clicking the cart button in the browser page using Playwright's click!
  const btn = page.locator('#desktop-preview-sidebar .btn-preview-add-cart');
  console.log('Btn count:', await btn.count());
  if (await btn.count() > 0) {
    await btn.click();
    await page.waitForTimeout(300);
  }

  const afterPlaywrightClick = await page.evaluate(() => {
    const rootDesk = document.getElementById('preview-scoped-modal-root');
    return {
      rootHidden: rootDesk.classList.contains('hidden'),
      rootClasses: rootDesk.className,
      inner: rootDesk.innerHTML.substring(0, 100)
    };
  });
  console.log('After Playwright click:', afterPlaywrightClick);

  await browser.close();
})();
