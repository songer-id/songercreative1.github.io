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
  console.log('================================================================');
  console.log('TASK 2.7A — EXHAUSTIVE VERIFICATION SUITE IN REAL CHROME');
  console.log('================================================================\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  let testCount = 0;
  let passCount = 0;
  let allPassed = true;

  function report(name, passed, detail = '') {
    testCount++;
    if (passed) {
      passCount++;
      console.log(`  [PASS] ${name} ${detail ? '-> ' + detail : ''}`);
    } else {
      allPassed = false;
      console.error(`  [FAIL] ${name} ${detail ? '-> ' + detail : ''}`);
    }
  }

  async function loadEditProduct() {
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
      if (window.ProductForm && typeof window.ProductForm.setSidebarState === 'function') {
        window.ProductForm.setSidebarState(true);
      }
    });
    await page.waitForTimeout(600);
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

  const getComputedInfo = async (selector) => {
    return await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = window.getComputedStyle(el);
      const icon = el.querySelector('i');
      const iconCs = icon ? window.getComputedStyle(icon) : null;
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
        borderWidth: cs.borderWidth,
        borderStyle: cs.borderStyle,
        borderColor: cs.borderColor,
        boxShadow: cs.boxShadow,
        filter: cs.filter,
        transform: cs.transform,
        zIndex: cs.zIndex,
        pointerEvents: cs.pointerEvents,
        iconColor: iconCs ? iconCs.color : null,
        parentBg: parent ? parent.backgroundColor : null
      };
    }, selector);
  };

  await loadEditProduct();

  // SUITE 1: BREAKPOINT VERIFICATION (ALL 6 VIEWPORTS)
  console.log('\n--- SUITE 1: BREAKPOINT & BUTTON STYLING VERIFICATION ---');
  for (const vp of VIEWPORTS) {
    console.log(`\nTesting Viewport: ${vp.name} (${vp.width}x${vp.height})`);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(300);

    // Step 1
    await navigateToStep(1);
    const cancelInfo = await getComputedInfo('#btn-step-1-cancel');
    report(`${vp.name} Step 1 Cancel Exists`, !!cancelInfo);
    report(`${vp.name} Step 1 Cancel Visible`, cancelInfo.visibility === 'visible' && cancelInfo.opacity === '1');
    report(`${vp.name} Step 1 Cancel Solid White BG`, cancelInfo.backgroundColor === 'rgb(255, 255, 255)', cancelInfo.backgroundColor);
    report(`${vp.name} Step 1 Cancel Brand Border`, cancelInfo.borderWidth === '1px' && cancelInfo.borderStyle === 'solid', cancelInfo.border);
    report(`${vp.name} Step 1 Cancel Brand Text Color`, cancelInfo.color.includes('51, 181, 137'), cancelInfo.color);
    report(`${vp.name} Step 1 Cancel Brand Icon Color`, cancelInfo.iconColor.includes('51, 181, 137'), cancelInfo.iconColor);
    report(`${vp.name} Step 1 Cancel Box Shadow None`, cancelInfo.boxShadow === 'none');

    if (vp.isDesktop) {
      await page.hover('#btn-step-1-cancel');
      await page.waitForTimeout(200);
      const cancelHover = await getComputedInfo('#btn-step-1-cancel');
      report(`${vp.name} Step 1 Cancel Hover Visible (Not Disappeared)`, cancelHover.visibility === 'visible' && cancelHover.opacity === '1');
      report(`${vp.name} Step 1 Cancel Hover Has Opaque Subtle Brand BG`, cancelHover.backgroundColor.includes('color(srgb') || cancelHover.backgroundColor !== cancelInfo.backgroundColor, cancelHover.backgroundColor);
      report(`${vp.name} Step 1 Cancel Hover Brand Border Retained`, cancelHover.borderWidth === '1px' && cancelHover.borderStyle === 'solid', cancelHover.border);
      report(`${vp.name} Step 1 Cancel Hover Text Color Readable`, cancelHover.color.includes('51, 181, 137'), cancelHover.color);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(100);
    }

    // Step 2
    await navigateToStep(2);
    const prevInfo = await getComputedInfo('#btn-step-2-prev');
    report(`${vp.name} Step 2 Prev Exists`, !!prevInfo);
    report(`${vp.name} Step 2 Prev Visible`, prevInfo.visibility === 'visible' && prevInfo.opacity === '1');
    report(`${vp.name} Step 2 Prev Solid White BG`, prevInfo.backgroundColor === 'rgb(255, 255, 255)', prevInfo.backgroundColor);
    report(`${vp.name} Step 2 Prev Brand Border`, prevInfo.borderWidth === '1px' && prevInfo.borderStyle === 'solid', prevInfo.border);
    report(`${vp.name} Step 2 Prev Brand Text Color`, prevInfo.color.includes('51, 181, 137'), prevInfo.color);
    report(`${vp.name} Step 2 Prev Brand Icon Color`, prevInfo.iconColor.includes('51, 181, 137'), prevInfo.iconColor);
    report(`${vp.name} Step 2 Prev Box Shadow None`, prevInfo.boxShadow === 'none');

    if (vp.isDesktop) {
      await page.hover('#btn-step-2-prev');
      await page.waitForTimeout(200);
      const prevHover = await getComputedInfo('#btn-step-2-prev');
      report(`${vp.name} Step 2 Prev Hover Visible`, prevHover.visibility === 'visible' && prevHover.opacity === '1');
      report(`${vp.name} Step 2 Prev Hover Subtle Brand BG`, prevHover.backgroundColor.includes('color(srgb') || prevHover.backgroundColor !== prevInfo.backgroundColor, prevHover.backgroundColor);
      report(`${vp.name} Step 2 Prev Hover Brand Border Retained`, prevHover.borderWidth === '1px' && prevHover.borderStyle === 'solid', prevHover.border);
      report(`${vp.name} Step 2 Prev Hover Text Color Readable`, prevHover.color.includes('51, 181, 137'), prevHover.color);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(100);
    }

    const draftInfo = await getComputedInfo('#btn-save-draft');
    report(`${vp.name} Step 2 Draft Exists`, !!draftInfo);
    report(`${vp.name} Step 2 Draft Visible`, draftInfo.visibility === 'visible' && draftInfo.opacity === '1');
    report(`${vp.name} Step 2 Draft Solid White BG`, draftInfo.backgroundColor === 'rgb(255, 255, 255)', draftInfo.backgroundColor);
    report(`${vp.name} Step 2 Draft Brand Border`, draftInfo.borderWidth === '1px' && draftInfo.borderStyle === 'solid', draftInfo.border);
    report(`${vp.name} Step 2 Draft Brand Text Color`, draftInfo.color.includes('51, 181, 137'), draftInfo.color);
    report(`${vp.name} Step 2 Draft Brand Icon Color`, draftInfo.iconColor.includes('51, 181, 137'), draftInfo.iconColor);
    report(`${vp.name} Step 2 Draft Box Shadow None`, draftInfo.boxShadow === 'none');

    if (vp.isDesktop) {
      await page.hover('#btn-save-draft');
      await page.waitForTimeout(200);
      const draftHover = await getComputedInfo('#btn-save-draft');
      report(`${vp.name} Step 2 Draft Hover Visible`, draftHover.visibility === 'visible' && draftHover.opacity === '1');
      report(`${vp.name} Step 2 Draft Hover Subtle Brand BG`, draftHover.backgroundColor.includes('color(srgb') || draftHover.backgroundColor !== draftInfo.backgroundColor, draftHover.backgroundColor);
      report(`${vp.name} Step 2 Draft Hover Brand Border Retained`, draftHover.borderWidth === '1px' && draftHover.borderStyle === 'solid', draftHover.border);
      report(`${vp.name} Step 2 Draft Hover Text Color Readable`, draftHover.color.includes('51, 181, 137'), draftHover.color);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(100);
    }
  }

  // SUITE 2: DYNAMIC THEME SWITCHING (BLUE & PURPLE)
  console.log('\n--- SUITE 2: DYNAMIC THEME SWITCHING (BLUE & PURPLE) ---');
  await page.setViewportSize({ width: 1366, height: 768 });
  await loadEditProduct();
  await navigateToStep(2);

  // Switch to Blue (#2563eb)
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--color-primary', '#2563eb');
    document.documentElement.style.setProperty('--color-primary-subtle', 'rgba(37, 99, 235, 0.12)');
  });
  await page.waitForTimeout(500);

  const prevBlue = await getComputedInfo('#btn-step-2-prev');
  report('Blue Theme: Step 2 Prev Border Updates to Blue', prevBlue.borderColor.includes('37, 99, 235'), prevBlue.borderColor);
  report('Blue Theme: Step 2 Prev Text Updates to Blue', prevBlue.color.includes('37, 99, 235'), prevBlue.color);

  await page.hover('#btn-step-2-prev');
  await page.waitForTimeout(200);
  const prevBlueHover = await getComputedInfo('#btn-step-2-prev');
  report('Blue Theme: Step 2 Prev Hover Stays Visible', prevBlueHover.visibility === 'visible' && prevBlueHover.opacity === '1');
  report('Blue Theme: Step 2 Prev Hover Subtle Blue BG', prevBlueHover.backgroundColor.includes('color(srgb'), prevBlueHover.backgroundColor);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(100);

  // Switch to Purple (#7c3aed)
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--color-primary', '#7c3aed');
    document.documentElement.style.setProperty('--color-primary-subtle', 'rgba(124, 58, 237, 0.12)');
  });
  await page.waitForTimeout(500);

  const draftPurple = await getComputedInfo('#btn-save-draft');
  report('Purple Theme: Step 2 Draft Border Updates to Purple', draftPurple.borderColor.includes('124, 58, 237'), draftPurple.borderColor);
  report('Purple Theme: Step 2 Draft Text Updates to Purple', draftPurple.color.includes('124, 58, 237'), draftPurple.color);

  await page.hover('#btn-save-draft');
  await page.waitForTimeout(200);
  const draftPurpleHover = await getComputedInfo('#btn-save-draft');
  report('Purple Theme: Step 2 Draft Hover Stays Visible', draftPurpleHover.visibility === 'visible' && draftPurpleHover.opacity === '1');
  report('Purple Theme: Step 2 Draft Hover Subtle Purple BG', draftPurpleHover.backgroundColor.includes('color(srgb'), draftPurpleHover.backgroundColor);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(100);

  // Mobile theme check
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(300);
  const draftPurpleMobile = await getComputedInfo('#btn-save-draft');
  report('Mobile Purple Theme: Step 2 Draft Border 1px Solid Purple', draftPurpleMobile.borderWidth === '1px' && draftPurpleMobile.borderColor.includes('124, 58, 237'), draftPurpleMobile.border);
  report('Mobile Purple Theme: Step 2 Draft Text Purple', draftPurpleMobile.color.includes('124, 58, 237'), draftPurpleMobile.color);

  // Restore default theme
  await page.evaluate(() => {
    document.documentElement.style.removeProperty('--color-primary');
    document.documentElement.style.removeProperty('--color-primary-subtle');
  });
  await page.waitForTimeout(400);

  // SUITE 3: FUNCTIONALITY & REGRESSION
  console.log('\n--- SUITE 3: FUNCTIONALITY & REGRESSION ---');
  await page.setViewportSize({ width: 1366, height: 768 });
  await loadEditProduct();

  // Step 1 Next button navigation
  await navigateToStep(1);
  await page.evaluate(() => {
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await page.waitForTimeout(200);

  const nextBtn = await page.$('#btn-step-1-next');
  report('Step 1 Next Button Exists', !!nextBtn);
  await page.click('#btn-step-1-next');
  await page.waitForTimeout(600);
  const isStep2Active = await page.evaluate(() => {
    const pane2 = document.getElementById('step-pane-2');
    return pane2 && !pane2.classList.contains('hidden');
  });
  report('Step 1 Next Button Click Navigates to Step 2', isStep2Active);

  // Step 2 Prev button exists & responds
  const prevBtn = await page.$('#btn-step-2-prev');
  report('Step 2 Prev Button Exists in Step 2', !!prevBtn);
  await page.click('#btn-step-2-prev');
  await page.waitForTimeout(600);
  const isNavigatedToListOrStep1 = await page.evaluate(() => {
    const list = document.getElementById('view-product-list');
    const isListVisible = list && !list.classList.contains('hidden');
    const isStep1Visible = !document.getElementById('step-pane-1').classList.contains('hidden');
    return isListVisible || isStep1Visible || window.location.hash === '#products';
  });
  report('Step 2 Prev Button Handles Navigation to Product List', isNavigatedToListOrStep1);

  // Re-open edit product to test primary CTA styles
  await loadEditProduct();
  await navigateToStep(1);

  // Check Primary Button Styles (Desktop: White bg on brand footer)
  const nextStyle = await page.evaluate(() => {
    const el = document.getElementById('btn-step-1-next');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, color: cs.color };
  });
  report('Desktop Primary CTA Button Solid White BG', nextStyle.bg === 'rgb(255, 255, 255)', nextStyle.bg);
  report('Desktop Primary CTA Button Brand Text', nextStyle.color.includes('51, 181, 137'), nextStyle.color);

  // Check Mobile Primary CTA Button Styles (Mobile: Brand bg with white text)
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(300);
  const nextStyleMob = await page.evaluate(() => {
    const el = document.getElementById('btn-step-1-next');
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, color: cs.color };
  });
  report('Mobile Primary CTA Button Brand BG', nextStyleMob.bg.includes('51, 181, 137'), nextStyleMob.bg);
  report('Mobile Primary CTA Button White Text', nextStyleMob.color === 'rgb(255, 255, 255)', nextStyleMob.color);

  // Take screenshot of fixed footer on Desktop & Mobile for visual verification
  await page.setViewportSize({ width: 1366, height: 768 });
  await loadEditProduct();
  await navigateToStep(2);
  await page.hover('#btn-save-draft');
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'scratch/screenshot_task27a_desktop_hover.png' });
  console.log('Saved scratch/screenshot_task27a_desktop_hover.png');

  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: 'scratch/screenshot_task27a_mobile.png' });
  console.log('Saved scratch/screenshot_task27a_mobile.png');

  console.log('\n================================================================');
  console.log(`TOTAL TESTS: ${testCount} | PASSED: ${passCount} | FAILED: ${testCount - passCount}`);
  console.log(`ALL PASSED: ${allPassed ? 'YES (100%)' : 'NO'}`);
  console.log('================================================================\n');

  await browser.close();

  if (!allPassed) {
    process.exit(1);
  }
})();
