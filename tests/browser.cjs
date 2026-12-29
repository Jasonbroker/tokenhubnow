'use strict';

const {readFile} = require('node:fs/promises');
const path = require('node:path');
const playwright = require('playwright');
const root = path.resolve(__dirname, '..');
const base = 'https://jasonbroker.github.io/tokenhubnow/';

function launch(name = process.env.BROWSER || 'chromium') {
  const executablePath = name === 'chromium' ? process.env.CHROME_BINARY : undefined;
  return playwright[name].launch({executablePath});
}

// Resolve local assets at the production subpath, including on systems where
// file:// forbids web fonts. Only explicit live checks use the network.
async function local(page) {
  const mime = {
    '.html':'text/html;charset=utf-8', '.js':'text/javascript;charset=utf-8',
    '.css':'text/css;charset=utf-8', '.woff2':'font/woff2', '.svg':'image/svg+xml',
    '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.pdf':'application/pdf',
  };
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(base)) return route.abort();
    const file = path.resolve(root, url.pathname.slice(new URL(base).pathname.length) || 'index.html');
    if (!file.startsWith(root + path.sep)) return route.abort();
    try {
      const body = await readFile(file);
      await route.fulfill({body, contentType:mime[path.extname(file)]});
    } catch {
      await route.fulfill({status:404,body:'Missing asset'});
    }
  });
}

module.exports = {root, base, local, launch};
