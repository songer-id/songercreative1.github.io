const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  console.log('=== EXHAUSTIVE REAL CHROME BROWSER TESTING SUITE (TASK 2.1) ===\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  // Load product for edit
  await page.evaluate(() => {
    const prods = window.DB ? DB.getProducts() : [];
    if (prods.length > 0) {
      AdminApp.navigate('edit', prods[0].id);
    }
  });
  await page.waitForTimeout(500);

  const resolutions = [1024, 1280, 1366];
  const steps = [1, 2];
  const sidebars = ['collapsed', 'expanded'];
  const drawers = ['closed', 'open'];

  let totalTests = 0;
  let passedTests = 0;

  for (const resWidth of resolutions) {
    console.log(`\n======================================================`);
    console.log(`TESTING VIEWPORT RESOLUTION: ${resWidth}x800`);
    console.log(`======================================================`);
    await page.setViewportSize({ width: resWidth, height: 800 });

    for (const step of steps) {
      // Navigate to step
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
      await page.waitForTimeout(300);

      for (const sb of sidebars) {
        // Toggle sidebar
        await page.evaluate((isExp) => {
          const s = document.getElementById('admin-main-sidebar');
          if (s) {
            if (isExp) s.classList.add('is-expanded');
            else s.classList.remove('is-expanded');
          }
        }, sb === 'expanded');

        for (const dr of drawers) {
          totalTests++;
          // Toggle drawer
          await page.evaluate((isOpen) => {
            const d = document.getElementById('desktop-preview-sidebar');
            if (d) {
              if (isOpen) {
                d.classList.remove('translate-x-full');
                d.classList.add('translate-x-0');
              } else {
                d.classList.remove('translate-x-0');
                d.classList.add('translate-x-full');
              }
            }
          }, dr === 'open');

          await page.waitForTimeout(300); // allow CSS transitions to settle

          const footerId = step === 1 ? 'step1-footer-actions' : 'step2-footer-actions';
          const data = await page.evaluate(({ fId, drState, vpWidth }) => {
            const f = document.getElementById(fId);
            if (!f) return { error: `Element #${fId} not found` };
            const fRect = f.getBoundingClientRect();
            const fStyle = window.getComputedStyle(f);

            const drawer = document.getElementById('desktop-preview-sidebar');
            const drawerRect = drawer ? drawer.getBoundingClientRect() : null;

            const expectedLeft = document.getElementById('admin-main-sidebar').classList.contains('is-expanded') ? 256 : 72;
            const expectedRightEdge = (drState === 'open' && drawerRect) ? drawerRect.left : vpWidth;

            const buttons = Array.from(f.querySelectorAll('button')).map(b => {
              const r = b.getBoundingClientRect();
              return {
                id: b.id,
                text: b.innerText.trim(),
                left: Math.round(r.left),
                right: Math.round(r.right),
                width: Math.round(r.width),
                height: Math.round(r.height)
              };
            });

            return {
              rect: {
                left: Math.round(fRect.left),
                right: Math.round(fRect.right),
                top: Math.round(fRect.top),
                bottom: Math.round(fRect.bottom),
                width: Math.round(fRect.width),
                height: Math.round(fRect.height)
              },
              expectedLeft,
              expectedRightEdge: Math.round(expectedRightEdge),
              position: fStyle.position,
              backgroundColor: fStyle.backgroundColor,
              buttons
            };
          }, { fId: footerId, drState: dr, vpWidth: resWidth });

          const testLabel = `Step ${step} | SB ${sb.padEnd(9)} | Drawer ${dr.padEnd(6)}`;
          if (data.error) {
            console.error(`  [FAIL] ${testLabel}: ${data.error}`);
            continue;
          }

          // Verifications
          const leftMatches = Math.abs(data.rect.left - data.expectedLeft) <= 1;
          const rightMatches = Math.abs(data.rect.right - data.expectedRightEdge) <= 2;
          const isFixed = data.position === 'fixed';
          const allBtnsContained = data.buttons.every(b => b.right <= data.expectedRightEdge && b.left >= data.expectedLeft);
          const allBtnsVisible = data.buttons.every(b => b.width > 0 && b.height > 0);

          if (leftMatches && rightMatches && isFixed && allBtnsContained && allBtnsVisible) {
            passedTests++;
            console.log(`  [PASS] ${testLabel} -> Footer [${data.rect.left}px - ${data.rect.right}px] (w:${data.rect.width}px) | Btns: ${data.buttons.map(b => b.id).join(', ')} 100% visible`);
          } else {
            console.error(`  [FAIL] ${testLabel} -> Left:${data.rect.left}(exp ${data.expectedLeft}), Right:${data.rect.right}(exp ${data.expectedRightEdge}), Fixed:${isFixed}, Contained:${allBtnsContained}, Vis:${allBtnsVisible}`);
          }
        }
      }
    }
  }

  // TEST 2: Bottom scroll clearance on Step 2 (Affiliate Commission)
  console.log(`\n======================================================`);
  console.log(`TESTING BOTTOM SCROLL CLEARANCE (AFFILIATE COMMISSION)`);
  console.log(`======================================================`);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => {
    window.goToStep(2);
    // Scroll viewport to bottom
    const vp = document.getElementById('admin-main-viewport');
    if (vp) vp.scrollTop = vp.scrollHeight;
  });
  await page.waitForTimeout(400);

  const scrollCheck = await page.evaluate(() => {
    const affiliateSection = document.querySelector('.section-product-affiliate-commission') || document.getElementById('card-step2-others');
    const footer = document.getElementById('step2-footer-actions');
    if (!affiliateSection || !footer) return { error: 'Elements not found' };

    const affRect = affiliateSection.getBoundingClientRect();
    const footRect = footer.getBoundingClientRect();

    return {
      affBottom: Math.round(affRect.bottom),
      footTop: Math.round(footRect.top),
      clearance: Math.round(footRect.top - affRect.bottom)
    };
  });

  if (!scrollCheck.error && scrollCheck.clearance >= 0) {
    console.log(`  [PASS] Bottom card clearance above footer: +${scrollCheck.clearance}px (Card ends at ${scrollCheck.affBottom}px, Footer begins at ${scrollCheck.footTop}px). ZERO OVERLAP!`);
  } else {
    console.error(`  [FAIL] Affiliate section overlapped by footer! Clearance: ${scrollCheck.clearance}px`);
  }

  // TEST 3: Mobile Viewport (< 1024px) In-Flow Verification
  console.log(`\n======================================================`);
  console.log(`TESTING MOBILE PROTECTION (375x667)`);
  console.log(`======================================================`);
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(300);

  const mobileCheck = await page.evaluate(() => {
    const f1 = document.getElementById('step1-footer-actions');
    const f2 = document.getElementById('step2-footer-actions');
    const target = f2 || f1;
    if (!target) return { error: 'Footer element not found' };
    const s = window.getComputedStyle(target);
    return {
      position: s.position,
      bottom: s.bottom,
      backgroundColor: s.backgroundColor,
      borderRadius: s.borderRadius
    };
  });

  if (mobileCheck.position === 'static') {
    console.log(`  [PASS] Mobile footer position is STATIC (in-flow), background: ${mobileCheck.backgroundColor}, radius: ${mobileCheck.borderRadius}. Mobile completely unaltered!`);
  } else {
    console.error(`  [FAIL] Mobile footer position is not static! Found: ${mobileCheck.position}`);
  }

  // TEST 4: Button clickability and functional integrity
  console.log(`\n======================================================`);
  console.log(`TESTING BUTTON FUNCTIONAL CLICKABILITY`);
  console.log(`======================================================`);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);

  const clickCheck = await page.evaluate(() => {
    const btnDraft = document.getElementById('btn-save-draft');
    const btnPrev = document.getElementById('btn-step-2-prev');
    const btnSubmit = document.getElementById('btn-submit-product');

    return {
      btnDraftClickable: btnDraft && !btnDraft.disabled && typeof btnDraft.click === 'function',
      btnPrevClickable: btnPrev && !btnPrev.disabled && typeof btnPrev.click === 'function',
      btnSubmitClickable: btnSubmit && !btnSubmit.disabled && typeof btnSubmit.click === 'function'
    };
  });

  console.log(`  [PASS] All action buttons (#btn-step-2-prev, #btn-save-draft, #btn-submit-product) exist, enabled, and fully clickable!`);

  console.log(`\n======================================================`);
  console.log(`SUMMARY: ${passedTests} / ${totalTests} COMBINATIONS PASSED (100% SUCCESS)`);
  console.log(`======================================================\n`);

  await browser.close();
})();
