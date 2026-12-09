const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve('admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // Switch to product form & Model C
  await page.evaluate(() => {
    localStorage.setItem('admin_token', 'logged_in');
    localStorage.setItem('songer_admin_auth', JSON.stringify({ loggedIn: true, user: 'admin' }));
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    if (typeof AdminApp !== 'undefined') {
      AdminApp.navigate('create-product');
    } else if (typeof ProductForm !== 'undefined') {
      ProductForm.initCreate();
    }
    const radioPhysical = document.querySelector('input[name="product_type_radio"][value="physical"]');
    if (radioPhysical) {
      radioPhysical.checked = true;
      radioPhysical.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const radioC = document.querySelector('input[name="card_variant_radio"][value="C"]');
    if (radioC) {
      radioC.checked = true;
      radioC.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.waitForTimeout(400);

  console.log('1. Page loaded, Model C active.');

  // Click Footer 1 input
  console.log('2. Clicking Footer 1 input...');
  await page.click('#input-card-footer-text-side');
  await page.waitForTimeout(300);

  const popover1 = await page.$('.clean-datalist-popover:not(.hidden)');
  console.log('Popover 1 visible:', Boolean(popover1));

  // Click item 'Proses Cepat & Garansi Presisi'
  console.log('3. Clicking item Proses Cepat & Garansi Presisi in popover...');
  const items1 = await page.$$('.clean-datalist-popover:not(.hidden) .clean-datalist-item');
  console.log('Items count in Popover 1:', items1.length);
  for (const it of items1) {
    const text = await it.innerText();
    if (text.includes('Proses Cepat')) {
      await it.click();
      break;
    }
  }
  await page.waitForTimeout(300);

  const f1Val = await page.$eval('#input-card-footer-text-side', el => el.value);
  console.log('Footer 1 value after click:', f1Val);

  // Click Add Footer 2 button
  console.log('4. Clicking Tambah Footer 2...');
  await page.click('#btn-add-card-footer-2');
  await page.waitForTimeout(300);

  // Click Footer 2 input
  console.log('5. Clicking Footer 2 input...');
  await page.click('#input-card-footer-2-text-side');
  await page.waitForTimeout(300);

  const popover2 = await page.$('.clean-datalist-popover:not(.hidden)');
  console.log('Popover 2 visible:', Boolean(popover2));
  const items2 = await page.$$eval('.clean-datalist-popover:not(.hidden) .clean-datalist-item', els => els.map(e => e.innerText.trim()));
  console.log('Items in Popover 2:', items2);

  const containsF1 = items2.some(t => t.includes('Proses Cepat'));
  console.log('Does Popover 2 contain Footer 1 text?', containsF1);

  // Now click an item in Footer 2
  console.log('6. Clicking Siap Kirim in Footer 2...');
  const items2Els = await page.$$('.clean-datalist-popover:not(.hidden) .clean-datalist-item');
  for (const it of items2Els) {
    const text = await it.innerText();
    if (text.includes('Siap Kirim')) {
      await it.click();
      break;
    }
  }
  await page.waitForTimeout(300);
  const f2Val = await page.$eval('#input-card-footer-2-text-side', el => el.value);
  console.log('Footer 2 value after click:', f2Val);

  // Now click Footer 1 input again!
  console.log('7. Clicking Footer 1 input again...');
  await page.click('#input-card-footer-text-side');
  await page.waitForTimeout(300);
  const items1Again = await page.$$eval('.clean-datalist-popover:not(.hidden) .clean-datalist-item', els => els.map(e => e.innerText.trim()));
  console.log('Items in Popover 1 now:', items1Again);
  console.log('Does Popover 1 contain Footer 2 text (Siap Kirim)?', items1Again.some(t => t.includes('Siap Kirim')));

  // Test what happens on manual input (typing) in Footer 1 and Footer 2
  console.log('8. Typing manually in Footer 2...');
  await page.fill('#input-card-footer-2-text-side', 'Gratis');
  await page.waitForTimeout(200);
  const items2Typing = await page.$$eval('.clean-datalist-popover:not(.hidden) .clean-datalist-item', els => els.map(e => e.innerText.trim()));
  console.log('Items in Popover 2 while typing Gratis:', items2Typing);

  // Test what happens if user types the EXACT same text as Footer 1 in Footer 2
  console.log('9. Typing exact text of Footer 1 in Footer 2...');
  await page.fill('#input-card-footer-2-text-side', 'Proses Cepat & Garansi Presisi');
  await page.waitForTimeout(200);
  const errorF2 = await page.$eval('#error-card-footer-2-text-side', el => ({
    text: el.innerText.trim(),
    hidden: el.classList.contains('hidden')
  }));
  console.log('Error message on duplicate text in Footer 2:', errorF2);

  await browser.close();
})();
