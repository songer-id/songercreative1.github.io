const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  await page.setContent(`
    <style>
      :root {
        --color-primary: #33b589;
      }
      .footer-scope {
        --color-primary-subtle: color-mix(in srgb, var(--color-primary) 12%, #ffffff) !important;
      }
      .btn {
        background-color: var(--color-primary-subtle);
      }
    </style>
    <div class="footer-scope">
      <div id="test-btn" class="btn">Test</div>
    </div>
  `);

  // Simulate JS setting :root inline style
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--color-primary-subtle', 'rgba(51, 181, 137, 0.12)');
  });

  const res = await page.evaluate(() => {
    return {
      rootVal: document.documentElement.style.getPropertyValue('--color-primary-subtle'),
      btnBg: window.getComputedStyle(document.getElementById('test-btn')).backgroundColor
    };
  });
  console.log('Test scoped CSS var result:', res);
  await browser.close();
})();
