const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const colors = await page.evaluate(() => {
    const login = document.getElementById('admin-login-screen');
    if (login) login.style.display = 'none';
    const prods = DB.getProducts();
    AdminApp.navigate('edit', prods[0].id);
    ProductForm.goToStep(2);

    const btnPrev = document.getElementById('btn-step-2-prev');
    const c1 = window.getComputedStyle(btnPrev).color;

    // What sets --color-primary in Songer Creative?
    // Let's check DB.getSettings() and AdminApp.applyTheme
    const rootVarBefore = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary');

    // Change via setProperty on document.documentElement
    document.documentElement.style.setProperty('--color-primary', '#4f46e5');
    const rootVarAfter1 = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary');
    const c2 = window.getComputedStyle(btnPrev).color;

    // Check if there is an inline style or higher specificity rule
    const btnInlineStyle = btnPrev.getAttribute('style');

    return {
      c1,
      rootVarBefore,
      rootVarAfter1,
      c2,
      btnInlineStyle
    };
  });

  console.log('THEME DEBUG:', colors);
  await browser.close();
})();
