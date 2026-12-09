const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const fileUrl = 'file:///' + path.resolve(__dirname, '../admin.html').replace(/\\/g, '/');
  const page = await browser.newPage();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.getElementById('admin-login-screen')?.classList.add('hidden');
    document.getElementById('admin-app')?.classList.remove('hidden');
    AdminApp.navigate('create-product');
  });
  await page.waitForTimeout(400);

  // Select physical + Model A
  await page.evaluate(() => {
    const radType = document.querySelector('input[name="product_type_radio"][value="physical"]');
    if (radType) { radType.checked = true; radType.dispatchEvent(new Event('change')); }
    const radCard = document.querySelector('input[name="card_variant_radio"][value="A"]');
    if (radCard) { radCard.checked = true; radCard.dispatchEvent(new Event('change')); }
  });
  await page.waitForTimeout(400);

  // Check using CDP (Chrome DevTools Protocol) CSS domain
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');

  const doc = await client.send('DOM.getDocument');
  const node = await client.send('DOM.querySelector', {
    nodeId: doc.root.nodeId,
    selector: '#card-step1-card-info'
  });

  const matched = await client.send('CSS.getMatchedStylesForNode', { nodeId: node.nodeId });

  // Filter rules with margin
  const marginRules = matched.matchedCSSRules.filter(r => {
    return r.rule.style.cssProperties.some(p => p.name.includes('margin'));
  }).map(r => ({
    selector: r.rule.selectorList.text,
    properties: r.rule.style.cssProperties.filter(p => p.name.includes('margin')).map(p => ({
      name: p.name,
      value: p.value,
      important: p.important,
      disabled: p.disabled
    }))
  }));

  console.log('CDP Matched Margin Rules on #card-step1-card-info:\n', JSON.stringify(marginRules, null, 2));

  // Also check footer actions for comparison
  const nodeFooter = await client.send('DOM.querySelector', {
    nodeId: doc.root.nodeId,
    selector: '#step1-footer-actions'
  });
  const matchedFooter = await client.send('CSS.getMatchedStylesForNode', { nodeId: nodeFooter.nodeId });
  const footerMarginRules = matchedFooter.matchedCSSRules.filter(r => {
    return r.rule.style.cssProperties.some(p => p.name.includes('margin'));
  }).map(r => ({
    selector: r.rule.selectorList.text,
    properties: r.rule.style.cssProperties.filter(p => p.name.includes('margin')).map(p => ({
      name: p.name,
      value: p.value,
      important: p.important
    }))
  }));
  console.log('CDP Matched Margin Rules on #step1-footer-actions:\n', JSON.stringify(footerMarginRules, null, 2));

  await browser.close();
})();
