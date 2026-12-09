const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const debug = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) { login.classList.add('hidden'); login.style.display = 'none'; }
    document.getElementById('admin-app')?.classList.remove('hidden');

    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);

    const p = ProductForm.getPrimaryState();
    p.show_badge = false;
    p.has_custom_labels = false;
    const toggle = document.getElementById('toggle-enable-custom-labels');
    if (toggle) toggle.checked = false;

    document.getElementById('btn-step-1-next')?.click();

    // Check test mode button click
    document.getElementById('btn-preview-mode-test')?.click();

    // Check add to cart click
    const btn = document.querySelector('.btn-preview-add-cart');
    const hasBtn = !!btn;
    if (btn) btn.click();

    const rootDesk = document.getElementById('preview-scoped-modal-root');
    const isDeskVisible = rootDesk && !rootDesk.classList.contains('hidden');
    const deskInner = rootDesk ? rootDesk.innerHTML : '';

    const rootMob = document.getElementById('preview-scoped-modal-root-mob');
    const isMobVisible = rootMob && !rootMob.classList.contains('hidden');

    // Check if drawer opened instead
    const drawer = document.querySelector('.mini-pdp-drawer-root');
    const isDrawerOpen = drawer && !drawer.classList.contains('hidden');

    return {
      hasBtn,
      isDeskVisible,
      isMobVisible,
      deskInner: deskInner.slice(0, 200),
      isDrawerOpen
    };
  });
  console.log('Cart click debug:', debug);

  await browser.close();
})();
