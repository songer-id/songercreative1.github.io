const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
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
  await page.waitForTimeout(400);

  // Navigate to Step 2
  await page.evaluate(() => {
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
  });
  await page.waitForTimeout(600);

  const domCheck = await page.evaluate(() => {
    const price = document.querySelector('.mini-pdp-main-price');
    const bottomBar = document.querySelector('.mini-pdp-bottom-bar');
    const waBtn = document.querySelector('.btn-preview-chat-wa');
    const cartBtn = document.querySelector('.btn-preview-add-cart');
    const buyBtn = document.querySelector('.btn-preview-buy-now');

    function pathOf(el) {
      const parts = [];
      while (el && el !== document.body) {
        let name = el.tagName.toLowerCase();
        if (el.id) name += '#' + el.id;
        else if (el.className) name += '.' + el.className.split(' ').filter(Boolean).slice(0, 2).join('.');
        parts.unshift(name);
        el = el.parentElement;
      }
      return parts.join(' > ');
    }

    return {
      pricePath: pathOf(price),
      bottomBarPath: pathOf(bottomBar),
      waBtnPath: pathOf(waBtn),
      cartBtnPath: pathOf(cartBtn),
      buyBtnPath: pathOf(buyBtn)
    };
  });

  console.log('DOM CHECK:', JSON.stringify(domCheck, null, 2));

  await browser.close();
})();
