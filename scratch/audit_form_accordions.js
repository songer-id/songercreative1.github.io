const fs = require('fs');
const pf = fs.readFileSync('js/product-form.js', 'utf8');

const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('edit-product', DB.getProducts()[0].id);
    document.getElementById('toggle-enable-custom-labels').checked = false;
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  const formCollapsibles = await page.evaluate(() => {
    const pane2 = document.getElementById('step-pane-2');
    if (!pane2) return [];

    // Search for any element that toggles visibility or has accordion/collapse semantics
    const buttonsAndHeaders = Array.from(pane2.querySelectorAll('button, [role="button"], [class*="toggle"], [class*="accordion"], summary'));
    return buttonsAndHeaders.filter(el => {
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      const id = el.id;
      const cls = el.className;
      return (
        cls.includes('toggle') ||
        cls.includes('accordion') ||
        cls.includes('collapse') ||
        id.includes('toggle') ||
        id.includes('accordion') ||
        el.hasAttribute('aria-expanded') ||
        el.hasAttribute('data-target')
      );
    }).map(el => ({
      tag: el.tagName,
      id: el.id,
      className: el.className.slice(0, 60),
      text: el.textContent.trim().slice(0, 40),
      ariaExpanded: el.getAttribute('aria-expanded'),
      closestCard: el.closest('.step2-section-card')?.id
    }));
  });

  console.log('Form collapsible triggers in Step 2:');
  formCollapsibles.forEach(c => console.log(c));

  await browser.close();
})();
