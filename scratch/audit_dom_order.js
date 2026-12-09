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
  });
  await page.waitForTimeout(600);

  // Audit Step 1 sections
  const step1Sections = await page.evaluate(() => {
    const pane1 = document.getElementById('step-pane-1');
    if (!pane1) return [];
    return Array.from(pane1.querySelectorAll('section, .step-section, [id^="card-"], [id^="section-"]')).map(el => ({
      id: el.id,
      className: el.className,
      offsetTop: el.offsetTop
    }));
  });
  console.log('Step 1 sections:', step1Sections);

  // Navigate to Step 2
  await page.evaluate(() => {
    document.getElementById('toggle-enable-custom-labels').checked = false;
    document.getElementById('btn-step-1-next')?.click();
  });
  await page.waitForTimeout(600);

  // Audit Step 2 subnav & cards
  const step2Info = await page.evaluate(() => {
    const subnavLinks = Array.from(document.querySelectorAll('#step2-subnav-fixed a, #step2-subnav-fixed button, [data-target-card]')).map(el => ({
      text: el.textContent.trim(),
      href: el.getAttribute('href'),
      targetCard: el.getAttribute('data-target-card')
    }));

    const pane2 = document.getElementById('step-pane-2');
    const cards = pane2 ? Array.from(pane2.querySelectorAll('.step2-section-card, [id^="card-step2-"], [id^="card-variasi-"], #combination-matrix-section, #card-extra-service')).map(el => {
      const rect = el.getBoundingClientRect();
      return {
        id: el.id,
        className: el.className.slice(0, 50),
        offsetTop: el.offsetTop,
        clientTop: rect.top,
        height: rect.height,
        inputs: Array.from(el.querySelectorAll('input, select, textarea')).map(i => ({
          id: i.id,
          name: i.name,
          dataField: i.getAttribute('data-field'),
          type: i.type,
          visible: i.offsetParent !== null
        }))
      };
    }) : [];

    return { subnavLinks, cards };
  });

  console.log('\nStep 2 Subnav items:', step2Info.subnavLinks);
  console.log('\nStep 2 Cards in DOM Order:');
  step2Info.cards.forEach((c, idx) => {
    console.log(`\nCard ${idx + 1}: id="${c.id}" offsetTop=${c.offsetTop} height=${c.height}`);
    console.log(`  Inputs (${c.inputs.length}):`, c.inputs.slice(0, 6).map(i => `${i.id || i.dataField || i.name} (${i.visible ? 'visible' : 'hidden'})`).join(', '));
  });

  await browser.close();
})();
