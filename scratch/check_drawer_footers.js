const fs = require('fs');
const content = fs.readFileSync('js/product-form.js', 'utf8');

// Check inside card-customization-section
const deskStart = content.indexOf('id="card-customization-section"');
const deskEnd = content.indexOf('id="card-customization-section-mob"');
const deskSlice = content.slice(deskStart, deskEnd);

console.log('Desk slice has accordion-group-footer:', deskSlice.includes('accordion-group-footer'));
console.log('Desk slice has input-card-footer-text-side:', deskSlice.includes('input-card-footer-text-side'));

// Check inside card-customization-section-mob
const mobStart = deskEnd;
const mobEnd = content.indexOf('<!-- Modal Cropper Gambar');
const mobSlice = content.slice(mobStart, mobEnd !== -1 ? mobEnd : mobStart + 20000);

console.log('Mob slice has accordion-group-footer-mob:', mobSlice.includes('accordion-group-footer-mob'));
console.log('Mob slice has input-card-footer-text-mob:', mobSlice.includes('input-card-footer-text-mob'));

// Check Step 1 placement
const step1Sec = content.indexOf('id="section-step1-input7-footers"');
const step1Labels = content.indexOf('id="section-step1-input6-labels"');
console.log('Step 1 footers section found:', step1Sec !== -1);
console.log('Step 1 footers placed after labels:', step1Sec > step1Labels);
