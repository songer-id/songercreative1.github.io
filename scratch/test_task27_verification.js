const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  console.log('================================================================');
  console.log('TASK 2.7 — REAL CHROME BROWSER VERIFICATION SUITE');
  console.log('================================================================\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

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
      }
      if (window.ProductForm && typeof window.ProductForm.setSidebarState === 'function') {
        window.ProductForm.setSidebarState(true);
      }
    });
    await page.waitForTimeout(500);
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
    await page.waitForTimeout(500);
  }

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

  await loadEditProduct();

  // =========================================================================
  // TEST SUITE 1: PRE-ORDER HELPER CLEANUP & FUNCTIONALITY
  // =========================================================================
  console.log('\n--- TEST SUITE 1: PRE-ORDER HELPER REMOVAL & PO FUNCTIONALITY ---');
  await navigateToStep(2);

  const poCheck = await page.evaluate(() => {
    const toggle = document.getElementById('toggle-is-preorder');
    const containerDays = document.getElementById('container-preorder-days');
    const inputDays = document.getElementById('input-preorder-days');
    
    // Check if helper text is present anywhere in DOM
    const bodyText = document.body.innerText || '';
    const hasHelperText = bodyText.includes('Aktifkan jika produk memerlukan waktu pengerjaan / inden sebelum dikirim.');
    
    // Check toggle parent for any paragraph
    const toggleParent = toggle ? toggle.closest('.flex.items-center.justify-between') : null;
    const pTags = toggleParent ? Array.from(toggleParent.querySelectorAll('p')).map(p => p.textContent.trim()) : [];

    return {
      toggleExists: Boolean(toggle),
      containerDaysExists: Boolean(containerDays),
      inputDaysExists: Boolean(inputDays),
      hasHelperText,
      pTags
    };
  });

  report('Pre-Order: Helper text is completely absent from DOM', !poCheck.hasHelperText);
  report('Pre-Order: Toggle label has no lingering helper paragraph', poCheck.pTags.length === 0, `found ${poCheck.pTags.length} p tags`);
  report('Pre-Order: Toggle input element exists', poCheck.toggleExists);
  report('Pre-Order: Estimation days container exists', poCheck.containerDaysExists);
  report('Pre-Order: Estimation days input exists', poCheck.inputDaysExists);

  // Test toggling PO on and off
  const poToggleTest = await page.evaluate(() => {
    const toggle = document.getElementById('toggle-is-preorder');
    const containerDays = document.getElementById('container-preorder-days');
    const inputDays = document.getElementById('input-preorder-days');

    // Toggle ON
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
    const isVisibleWhenOn = !containerDays.classList.contains('hidden');

    // Change days value
    inputDays.value = '14';
    inputDays.dispatchEvent(new Event('input', { bubbles: true }));
    if (typeof ProductForm.syncStateFromDOM === 'function') ProductForm.syncStateFromDOM();

    // Toggle OFF
    toggle.checked = false;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
    const isHiddenWhenOff = containerDays.classList.contains('hidden');
    if (typeof ProductForm.syncStateFromDOM === 'function') ProductForm.syncStateFromDOM();

    // Toggle back ON and set 21 days for persistence test
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
    inputDays.value = '21';
    inputDays.dispatchEvent(new Event('input', { bubbles: true }));
    if (typeof ProductForm.syncStateFromDOM === 'function') ProductForm.syncStateFromDOM();

    return {
      isVisibleWhenOn,
      inputDaysVal: inputDays.value,
      isHiddenWhenOff
    };
  });

  report('Pre-Order: Container days displays when toggle is ON', poToggleTest.isVisibleWhenOn);
  report('Pre-Order: Days input value is 21', poToggleTest.inputDaysVal === '21', `got: ${poToggleTest.inputDaysVal}`);
  report('Pre-Order: Container days hides when toggle is OFF', poToggleTest.isHiddenWhenOff);

  // Save draft and reload product to test persistence
  await page.evaluate(() => {
    const btnDraft = document.getElementById('btn-save-draft');
    if (btnDraft) btnDraft.click();
  });
  await page.waitForTimeout(600);

  // Re-open edit product to verify data is loaded back
  await loadEditProduct();
  await navigateToStep(2);

  const poReloadCheck = await page.evaluate(() => {
    const toggle = document.getElementById('toggle-is-preorder');
    const inputDays = document.getElementById('input-preorder-days');
    return {
      isChecked: toggle ? toggle.checked : false,
      days: inputDays ? inputDays.value : null
    };
  });

  report('Pre-Order Persistence: Product reloads with PO toggle ON', poReloadCheck.isChecked === true);
  report('Pre-Order Persistence: Product reloads with 21 days', poReloadCheck.days === '21', `got: ${poReloadCheck.days}`);

  // =========================================================================
  // TEST SUITE 2: DESKTOP FOOTER ACTION BUTTONS BORDER & STYLING
  // =========================================================================
  console.log('\n--- TEST SUITE 2: DESKTOP FOOTER ACTION BUTTONS BORDER & BRAND COLOR ---');

  // Step 1: Check Batal button
  await navigateToStep(1);

  const step1BtnInfo = await page.evaluate(() => {
    const btn = document.getElementById('btn-step-1-cancel');
    const icon = btn ? btn.querySelector('i') : null;
    const cs = btn ? window.getComputedStyle(btn) : null;
    const iconCs = icon ? window.getComputedStyle(icon) : null;
    const rootPrimary = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    const rect = btn ? btn.getBoundingClientRect() : null;

    return {
      exists: Boolean(btn),
      bgColor: cs ? cs.backgroundColor : null,
      borderTopWidth: cs ? cs.borderTopWidth : null,
      borderTopStyle: cs ? cs.borderTopStyle : null,
      borderTopColor: cs ? cs.borderTopColor : null,
      textColor: cs ? cs.color : null,
      iconColor: iconCs ? iconCs.color : null,
      boxShadow: cs ? cs.boxShadow : null,
      rootPrimary,
      width: rect ? rect.width : 0,
      height: rect ? rect.height : 0
    };
  });

  report('Step 1 Batal: Button Exists', step1BtnInfo.exists);
  report('Step 1 Batal: Background Solid White', step1BtnInfo.bgColor === 'rgb(255, 255, 255)', `got: ${step1BtnInfo.bgColor}`);
  report('Step 1 Batal: Border Width is 1px', step1BtnInfo.borderTopWidth === '1px', `got: ${step1BtnInfo.borderTopWidth}`);
  report('Step 1 Batal: Border Style is Solid', step1BtnInfo.borderTopStyle === 'solid', `got: ${step1BtnInfo.borderTopStyle}`);
  report('Step 1 Batal: Border Color Matches Brand Primary', step1BtnInfo.borderTopColor === step1BtnInfo.rootPrimary || step1BtnInfo.borderTopColor.includes('51, 181, 137'), `got: ${step1BtnInfo.borderTopColor}`);
  report('Step 1 Batal: Text Color Matches Brand Primary', step1BtnInfo.textColor === step1BtnInfo.rootPrimary || step1BtnInfo.textColor.includes('51, 181, 137'), `got: ${step1BtnInfo.textColor}`);
  report('Step 1 Batal: Icon Color Matches Brand Primary', step1BtnInfo.iconColor === step1BtnInfo.rootPrimary || step1BtnInfo.iconColor.includes('51, 181, 137'), `got: ${step1BtnInfo.iconColor}`);
  report('Step 1 Batal: No Box Shadow', step1BtnInfo.boxShadow === 'none', `got: ${step1BtnInfo.boxShadow}`);

  // Step 2: Check Kembali and Simpan Draf
  await navigateToStep(2);

  const step2BtnInfo = await page.evaluate(() => {
    const btnPrev = document.getElementById('btn-step-2-prev');
    const btnDraft = document.getElementById('btn-save-draft');
    const iconPrev = btnPrev ? btnPrev.querySelector('i') : null;
    const iconDraft = btnDraft ? btnDraft.querySelector('i') : null;

    const csPrev = btnPrev ? window.getComputedStyle(btnPrev) : null;
    const csDraft = btnDraft ? window.getComputedStyle(btnDraft) : null;
    const csIconPrev = iconPrev ? window.getComputedStyle(iconPrev) : null;
    const csIconDraft = iconDraft ? window.getComputedStyle(iconDraft) : null;
    const rootPrimary = window.getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();

    const rectPrev = btnPrev ? btnPrev.getBoundingClientRect() : null;
    const rectDraft = btnDraft ? btnDraft.getBoundingClientRect() : null;

    return {
      prevExists: Boolean(btnPrev),
      prevBg: csPrev ? csPrev.backgroundColor : null,
      prevBorderWidth: csPrev ? csPrev.borderTopWidth : null,
      prevBorderStyle: csPrev ? csPrev.borderTopStyle : null,
      prevBorderColor: csPrev ? csPrev.borderTopColor : null,
      prevColor: csPrev ? csPrev.color : null,
      prevIconColor: csIconPrev ? csIconPrev.color : null,
      prevShadow: csPrev ? csPrev.boxShadow : null,
      prevWidth: rectPrev ? rectPrev.width : 0,
      prevHeight: rectPrev ? rectPrev.height : 0,

      draftExists: Boolean(btnDraft),
      draftBg: csDraft ? csDraft.backgroundColor : null,
      draftBorderWidth: csDraft ? csDraft.borderTopWidth : null,
      draftBorderStyle: csDraft ? csDraft.borderTopStyle : null,
      draftBorderColor: csDraft ? csDraft.borderTopColor : null,
      draftColor: csDraft ? csDraft.color : null,
      draftIconColor: csIconDraft ? csIconDraft.color : null,
      draftShadow: csDraft ? csDraft.boxShadow : null,
      draftWidth: rectDraft ? rectDraft.width : 0,
      draftHeight: rectDraft ? rectDraft.height : 0,

      rootPrimary
    };
  });

  report('Step 2 Kembali: Button Exists', step2BtnInfo.prevExists);
  report('Step 2 Kembali: Background Solid White', step2BtnInfo.prevBg === 'rgb(255, 255, 255)', `got: ${step2BtnInfo.prevBg}`);
  report('Step 2 Kembali: Border Width is 1px', step2BtnInfo.prevBorderWidth === '1px', `got: ${step2BtnInfo.prevBorderWidth}`);
  report('Step 2 Kembali: Border Style is Solid', step2BtnInfo.prevBorderStyle === 'solid', `got: ${step2BtnInfo.prevBorderStyle}`);
  report('Step 2 Kembali: Border Color Matches Brand Primary', step2BtnInfo.prevBorderColor === step2BtnInfo.rootPrimary || step2BtnInfo.prevBorderColor.includes('51, 181, 137'), `got: ${step2BtnInfo.prevBorderColor}`);
  report('Step 2 Kembali: Text Color Matches Brand Primary', step2BtnInfo.prevColor === step2BtnInfo.rootPrimary || step2BtnInfo.prevColor.includes('51, 181, 137'), `got: ${step2BtnInfo.prevColor}`);
  report('Step 2 Kembali: Icon Color Matches Brand Primary', step2BtnInfo.prevIconColor === step2BtnInfo.rootPrimary || step2BtnInfo.prevIconColor.includes('51, 181, 137'), `got: ${step2BtnInfo.prevIconColor}`);
  report('Step 2 Kembali: No Box Shadow', step2BtnInfo.prevShadow === 'none', `got: ${step2BtnInfo.prevShadow}`);

  report('Step 2 Simpan Draf: Button Exists', step2BtnInfo.draftExists);
  report('Step 2 Simpan Draf: Background Solid White', step2BtnInfo.draftBg === 'rgb(255, 255, 255)', `got: ${step2BtnInfo.draftBg}`);
  report('Step 2 Simpan Draf: Border Width is 1px', step2BtnInfo.draftBorderWidth === '1px', `got: ${step2BtnInfo.draftBorderWidth}`);
  report('Step 2 Simpan Draf: Border Style is Solid', step2BtnInfo.draftBorderStyle === 'solid', `got: ${step2BtnInfo.draftBorderStyle}`);
  report('Step 2 Simpan Draf: Border Color Matches Brand Primary', step2BtnInfo.draftBorderColor === step2BtnInfo.rootPrimary || step2BtnInfo.draftBorderColor.includes('51, 181, 137'), `got: ${step2BtnInfo.draftBorderColor}`);
  report('Step 2 Simpan Draf: Text Color Matches Brand Primary', step2BtnInfo.draftColor === step2BtnInfo.rootPrimary || step2BtnInfo.draftColor.includes('51, 181, 137'), `got: ${step2BtnInfo.draftColor}`);
  report('Step 2 Simpan Draf: Icon Color Matches Brand Primary', step2BtnInfo.draftIconColor === step2BtnInfo.rootPrimary || step2BtnInfo.draftIconColor.includes('51, 181, 137'), `got: ${step2BtnInfo.draftIconColor}`);
  report('Step 2 Simpan Draf: No Box Shadow', step2BtnInfo.draftShadow === 'none', `got: ${step2BtnInfo.draftShadow}`);

  // =========================================================================
  // TEST SUITE 3: DYNAMIC BRAND THEME SWITCHING (MULTIPLE BRAND COLORS)
  // =========================================================================
  console.log('\n--- TEST SUITE 3: DYNAMIC THEME SWITCHING (BLUE & PURPLE THEMES) ---');

  // Switch to Blue Theme (#2563eb = rgb(37, 99, 235))
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--color-primary', '#2563eb');
    document.documentElement.style.setProperty('--color-primary-subtle', 'rgba(37, 99, 235, 0.08)');
  });
  await page.waitForTimeout(500); // Allow CSS transition to finish fully

  const blueThemeResult = await page.evaluate(() => {
    const btnDraft = document.getElementById('btn-save-draft');
    const cs = window.getComputedStyle(btnDraft);
    return {
      borderColor: cs.borderTopColor,
      textColor: cs.color
    };
  });

  report('Theme Switch (Blue #2563eb): Border Color dynamically updates', blueThemeResult.borderColor === 'rgb(37, 99, 235)', `got: ${blueThemeResult.borderColor}`);
  report('Theme Switch (Blue #2563eb): Text Color dynamically updates', blueThemeResult.textColor === 'rgb(37, 99, 235)', `got: ${blueThemeResult.textColor}`);

  // Switch to Purple Theme (#7c3aed = rgb(124, 58, 237))
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--color-primary', '#7c3aed');
    document.documentElement.style.setProperty('--color-primary-subtle', 'rgba(124, 58, 237, 0.08)');
  });
  await page.waitForTimeout(500); // Allow CSS transition to finish fully

  const purpleThemeResult = await page.evaluate(() => {
    const btnPrev = document.getElementById('btn-step-2-prev');
    const cs = window.getComputedStyle(btnPrev);
    return {
      borderColor: cs.borderTopColor,
      textColor: cs.color
    };
  });

  report('Theme Switch (Purple #7c3aed): Border Color dynamically updates', purpleThemeResult.borderColor === 'rgb(124, 58, 237)', `got: ${purpleThemeResult.borderColor}`);
  report('Theme Switch (Purple #7c3aed): Text Color dynamically updates', purpleThemeResult.textColor === 'rgb(124, 58, 237)', `got: ${purpleThemeResult.textColor}`);

  // Reset to original emerald theme
  await page.evaluate(() => {
    document.documentElement.style.removeProperty('--color-primary');
    document.documentElement.style.removeProperty('--color-primary-subtle');
  });
  await page.waitForTimeout(250);

  // =========================================================================
  // TEST SUITE 4: HOVER STATE VERIFICATION IN REAL BROWSER
  // =========================================================================
  console.log('\n--- TEST SUITE 4: REAL HOVER STATE VERIFICATION ---');

  // Hover over Simpan Draf button
  await page.hover('#btn-save-draft');
  await page.waitForTimeout(250); // wait for hover transition

  const hoverDraftStyle = await page.evaluate(() => {
    const btn = document.getElementById('btn-save-draft');
    const cs = window.getComputedStyle(btn);
    return {
      borderWidth: cs.borderTopWidth,
      borderStyle: cs.borderTopStyle,
      borderColor: cs.borderTopColor,
      bg: cs.backgroundColor
    };
  });

  report('Hover State (Simpan Draf): Border remains 1px solid', hoverDraftStyle.borderWidth === '1px' && hoverDraftStyle.borderStyle === 'solid', `got: ${hoverDraftStyle.borderWidth} ${hoverDraftStyle.borderStyle}`);
  report('Hover State (Simpan Draf): Border color matches brand primary', hoverDraftStyle.borderColor === 'rgb(51, 181, 137)', `got: ${hoverDraftStyle.borderColor}`);
  report('Hover State (Simpan Draf): Background adopts subtle brand tone', hoverDraftStyle.bg !== 'rgb(255, 255, 255)' && (hoverDraftStyle.bg.includes('51, 181, 137') || hoverDraftStyle.bg.includes('srgb') || hoverDraftStyle.bg.includes('rgba')), `got: ${hoverDraftStyle.bg}`);

  // Hover over Kembali button
  await page.hover('#btn-step-2-prev');
  await page.waitForTimeout(250);

  const hoverPrevStyle = await page.evaluate(() => {
    const btn = document.getElementById('btn-step-2-prev');
    const cs = window.getComputedStyle(btn);
    return {
      borderWidth: cs.borderTopWidth,
      borderStyle: cs.borderTopStyle,
      borderColor: cs.borderTopColor,
      bg: cs.backgroundColor
    };
  });

  report('Hover State (Kembali): Border remains 1px solid', hoverPrevStyle.borderWidth === '1px' && hoverPrevStyle.borderStyle === 'solid', `got: ${hoverPrevStyle.borderWidth} ${hoverPrevStyle.borderStyle}`);
  report('Hover State (Kembali): Border color matches brand primary', hoverPrevStyle.borderColor === 'rgb(51, 181, 137)', `got: ${hoverPrevStyle.borderColor}`);
  report('Hover State (Kembali): Background adopts subtle brand tone', hoverPrevStyle.bg !== 'rgb(255, 255, 255)' && (hoverPrevStyle.bg.includes('51, 181, 137') || hoverPrevStyle.bg.includes('srgb') || hoverPrevStyle.bg.includes('rgba')), `got: ${hoverPrevStyle.bg}`);

  // Navigate to Step 1 and test Batal hover
  await navigateToStep(1);
  await page.hover('#btn-step-1-cancel');
  await page.waitForTimeout(250);

  const hoverCancelStyle = await page.evaluate(() => {
    const btn = document.getElementById('btn-step-1-cancel');
    const cs = window.getComputedStyle(btn);
    return {
      borderWidth: cs.borderTopWidth,
      borderStyle: cs.borderTopStyle,
      borderColor: cs.borderTopColor,
      bg: cs.backgroundColor
    };
  });

  report('Hover State (Batal): Border remains 1px solid', hoverCancelStyle.borderWidth === '1px' && hoverCancelStyle.borderStyle === 'solid', `got: ${hoverCancelStyle.borderWidth} ${hoverCancelStyle.borderStyle}`);
  report('Hover State (Batal): Border color matches brand primary', hoverCancelStyle.borderColor === 'rgb(51, 181, 137)', `got: ${hoverCancelStyle.borderColor}`);
  report('Hover State (Batal): Background adopts subtle brand tone', hoverCancelStyle.bg !== 'rgb(255, 255, 255)' && (hoverCancelStyle.bg.includes('51, 181, 137') || hoverCancelStyle.bg.includes('srgb') || hoverCancelStyle.bg.includes('rgba')), `got: ${hoverCancelStyle.bg}`);

  // =========================================================================
  // TEST SUITE 5: MOBILE RESPONSIVENESS CHECK (VIEWPORT 375x812)
  // =========================================================================
  console.log('\n--- TEST SUITE 5: MOBILE RESPONSIVENESS & FOOTER INTEGRITY ---');
  const mobileContext = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto(fileUrl, { waitUntil: 'load' });
  await mobilePage.waitForTimeout(600);

  await mobilePage.evaluate(() => {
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
    }
  });
  await mobilePage.waitForTimeout(500);

  const mobileFooterCheck = await mobilePage.evaluate(() => {
    const footer1 = document.getElementById('step1-footer-actions');
    const cs1 = footer1 ? window.getComputedStyle(footer1) : null;
    const btnCancel = document.getElementById('btn-step-1-cancel');
    const csCancel = btnCancel ? window.getComputedStyle(btnCancel) : null;

    return {
      footerExists: Boolean(footer1),
      footerPosition: cs1 ? cs1.position : null,
      btnCancelBorder: csCancel ? csCancel.borderTopWidth : null,
      btnCancelBg: csCancel ? csCancel.backgroundColor : null
    };
  });

  report('Mobile Step 1: Footer exists', mobileFooterCheck.footerExists);
  report('Mobile Step 1: Footer position is normal (static / not fixed on mobile)', mobileFooterCheck.footerPosition === 'static', `got: ${mobileFooterCheck.footerPosition}`);

  // Navigate to Step 2 on mobile
  await mobilePage.evaluate(() => {
    const inp1 = document.getElementById('input-custom-label-1');
    if (inp1) {
      inp1.value = 'Terlaris';
      inp1.dispatchEvent(new Event('input', { bubbles: true }));
    }
    window.goToStep(2);
  });
  await mobilePage.waitForTimeout(500);

  const mobileStep2Check = await mobilePage.evaluate(() => {
    const footer2 = document.getElementById('step2-footer-actions');
    const cs2 = footer2 ? window.getComputedStyle(footer2) : null;
    const toggle = document.getElementById('toggle-is-preorder');
    const bodyText = document.body.innerText || '';
    const hasHelperText = bodyText.includes('Aktifkan jika produk memerlukan waktu pengerjaan / inden sebelum dikirim.');

    return {
      footerExists: Boolean(footer2),
      footerPosition: cs2 ? cs2.position : null,
      toggleExists: Boolean(toggle),
      hasHelperText
    };
  });

  report('Mobile Step 2: Footer exists', mobileStep2Check.footerExists);
  report('Mobile Step 2: Footer position is normal (static / not fixed on mobile)', mobileStep2Check.footerPosition === 'static', `got: ${mobileStep2Check.footerPosition}`);
  report('Mobile Step 2: Pre-Order toggle exists', mobileStep2Check.toggleExists);
  report('Mobile Step 2: Pre-Order helper text is absent on mobile', !mobileStep2Check.hasHelperText);

  await mobileContext.close();
  await context.close();
  await browser.close();

  console.log('\n================================================================');
  console.log(`VERIFICATION RESULT: ${passCount}/${testCount} TESTS PASSED (${allPassed ? '100% SUCCESS' : 'FAILURES DETECTED'})`);
  console.log('================================================================\n');

  if (!allPassed) {
    process.exit(1);
  }
})();
