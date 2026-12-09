const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  console.log('================================================================');
  console.log('TASK 2.2 — EXHAUSTIVE REAL CHROME BROWSER VERIFICATION SUITE');
  console.log('================================================================\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Helper to load product for edit
  async function loadEditProduct() {
    await page.evaluate(() => {
      const loginScreen = document.getElementById('admin-login-screen');
      if (loginScreen) {
        loginScreen.classList.add('hidden');
        loginScreen.style.display = 'none';
      }
      const prods = window.DB ? DB.getProducts() : [];
      if (prods.length > 0) {
        AdminApp.navigate('edit', prods[0].id);
      }
    });
    await page.waitForTimeout(500);
  }

  await loadEditProduct();

  let allPassed = true;
  function report(name, passed, detail = '') {
    if (passed) {
      console.log(`  [PASS] ${name} ${detail ? '-> ' + detail : ''}`);
    } else {
      console.error(`  [FAIL] ${name} ${detail ? '-> ' + detail : ''}`);
      allPassed = false;
    }
  }

  async function navigateToStep(step) {
    if (step === 2) {
      await page.evaluate(() => {
        const inp1 = document.getElementById('input-custom-label-1');
        if (inp1) {
          inp1.value = 'Terlaris';
          inp1.dispatchEvent(new Event('input', { bubbles: true }));
        }
        window.goToStep(2);
      });
    } else {
      await page.evaluate(() => {
        window.goToStep(1);
      });
    }
    await page.waitForTimeout(400);
  }

  console.log('--- TEST 1 & 2: FOOTER BACKGROUND IDENTICAL & SOLID BRAND COLOR ---');
  await page.setViewportSize({ width: 1280, height: 800 });

  // Check Step 1
  await navigateToStep(1);

  const step1Data = await page.evaluate(() => {
    const f = document.getElementById('step1-footer-actions');
    const cs = window.getComputedStyle(f);
    const rootCs = window.getComputedStyle(document.documentElement);
    return {
      bg: cs.backgroundColor,
      borderTop: cs.borderTopWidth,
      borderRadius: cs.borderRadius,
      position: cs.position,
      primaryColor: rootCs.getPropertyValue('--color-primary').trim()
    };
  });

  report('Step 1 Footer Position is Fixed', step1Data.position === 'fixed', `pos: ${step1Data.position}`);
  report('Step 1 Footer Border Radius is 0', step1Data.borderRadius === '0px', `radius: ${step1Data.borderRadius}`);
  report('Step 1 Footer Border Top is 0px/none', step1Data.borderTop === '0px', `borderTopWidth: ${step1Data.borderTop}`);

  // Check Step 2
  await navigateToStep(2);

  const step2Data = await page.evaluate(() => {
    const f = document.getElementById('step2-footer-actions');
    const cs = window.getComputedStyle(f);
    const rootCs = window.getComputedStyle(document.documentElement);
    return {
      bg: cs.backgroundColor,
      borderTop: cs.borderTopWidth,
      borderRadius: cs.borderRadius,
      position: cs.position,
      primaryColor: rootCs.getPropertyValue('--color-primary').trim()
    };
  });

  report('Step 2 Footer Position is Fixed', step2Data.position === 'fixed', `pos: ${step2Data.position}`);
  report('Step 2 Footer Border Radius is 0', step2Data.borderRadius === '0px', `radius: ${step2Data.borderRadius}`);
  report('Step 2 Footer Border Top is 0px/none', step2Data.borderTop === '0px', `borderTopWidth: ${step2Data.borderTop}`);
  report('Step 1 and Step 2 Background Colors are EXACTLY IDENTICAL', step1Data.bg === step2Data.bg, `S1: ${step1Data.bg} === S2: ${step2Data.bg}`);

  console.log('\n--- TEST 3: DYNAMIC BRAND THEME CHANGE UPDATES BOTH FOOTERS ---');
  const testBrandColors = ['#6366f1', '#e11d48', '#0284c7'];
  for (const color of testBrandColors) {
    await page.evaluate((c) => {
      if (typeof DB !== 'undefined' && DB.updateSettings) {
        DB.updateSettings({ primary_color: c });
      }
      ProductForm.syncThemeCSSVariables();
    }, color);
    await page.waitForTimeout(300);

    const s2ThemeBg = await page.evaluate(() => {
      return window.getComputedStyle(document.getElementById('step2-footer-actions')).backgroundColor;
    });

    await navigateToStep(1);

    const s1ThemeBg = await page.evaluate(() => {
      return window.getComputedStyle(document.getElementById('step1-footer-actions')).backgroundColor;
    });

    const expRgb = await page.evaluate((c) => {
      const d = document.createElement('div');
      d.style.color = c;
      document.body.appendChild(d);
      const rgb = window.getComputedStyle(d).color;
      d.remove();
      return rgb;
    }, color);

    report(`Theme switch to ${color}`, s1ThemeBg === s2ThemeBg && s1ThemeBg === expRgb, `Both footers: ${s1ThemeBg} (exp: ${expRgb})`);
    await navigateToStep(2);
  }

  // Restore default theme
  await page.evaluate(() => {
    if (typeof DB !== 'undefined' && DB.updateSettings) {
      DB.updateSettings({ primary_color: '#33b589' });
    }
    ProductForm.syncThemeCSSVariables();
  });
  await page.waitForTimeout(300);

  console.log('\n--- TEST 4 & 5: CTA BUTTONS STYLING & CONTRAST (STEP 1 & STEP 2) ---');
  // Check Step 1 Buttons
  await navigateToStep(1);

  const step1Btns = await page.evaluate(() => {
    const cancel = document.getElementById('btn-step-1-cancel');
    const next = document.getElementById('btn-step-1-next');
    const cCs = window.getComputedStyle(cancel);
    const nCs = window.getComputedStyle(next);
    const nIcon = next.querySelector('i');
    const nIconCs = nIcon ? window.getComputedStyle(nIcon) : null;
    return {
      cancel: {
        bg: cCs.backgroundColor,
        color: cCs.color,
        borderWidth: cCs.borderTopWidth,
        borderColor: cCs.borderTopColor,
        shadow: cCs.boxShadow
      },
      next: {
        bg: nCs.backgroundColor,
        color: nCs.color,
        borderWidth: nCs.borderTopWidth,
        shadow: nCs.boxShadow,
        iconColor: nIconCs ? nIconCs.color : null
      }
    };
  });

  report('Step 1 Batal (Secondary): Transparent bg', step1Btns.cancel.bg === 'rgba(0, 0, 0, 0)' || step1Btns.cancel.bg === 'transparent', `bg: ${step1Btns.cancel.bg}`);
  report('Step 1 Batal (Secondary): White text', step1Btns.cancel.color === 'rgb(255, 255, 255)', `color: ${step1Btns.cancel.color}`);
  report('Step 1 Batal (Secondary): High contrast border', step1Btns.cancel.borderWidth === '1px' && step1Btns.cancel.borderColor.includes('255, 255, 255'), `border: ${step1Btns.cancel.borderColor}`);
  report('Step 1 Batal (Secondary): No shadow', step1Btns.cancel.shadow === 'none', `shadow: ${step1Btns.cancel.shadow}`);

  report('Step 1 Lanjutkan (Primary): Solid white bg', step1Btns.next.bg === 'rgb(255, 255, 255)', `bg: ${step1Btns.next.bg}`);
  report('Step 1 Lanjutkan (Primary): Brand color text', step1Btns.next.color === 'rgb(51, 181, 137)', `color: ${step1Btns.next.color}`);
  report('Step 1 Lanjutkan (Primary): Brand color icon', step1Btns.next.iconColor === 'rgb(51, 181, 137)', `iconColor: ${step1Btns.next.iconColor}`);
  report('Step 1 Lanjutkan (Primary): No border', step1Btns.next.borderWidth === '0px', `borderWidth: ${step1Btns.next.borderWidth}`);
  report('Step 1 Lanjutkan (Primary): No shadow', step1Btns.next.shadow === 'none', `shadow: ${step1Btns.next.shadow}`);

  // Check Step 2 Buttons
  await navigateToStep(2);

  const step2Btns = await page.evaluate(() => {
    const prev = document.getElementById('btn-step-2-prev');
    const draft = document.getElementById('btn-save-draft');
    const submit = document.getElementById('btn-submit-product');
    const pCs = window.getComputedStyle(prev);
    const dCs = window.getComputedStyle(draft);
    const sCs = window.getComputedStyle(submit);
    const sIcon = submit.querySelector('#btn-submit-icon');
    const sIconCs = sIcon ? window.getComputedStyle(sIcon) : null;
    return {
      prev: {
        bg: pCs.backgroundColor,
        color: pCs.color,
        borderWidth: pCs.borderTopWidth,
        borderColor: pCs.borderTopColor,
        shadow: pCs.boxShadow
      },
      draft: {
        bg: dCs.backgroundColor,
        color: dCs.color,
        borderWidth: dCs.borderTopWidth,
        borderColor: dCs.borderTopColor,
        shadow: dCs.boxShadow
      },
      submit: {
        bg: sCs.backgroundColor,
        color: sCs.color,
        borderWidth: sCs.borderTopWidth,
        shadow: sCs.boxShadow,
        iconColor: sIconCs ? sIconCs.color : null
      }
    };
  });

  report('Step 2 Kembali (Secondary): Transparent bg', step2Btns.prev.bg === 'rgba(0, 0, 0, 0)' || step2Btns.prev.bg === 'transparent', `bg: ${step2Btns.prev.bg}`);
  report('Step 2 Kembali (Secondary): White text', step2Btns.prev.color === 'rgb(255, 255, 255)', `color: ${step2Btns.prev.color}`);
  report('Step 2 Kembali (Secondary): High contrast border', step2Btns.prev.borderWidth === '1px' && step2Btns.prev.borderColor.includes('255, 255, 255'), `border: ${step2Btns.prev.borderColor}`);

  report('Step 2 Simpan Draf (Secondary): Transparent bg', step2Btns.draft.bg === 'rgba(0, 0, 0, 0)' || step2Btns.draft.bg === 'transparent', `bg: ${step2Btns.draft.bg}`);
  report('Step 2 Simpan Draf (Secondary): White text', step2Btns.draft.color === 'rgb(255, 255, 255)', `color: ${step2Btns.draft.color}`);
  report('Step 2 Simpan Draf (Secondary): High contrast border', step2Btns.draft.borderWidth === '1px' && step2Btns.draft.borderColor.includes('255, 255, 255'), `border: ${step2Btns.draft.borderColor}`);

  report('Step 2 Simpan Produk (Primary): Solid white bg', step2Btns.submit.bg === 'rgb(255, 255, 255)', `bg: ${step2Btns.submit.bg}`);
  report('Step 2 Simpan Produk (Primary): Brand color text', step2Btns.submit.color === 'rgb(51, 181, 137)', `color: ${step2Btns.submit.color}`);
  report('Step 2 Simpan Produk (Primary): Brand color icon', step2Btns.submit.iconColor === 'rgb(51, 181, 137)', `iconColor: ${step2Btns.submit.iconColor}`);
  report('Step 2 Simpan Produk (Primary): No border', step2Btns.submit.borderWidth === '0px', `borderWidth: ${step2Btns.submit.borderWidth}`);

  console.log('\n--- TEST 6: BUTTON HOVER & ACTIVE INTERACTIONS ---');
  await page.hover('#btn-step-2-prev');
  await page.waitForTimeout(250);
  const prevHoverBg = await page.evaluate(() => {
    return window.getComputedStyle(document.getElementById('btn-step-2-prev')).backgroundColor;
  });
  report('Step 2 Kembali Hover overlay applied', prevHoverBg.includes('rgba(255, 255, 255,'), `hoverBg: ${prevHoverBg}`);

  await page.hover('#btn-submit-product');
  await page.waitForTimeout(250);
  const submitHoverBg = await page.evaluate(() => {
    return window.getComputedStyle(document.getElementById('btn-submit-product')).backgroundColor;
  });
  report('Step 2 Simpan Produk Hover subtle adjustment', submitHoverBg === 'rgb(248, 250, 252)', `hoverBg: ${submitHoverBg}`);

  console.log('\n--- TEST 7 & 8: CONDITIONAL SHADOW (TOP VS BOTTOM SCROLL) ---');
  // Scroll to top: there is content below, shadow must be active
  await page.evaluate(() => {
    const vp = document.getElementById('admin-main-viewport');
    vp.scrollTo({ top: 0, behavior: 'instant' });
    ProductForm.updateFooterScrollShadow();
  });
  await page.waitForTimeout(200);

  const shadowAtTop = await page.evaluate(() => {
    const f = document.getElementById('step2-footer-actions');
    const cs = window.getComputedStyle(f);
    return {
      hasShadowClass: f.classList.contains('has-scroll-shadow'),
      boxShadow: cs.boxShadow
    };
  });
  report('Conditional Shadow ACTIVE when scrolled to top with content below', shadowAtTop.hasShadowClass && shadowAtTop.boxShadow !== 'none', `boxShadow: ${shadowAtTop.boxShadow}`);

  // Scroll to bottom: no content below, shadow must be REMOVED
  await page.evaluate(() => {
    const vp = document.getElementById('admin-main-viewport');
    vp.scrollTo({ top: vp.scrollHeight, behavior: 'instant' });
    ProductForm.updateFooterScrollShadow();
  });
  await page.waitForTimeout(200);

  const shadowAtBottom = await page.evaluate(() => {
    const f = document.getElementById('step2-footer-actions');
    const cs = window.getComputedStyle(f);
    return {
      hasShadowClass: f.classList.contains('has-scroll-shadow'),
      boxShadow: cs.boxShadow
    };
  });
  report('Conditional Shadow REMOVED (none) when scrolled to bottom', !shadowAtBottom.hasShadowClass && shadowAtBottom.boxShadow === 'none', `boxShadow: ${shadowAtBottom.boxShadow}`);

  console.log('\n--- TEST 9, 10, 11: SIDEBAR, DRAWER, & RESOLUTIONS (1024, 1280, 1366) ---');
  const resolutions = [1024, 1280, 1366];
  for (const w of resolutions) {
    await page.setViewportSize({ width: w, height: 800 });

    // Sidebar collapsed, drawer closed
    await page.evaluate(() => {
      document.getElementById('admin-main-sidebar')?.classList.remove('is-expanded');
      const d = document.getElementById('desktop-preview-sidebar');
      if (d) { d.classList.remove('translate-x-0'); d.classList.add('translate-x-full'); }
    });
    await page.waitForTimeout(350);

    let rect = await page.evaluate(() => document.getElementById('step2-footer-actions').getBoundingClientRect());
    report(`Res ${w}px: SB collapsed + Drawer closed`, rect.left === 72 && Math.round(rect.right) === w, `[${rect.left}px - ${Math.round(rect.right)}px]`);

    // Sidebar expanded, drawer closed
    await page.evaluate(() => {
      document.getElementById('admin-main-sidebar')?.classList.add('is-expanded');
    });
    await page.waitForTimeout(350);

    rect = await page.evaluate(() => document.getElementById('step2-footer-actions').getBoundingClientRect());
    report(`Res ${w}px: SB expanded + Drawer closed`, rect.left === 256 && Math.round(rect.right) === w, `[${rect.left}px - ${Math.round(rect.right)}px]`);

    // Sidebar expanded, drawer open
    const expDrawerW = w >= 1280 ? 340 : 320;
    await page.evaluate(() => {
      const d = document.getElementById('desktop-preview-sidebar');
      if (d) { d.classList.remove('translate-x-full'); d.classList.add('translate-x-0'); }
    });
    await page.waitForTimeout(350);

    rect = await page.evaluate(() => document.getElementById('step2-footer-actions').getBoundingClientRect());
    report(`Res ${w}px: SB expanded + Drawer open`, rect.left === 256 && Math.round(rect.right) === (w - expDrawerW), `[${rect.left}px - ${Math.round(rect.right)}px] (expected right: ${w - expDrawerW})`);
  }

  console.log('\n--- TEST 12: MOBILE PROTECTION (< 1024px) ---');
  await page.setViewportSize({ width: 375, height: 667 });
  await navigateToStep(1);

  const mobS1 = await page.evaluate(() => {
    const f = document.getElementById('step1-footer-actions');
    const cs = window.getComputedStyle(f);
    const cancel = document.getElementById('btn-step-1-cancel');
    const next = document.getElementById('btn-step-1-next');
    return {
      position: cs.position,
      bg: cs.backgroundColor,
      borderRadius: cs.borderRadius,
      cancelColor: window.getComputedStyle(cancel).color,
      nextBg: window.getComputedStyle(next).backgroundColor,
      nextColor: window.getComputedStyle(next).color
    };
  });

  report('Mobile Step 1 Footer position is STATIC', mobS1.position === 'static', `pos: ${mobS1.position}`);
  report('Mobile Step 1 Footer background is WHITE', mobS1.bg === 'rgb(255, 255, 255)', `bg: ${mobS1.bg}`);
  report('Mobile Step 1 Footer radius is 8px', mobS1.borderRadius === '8px', `radius: ${mobS1.borderRadius}`);
  report('Mobile Step 1 CTA button has brand background', mobS1.nextBg === 'rgb(51, 181, 137)', `nextBg: ${mobS1.nextBg}`);
  report('Mobile Step 1 CTA button has white text', mobS1.nextColor === 'rgb(255, 255, 255)', `nextColor: ${mobS1.nextColor}`);

  await navigateToStep(2);

  const mobS2 = await page.evaluate(() => {
    const f = document.getElementById('step2-footer-actions');
    const cs = window.getComputedStyle(f);
    const prev = document.getElementById('btn-step-2-prev');
    const submit = document.getElementById('btn-submit-product');
    return {
      position: cs.position,
      bg: cs.backgroundColor,
      borderRadius: cs.borderRadius,
      prevColor: window.getComputedStyle(prev).color,
      submitBg: window.getComputedStyle(submit).backgroundColor,
      submitColor: window.getComputedStyle(submit).color
    };
  });

  report('Mobile Step 2 Footer position is STATIC', mobS2.position === 'static', `pos: ${mobS2.position}`);
  report('Mobile Step 2 Footer background is WHITE', mobS2.bg === 'rgb(255, 255, 255)', `bg: ${mobS2.bg}`);
  report('Mobile Step 2 Footer radius is 8px', mobS2.borderRadius === '8px', `radius: ${mobS2.borderRadius}`);
  report('Mobile Step 2 CTA button has brand background', mobS2.submitBg === 'rgb(51, 181, 137)', `submitBg: ${mobS2.submitBg}`);
  report('Mobile Step 2 CTA button has white text', mobS2.submitColor === 'rgb(255, 255, 255)', `submitColor: ${mobS2.submitColor}`);

  await browser.close();

  console.log('\n================================================================');
  if (allPassed) {
    console.log('>>> ALL 12 EXHAUSTIVE REAL-BROWSER TEST SUITES PASSED! <<<');
  } else {
    console.error('>>> SOME TESTS FAILED! CHECK OUTPUT ABOVE! <<<');
    process.exit(1);
  }
  console.log('================================================================');
})();
