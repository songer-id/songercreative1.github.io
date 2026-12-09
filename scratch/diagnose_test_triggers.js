const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  const info = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.classList.add('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    AdminApp.navigate('edit-product', prods[0].id);
    document.getElementById('btn-step-1-next')?.click();

    const btn = document.getElementById('btn-preview-mode-test');
    const root = document.getElementById('preview-scoped-modal-root');
    const btnSubnav = document.getElementById('btn-subnav-toggle-preview');

    return {
      hasBtn: !!btn,
      btnOffsetParent: btn ? btn.offsetParent !== null : false,
      btnSubnav: !!btnSubnav,
      root: !!root,
      isRootHidden: root ? root.classList.contains('hidden') : null
    };
  });
  console.log('Desktop Step 2 info:', info);

  await browser.close();
})();
