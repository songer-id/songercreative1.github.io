const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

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
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  const res = await page.evaluate(() => {
    const matrix = document.getElementById('combination-matrix-section');
    const allInputs = matrix ? Array.from(matrix.querySelectorAll('input, button, select')).map(el => ({
      tag: el.tagName,
      id: el.id,
      className: el.className,
      field: el.getAttribute('data-field'),
      placeholder: el.placeholder
    })) : [];
    return {
      hasMatrix: !!matrix,
      matrixHidden: matrix?.classList.contains('hidden'),
      inputCount: allInputs.length,
      sampleInputs: allInputs.slice(0, 10)
    };
  });
  console.log('Matrix section inspection:', res);

  // Also check all inputs across step 2 to see what is at the bottom
  const allStep2Inputs = await page.evaluate(() => {
    const p2 = document.getElementById('step-pane-2');
    const inputs = p2 ? Array.from(p2.querySelectorAll('input, select, textarea, button')).filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.height > 0;
    }).map(el => ({
      tag: el.tagName,
      id: el.id,
      className: el.className.substring(0, 40),
      top: Math.round(el.getBoundingClientRect().top)
    })) : [];
    return inputs.sort((a, b) => b.top - a.top).slice(0, 10);
  });
  console.log('Lowest inputs in Step 2 by top position:', allStep2Inputs);

  await browser.close();
})();
