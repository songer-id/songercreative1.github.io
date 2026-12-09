const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
global.window = dom.window;
global.document = dom.window.document;
global.DOMParser = dom.window.DOMParser;

const fs = require('fs');

// We simulate what the updated sanitizeProductDescriptionHtml will do:
function testSanitize(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const str = raw.trim();
  if (!str) return '';

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${str}</div>`, 'text/html');
  const root = doc.body.firstElementChild || doc.body;

  const allowedTags = new Set([
    'h1', 'h2', 'p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del',
    'ul', 'ol', 'li', 'a', 'span', 'div', 'blockquote', 'hr'
  ]);

  const allowedAligns = new Set(['left', 'center', 'right', 'justify']);
  const allowedClasses = new Set(['text-h1', 'text-h2', 'rte-h1', 'rte-h2', 'product-description-content']);

  function sanitizeNode(node) {
    const children = Array.from(node.childNodes);
    children.forEach(child => {
      if (child.nodeType === 1) { // Element node
        const tag = child.tagName.toLowerCase();
        if (!allowedTags.has(tag)) {
          if (['script', 'style', 'iframe', 'object', 'embed', 'form', 'svg', 'math', 'input', 'button', 'link', 'meta'].includes(tag)) {
            child.remove();
            return;
          }
          sanitizeNode(child);
          const frag = doc.createDocumentFragment();
          while (child.firstChild) {
            frag.appendChild(child.firstChild);
          }
          child.parentNode.replaceChild(frag, child);
          return;
        }

        const attrs = Array.from(child.attributes);
        attrs.forEach(attr => {
          const name = attr.name.toLowerCase();
          const val = attr.value;

          if (name.startsWith('on')) {
            child.removeAttribute(attr.name);
            return;
          }

          if (tag === 'a') {
            if (name === 'href') {
              const cleanHref = val.trim();
              if (/^(https?:\/\/|mailto:|\/)/i.test(cleanHref) && !/^\s*javascript:/i.test(cleanHref)) {
                child.setAttribute('href', cleanHref);
              } else {
                child.removeAttribute('href');
              }
            } else if (name === 'target') {
              child.setAttribute('target', '_blank');
            } else if (name === 'rel') {
              child.setAttribute('rel', 'noopener noreferrer');
            } else if (name !== 'title') {
              child.removeAttribute(attr.name);
            }
          } else if (name === 'class') {
            const clean = val.split(/\s+/).filter(c => allowedClasses.has(c));
            if (clean.length > 0) {
              child.setAttribute('class', clean.join(' '));
            } else {
              child.removeAttribute('class');
            }
          } else if (name === 'style') {
            const safeStyles = [];
            const alignMatch = val.match(/text-align\s*:\s*(left|center|right|justify)/i);
            if (alignMatch && allowedAligns.has(alignMatch[1].toLowerCase())) {
              safeStyles.push(`text-align: ${alignMatch[1].toLowerCase()};`);
            }
            if (safeStyles.length > 0) {
              child.setAttribute('style', safeStyles.join(' '));
            } else {
              child.removeAttribute('style');
            }
          } else {
            child.removeAttribute(attr.name);
          }
        });

        if (tag === 'a' && child.hasAttribute('href')) {
          child.setAttribute('target', '_blank');
          child.setAttribute('rel', 'noopener noreferrer');
        }

        sanitizeNode(child);
      } else if (child.nodeType === 8) {
        child.remove();
      }
    });
  }

  sanitizeNode(root);
  return root.innerHTML.trim();
}

console.log('Test 1: H1 block:');
console.log(testSanitize('<h1>Judul Utama</h1>'));

console.log('Test 2: H2 block:');
console.log(testSanitize('<h2>Subjudul Produk</h2>'));

console.log('Test 3: Inline span text-h1:');
console.log(testSanitize('<p>Teks normal <span class="text-h1">kata kunci besar</span> teks normal lagi</p>'));

console.log('Test 4: Inline span text-h2:');
console.log(testSanitize('<p>Teks normal <span class="text-h2">subjudul kecil</span> teks normal lagi</p>'));

console.log('Test 5: XSS in H1:');
console.log(testSanitize('<h1 onclick="alert(1)">Judul <script>alert(2)</script></h1>'));

console.log('Test 6: Disallowed class:');
console.log(testSanitize('<span class="dangerous-class text-h1">Teks</span>'));
