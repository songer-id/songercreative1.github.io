const fs = require('fs');
let pf = fs.readFileSync('js/product-form.js', 'utf8');
const isCrlf = pf.includes('\r\n');
pf = pf.replace(/\r\n/g, '\n');

// 1. Add let lastTooltipOpenTime = 0;
if (!pf.includes('let lastTooltipOpenTime = 0;')) {
  pf = pf.replace('let floatingTooltipEl = null;', 'let floatingTooltipEl = null;\n  let lastTooltipOpenTime = 0;');
}

// 2. Set lastTooltipOpenTime in showFloatingTooltip
if (!pf.includes('lastTooltipOpenTime = Date.now();')) {
  pf = pf.replace('const portal = getOrCreateFloatingTooltip();', 'const portal = getOrCreateFloatingTooltip();\n    lastTooltipOpenTime = Date.now();');
}

// 3. Update click handler logic
const oldClick = `      const helpTrigger = e.target.closest('.btn-help-popover, .tooltip-wrapper');
      if (helpTrigger) {
        e.preventDefault();
        e.stopPropagation();
        if (activeTooltipTrigger === helpTrigger && floatingTooltipEl && !floatingTooltipEl.classList.contains('hidden')) {
          hideFloatingTooltipImmediately();
        } else {
          showFloatingTooltip(helpTrigger);
        }
        return;
      }`;

const newClick = `      const helpTrigger = e.target.closest('.btn-help-popover, .tooltip-wrapper');
      if (helpTrigger) {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = (activeTooltipTrigger === helpTrigger && floatingTooltipEl && !floatingTooltipEl.classList.contains('hidden'));
        const timeSinceOpen = Date.now() - lastTooltipOpenTime;
        if (isOpen && timeSinceOpen > 250) {
          hideFloatingTooltipImmediately();
        } else {
          showFloatingTooltip(helpTrigger);
        }
        return;
      }`;

if (pf.includes(oldClick)) {
  pf = pf.replace(oldClick, newClick);
  console.log('Replaced oldClick with newClick successfully');
} else {
  console.log('oldClick not matched or already replaced');
}

if (isCrlf) {
  pf = pf.replace(/\n/g, '\r\n');
}

fs.writeFileSync('js/product-form.js', pf, 'utf8');
console.log('Saved js/product-form.js');
