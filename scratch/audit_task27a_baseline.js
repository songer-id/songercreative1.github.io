const { chromium } = require('playwright');
const path = require('path');

const VIEWPORTS = [
  { name: 'Desktop 1366px', width: 1366, height: 768, isDesktop: true },
  { name: 'Desktop 1280px', width: 1280, height: 800, isDesktop: true },
  { name: 'Desktop 1024px', width: 1024, height: 768, isDesktop: true },
  { name: 'Tablet 768px', width: 768, height: 1024, isDesktop: false },
  { name: 'Mobile 390px', width: 390, height: 844, isDesktop: false },
  { name: 'Mobile 375px', width: 375, height: 812, isDesktop: false },
];

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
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
      return {
        selector: sel,
        exists: true,
        text: el.innerText.trim(),
        rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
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
        parentBg: parent ? parent.backgroundColor : null
      };
    }, selector);
  };

  const results = {};

  for (const vp of VIEWPORTS) {
    console.log(`\n================ AUDIT VIEWPORT: ${vp.name} ================`);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(400);

    // STEP 1
    await page.evaluate(() => window.goToStep(1));
    await page.waitForTimeout(400);

    const step1CancelNormal = await getComputedInfo('#btn-step-1-cancel');
    let step1CancelHover = null;
    if (vp.isDesktop) {
      await page.hover('#btn-step-1-cancel');
      await page.waitForTimeout(200);
      step1CancelHover = await getComputedInfo('#btn-step-1-cancel');
      // Unhover
      await page.mouse.move(0, 0);
      await page.waitForTimeout(100);
    }

    // STEP 2
    await page.evaluate(() => {
      const inp1 = document.getElementById('input-custom-label-1');
      if (inp1) {
        inp1.value = 'Terlaris';
        inp1.dispatchEvent(new Event('input', { bubbles: true }));
      }
      window.goToStep(2);
    });
    await page.waitForTimeout(500);

    const step2PrevNormal = await getComputedInfo('#btn-step-2-prev');
    let step2PrevHover = null;
    if (vp.isDesktop) {
      await page.hover('#btn-step-2-prev');
      await page.waitForTimeout(200);
      step2PrevHover = await getComputedInfo('#btn-step-2-prev');
      await page.mouse.move(0, 0);
      await page.waitForTimeout(100);
    }

    const step2DraftNormal = await getComputedInfo('#btn-save-draft');
    let step2DraftHover = null;
    if (vp.isDesktop) {
      await page.hover('#btn-save-draft');
      await page.waitForTimeout(200);
      step2DraftHover = await getComputedInfo('#btn-save-draft');
      await page.mouse.move(0, 0);
      await page.waitForTimeout(100);
    }

    results[vp.name] = {
      step1Cancel: { normal: step1CancelNormal, hover: step1CancelHover },
      step2Prev: { normal: step2PrevNormal, hover: step2PrevHover },
      step2Draft: { normal: step2DraftNormal, hover: step2DraftHover }
    };

    console.log(`  Step 1 Cancel: border="${step1CancelNormal.border}", bg="${step1CancelNormal.backgroundColor}"` + 
      (step1CancelHover ? `, hoverBg="${step1CancelHover.backgroundColor}"` : ''));
    console.log(`  Step 2 Prev:   border="${step2PrevNormal.border}", bg="${step2PrevNormal.backgroundColor}"` + 
      (step2PrevHover ? `, hoverBg="${step2PrevHover.backgroundColor}"` : ''));
    console.log(`  Step 2 Draft:  border="${step2DraftNormal.border}", bg="${step2DraftNormal.backgroundColor}"` + 
      (step2DraftHover ? `, hoverBg="${step2DraftHover.backgroundColor}"` : ''));
  }

  const fs = require('fs');
  fs.writeFileSync('scratch/baseline_audit_results.json', JSON.stringify(results, null, 2));
  console.log('\nWrote full audit to scratch/baseline_audit_results.json');

  await browser.close();
})();
