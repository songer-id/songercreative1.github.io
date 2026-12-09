const fs = require('fs');

let css = fs.readFileSync('css/admin.css', 'utf8');

const target = `  /* Kotak Input, Select, & Placeholder */
  #view-product-form input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not(.sr-only):not(.step2-dropdown-search-input),
  #view-product-form select,
  .step2-section-card input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not(.sr-only):not(.step2-dropdown-search-input),
  .step2-section-card select,
  .step1-section-card input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not(.sr-only):not(.step2-dropdown-search-input),
  .step1-section-card select {
    min-height: 38px !important;
    height: 38px !important;
    font-size: 0.8125rem !important;
    /* 13px */
    padding: 0.375rem 0.625rem !important;
    border-radius: 0.5rem !important;
    /* 8px */
  }`;

const replacement = `  /* Kotak Input, Select, & Placeholder */
  #view-product-form input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not(.sr-only):not(.step2-dropdown-search-input):not(.footer-hex-input),
  #view-product-form select,
  .step2-section-card input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not(.sr-only):not(.step2-dropdown-search-input):not(.footer-hex-input),
  .step2-section-card select,
  .step1-section-card input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not(.sr-only):not(.step2-dropdown-search-input):not(.footer-hex-input),
  .step1-section-card select {
    min-height: 38px !important;
    height: 38px !important;
    font-size: 0.8125rem !important;
    /* 13px */
    padding: 0.375rem 0.625rem !important;
    border-radius: 0.5rem !important;
    /* 8px */
  }

  /* Kontrol Footer Kartu Mobile: Samakan tinggi input hex dengan color swatch & icon picker (28px) */
  #view-product-form input.footer-hex-input,
  #view-product-form #cfg-footer-bg-hex-side,
  #view-product-form #cfg-footer-text-hex-side,
  #view-product-form #cfg-footer-2-bg-hex-side,
  #view-product-form #cfg-footer-2-text-hex-side,
  .footer-hex-input {
    min-height: 28px !important;
    height: 28px !important;
    max-height: 28px !important;
    font-size: 11px !important;
    padding: 0 6px !important;
    border-radius: 0.375rem !important;
    box-sizing: border-box !important;
  }`;

// Handle CRLF matching
const targetNorm = target.replace(/\r\n/g, '\n');
const cssNorm = css.replace(/\r\n/g, '\n');

if (!cssNorm.includes(targetNorm)) {
  console.error("Target not found in css/admin.css");
  process.exit(1);
}

const isCRLF = css.includes('\r\n');
const resNorm = cssNorm.replace(targetNorm, replacement.replace(/\r\n/g, '\n'));
fs.writeFileSync('css/admin.css', isCRLF ? resNorm.replace(/\n/g, '\r\n') : resNorm, 'utf8');
console.log("Successfully updated css/admin.css");
