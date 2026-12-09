const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

function createServer(port) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml'
  };

  const server = http.createServer((req, res) => {
    let filePath = path.join(__dirname, '..', req.url.split('?')[0]);
    if (filePath.endsWith(path.sep) || req.url === '/') {
      filePath = path.join(filePath, 'admin.html');
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(err.code === 'ENOENT' ? 404 : 500);
        res.end(err.code === 'ENOENT' ? 'Not Found' : 'Internal Server Error');
      } else {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        res.end(content);
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

(async () => {
  const PORT = 3458;
  const server = await createServer(PORT);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();

  await page.goto(`http://localhost:${PORT}/admin.html`);
  await page.waitForTimeout(500);

  await page.evaluate(() => {
    if (window.AdminApp && typeof AdminApp.navigateTo === 'function') {
      AdminApp.navigateTo('create-product');
    }
  });
  await page.waitForTimeout(300);

  const initInfo = await page.evaluate(() => {
    const deskHeader = document.getElementById('desktop-preview-header-content');
    return {
      deskHeaderExists: Boolean(deskHeader),
      innerHTML: deskHeader ? deskHeader.innerHTML : null
    };
  });

  console.log('initInfo:', initInfo);

  await browser.close();
  server.close();
})();
