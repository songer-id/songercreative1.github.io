const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  for (const isMobile of [false, true]) {
    const vp = isMobile ? { width: 390, height: 844 } : { width: 1366, height: 768 };
    const context = await browser.newContext({ viewport: vp, isMobile, hasTouch: isMobile });
    const page = await context.newPage();
    const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.evaluate(() => {
      document.getElementById('admin-login-screen')?.classList.add('hidden');
      document.getElementById('admin-app')?.classList.remove('hidden');
      AdminApp.navigate('edit-product', DB.getProducts()[0].id);
      document.getElementById('toggle-enable-custom-labels').checked = false;
      document.getElementById('btn-step-1-next')?.click();
    });
    await page.waitForTimeout(600);

    const info = await page.evaluate((mobile) => {
      const vpEl = document.getElementById('admin-main-viewport');
      const body = document.body;
      const html = document.documentElement;

      // Find all fixed and sticky elements
      const allEls = Array.from(document.querySelectorAll('*'));
      const fixedOrSticky = allEls.filter(el => {
        const style = window.getComputedStyle(el);
        return (style.position === 'fixed' || style.position === 'sticky') && el.offsetHeight > 0 && el.offsetWidth > 0;
      }).map(el => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          id: el.id,
          className: el.className,
          position: window.getComputedStyle(el).position,
          rect: { top: rect.top, bottom: rect.bottom, height: rect.height, left: rect.left, width: rect.width }
        };
      });

      return {
        mobile,
        vpScrollHeight: vpEl ? vpEl.scrollHeight : 0,
        vpClientHeight: vpEl ? vpEl.clientHeight : 0,
        bodyScrollHeight: body.scrollHeight,
        htmlScrollHeight: html.scrollHeight,
        windowInnerHeight: window.innerHeight,
        fixedOrSticky
      };
    }, isMobile);

    console.log(`\n=================== ${isMobile ? 'MOBILE 390x844' : 'DESKTOP 1366x768'} ===================`);
    console.log('Scroll metrics:', {
      vpScrollHeight: info.vpScrollHeight,
      vpClientHeight: info.vpClientHeight,
      bodyScrollHeight: info.bodyScrollHeight,
      windowInnerHeight: info.windowInnerHeight
    });
    console.log('Fixed/Sticky Elements:');
    info.fixedOrSticky.forEach(f => {
      console.log(` - [${f.position}] <${f.tag} id="${f.id}"> rect: top=${f.rect.top}, bottom=${f.rect.bottom}, h=${f.rect.height}`);
    });

    await context.close();
  }

  await browser.close();
})();
