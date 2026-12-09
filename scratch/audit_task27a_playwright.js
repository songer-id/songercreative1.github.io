const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  const url = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  console.log('Navigating to:', url);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Setup admin navigation
  await page.evaluate(() => {
    const loginScreen = document.getElementById('admin-login-screen');
    if (loginScreen) {
      loginScreen.classList.add('hidden');
      loginScreen.style.display = 'none';
    }
    const app = document.getElementById('admin-app');
    if (app) app.classList.remove('hidden');
    const prods = window.DB ? DB.getProducts() : [];
    if (prods.length > 0) {
      AdminApp.navigate('edit', prods[0].id);
    } else {
      AdminApp.navigate('create');
    }
  });
  await page.waitForTimeout(800);

  const getComputedInfo = async (selector) => {
    return await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const parent = el.parentElement ? window.getComputedStyle(el.parentElement) : null;
      const grandparent = el.parentElement && el.parentElement.parentElement ? window.getComputedStyle(el.parentElement.parentElement) : null;
      return {
        selector: sel,
        exists: true,
        text: el.innerText.trim(),
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height, top: rect.top, bottom: rect.bottom },
        display: cs.display,
        visibility: cs.visibility,
        opacity: cs.opacity,
        backgroundColor: cs.backgroundColor,
        color: cs.color,
        border: cs.border,
        boxShadow: cs.boxShadow,
        filter: cs.filter,
        transform: cs.transform,
        zIndex: cs.zIndex,
        pointerEvents: cs.pointerEvents,
        parentBg: parent ? parent.backgroundColor : null,
        grandparentBg: grandparent ? grandparent.backgroundColor : null
      };
    }, selector);
  };

  console.log('\n================ DESKTOP (1366px) STEP 1 ================');
  console.log('STEP 1 CANCEL (Normal):', await getComputedInfo('#btn-step-1-cancel'));
  await page.hover('#btn-step-1-cancel');
  await page.waitForTimeout(300);
  console.log('STEP 1 CANCEL (Hover):', await getComputedInfo('#btn-step-1-cancel'));

  // Go to Step 2 using window.goToStep(2)
  await page.evaluate(() => {
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
  });
  await page.waitForTimeout(800);

  console.log('\n================ DESKTOP (1366px) STEP 2 ================');
  console.log('STEP 2 PREV (Normal):', await getComputedInfo('#btn-step-2-prev'));
  await page.hover('#btn-step-2-prev');
  await page.waitForTimeout(300);
  console.log('STEP 2 PREV (Hover):', await getComputedInfo('#btn-step-2-prev'));

  console.log('STEP 2 SAVE DRAFT (Normal):', await getComputedInfo('#btn-save-draft'));
  await page.hover('#btn-save-draft');
  await page.waitForTimeout(300);
  console.log('STEP 2 SAVE DRAFT (Hover):', await getComputedInfo('#btn-save-draft'));

  // Take screenshot of Step 2 hover
  await page.screenshot({ path: 'scratch/screenshot_desktop_hover.png' });
  console.log('Screenshot saved to scratch/screenshot_desktop_hover.png');

  // Now test mobile viewports
  console.log('\n================ MOBILE (375px) ================');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(500);

  console.log('STEP 2 PREV MOBILE (Normal):', await getComputedInfo('#btn-step-2-prev'));
  console.log('STEP 2 DRAFT MOBILE (Normal):', await getComputedInfo('#btn-save-draft'));

  // Go back to Step 1
  await page.evaluate(() => {
    window.goToStep(1);
  });
  await page.waitForTimeout(500);
  console.log('STEP 1 CANCEL MOBILE (Normal):', await getComputedInfo('#btn-step-1-cancel'));

  await browser.close();
})();
