const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('Launching headless Chrome via Playwright...');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'admin.html').replace(/\\/g, '/');
  console.log('Navigating to:', fileUrl);
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  // Switch to product form view
  console.log('Switching to create-product view...');
  await page.evaluate(() => {
    if (typeof switchView === 'function') {
      switchView('create-product');
    } else if (window.ProductForm && window.ProductForm.initCreate) {
      window.ProductForm.initCreate();
    }
  });

  await page.waitForTimeout(500);

  // Helper to inspect footer in current state
  async function inspectFooter(step, sidebarState, drawerState, vpWidth) {
    await page.setViewportSize({ width: vpWidth, height: 800 });

    // Set sidebar
    await page.evaluate((expanded) => {
      const sb = document.getElementById('admin-main-sidebar');
      if (sb) {
        if (expanded) sb.classList.add('is-expanded');
        else sb.classList.remove('is-expanded');
      }
    }, sidebarState === 'expanded');

    // Set step
    await page.evaluate((targetStep) => {
      if (targetStep === 2) {
        // Populate minimal Step 1 to bypass gating if needed
        const nameInp = document.getElementById('input-prod-name');
        if (nameInp) nameInp.value = 'Produk Test Playwright';
        if (typeof window.goToStep === 'function') {
          window.goToStep(2);
        } else if (window.ProductForm && window.ProductForm.goToStep) {
          window.ProductForm.goToStep(2);
        }
      } else {
        if (typeof window.goToStep === 'function') {
          window.goToStep(1);
        } else if (window.ProductForm && window.ProductForm.goToStep) {
          window.ProductForm.goToStep(1);
        }
      }
    }, step);

    // Set drawer
    await page.evaluate((open) => {
      const drawer = document.getElementById('desktop-preview-sidebar');
      if (drawer) {
        if (open) {
          drawer.classList.remove('translate-x-full');
          drawer.classList.add('translate-x-0');
        } else {
          drawer.classList.remove('translate-x-0');
          drawer.classList.add('translate-x-full');
        }
      }
    }, drawerState === 'open');

    await page.waitForTimeout(200);

    const footerId = step === 1 ? 'step1-footer-actions' : 'step2-footer-actions';
    const metrics = await page.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return { error: 'Element #' + id + ' not found' };
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      const drawer = document.getElementById('desktop-preview-sidebar');
      const drawerRect = drawer ? drawer.getBoundingClientRect() : null;

      const buttons = Array.from(el.querySelectorAll('button')).map(b => {
        const bRect = b.getBoundingClientRect();
        return {
          id: b.id,
          text: b.innerText.trim().replace(/\n/g, ' '),
          left: Math.round(bRect.left),
          right: Math.round(bRect.right),
          width: Math.round(bRect.width),
          visible: bRect.width > 0 && bRect.right <= window.innerWidth && bRect.left >= 0
        };
      });

      return {
        id,
        rect: {
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          top: Math.round(rect.top),
          bottom: Math.round(rect.bottom),
          width: Math.round(rect.width),
          height: Math.round(rect.height)
        },
        position: style.position,
        zIndex: style.zIndex,
        backgroundColor: style.backgroundColor,
        drawerRect: drawerRect ? { left: Math.round(drawerRect.left), right: Math.round(drawerRect.right), width: Math.round(drawerRect.width) } : null,
        buttons
      };
    }, footerId);

    return metrics;
  }

  console.log('\n--- TESTING CURRENT IMPLEMENTATION ---');
  for (const w of [1024, 1280, 1366]) {
    for (const step of [1, 2]) {
      for (const sb of ['collapsed', 'expanded']) {
        for (const dr of ['closed', 'open']) {
          const res = await inspectFooter(step, sb, dr, w);
          if (res && !res.error) {
            const drawerLeft = dr === 'open' && res.drawerRect ? res.drawerRect.left : w;
            const overflow = res.rect.right > drawerLeft;
            const anyBtnHidden = res.buttons.some(b => !b.visible || b.right > drawerLeft);
            const btnDetails = res.buttons.map(b => `${b.id}[${b.left}-${b.right}]`).join(', ');
            console.log(`W:${w} | Step:${step} | SB:${sb.padEnd(9)} | DR:${dr.padEnd(6)} -> Foot[${res.rect.left}-${res.rect.right} w:${res.rect.width}] | DrwLeft:${drawerLeft} | Ovflw:${overflow ? 'YES (' + (res.rect.right - drawerLeft) + 'px)' : 'NO'} | AllBtnsVis:${!anyBtnHidden ? 'YES' : 'FAIL'} | Bg:${res.backgroundColor}`);
          } else {
            console.log(`W:${w} | Step:${step} | SB:${sb} | DR:${dr} -> ERROR:`, res ? res.error : 'null');
          }
        }
      }
    }
  }

  await browser.close();
  console.log('\nDone browser test.');
})();
