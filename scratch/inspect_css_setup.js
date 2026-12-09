const fs = require('fs');
['index.html', 'admin.html'].forEach(f => {
  if (fs.existsSync('d:/pos-songer-creative/' + f)) {
    const html = fs.readFileSync('d:/pos-songer-creative/' + f, 'utf8');
    console.log('=== ' + f + ' ===');
    const links = html.match(/<link[^>]*>/g) || [];
    links.forEach(l => console.log(l));
    const scripts = html.match(/<script[^>]*>/g) || [];
    scripts.forEach(s => console.log(s));
  }
});

