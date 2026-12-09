const fs = require('fs');
const files = ['admin.html', 'js/product-form.js', 'js/admin-app.js', 'js/db.js'];
files.forEach(f => {
  if (fs.existsSync(f)) {
    const text = fs.readFileSync(f, 'utf8');
    console.log(f, 'has section-step1-input6-labels:', text.includes('section-step1-input6-labels'));
    console.log(f, 'has section-step1-card-rating:', text.includes('section-step1-card-rating'));
    console.log(f, 'has section-step1-card-sales:', text.includes('section-step1-card-sales'));
  }
});
