const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  await page.setContent(`
    <style>
      :root {
        --color-primary: #33b589;
        --color-primary-subtle: rgba(51, 181, 137, 0.12);
      }
      .test-raw-subtle {
        background-color: var(--color-primary-subtle);
      }
      .test-mix {
        background-color: color-mix(in srgb, var(--color-primary) 12%, #ffffff);
      }
      .test-gradient-composite {
        background: linear-gradient(var(--color-primary-subtle), var(--color-primary-subtle)), #ffffff;
      }
    </style>
    <div id="raw" class="test-raw-subtle">Raw Subtle</div>
    <div id="mix" class="test-mix">Color Mix</div>
    <div id="grad" class="test-gradient-composite">Gradient Composite</div>
  `);

  const results = await page.evaluate(() => {
    return {
      raw: window.getComputedStyle(document.getElementById('raw')).backgroundColor,
      mix: window.getComputedStyle(document.getElementById('mix')).backgroundColor,
      grad: {
        bg: window.getComputedStyle(document.getElementById('grad')).backgroundColor,
        image: window.getComputedStyle(document.getElementById('grad')).backgroundImage
      }
    };
  });
  console.log('Results:', JSON.stringify(results, null, 2));
  await browser.close();
})();
