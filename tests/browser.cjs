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
    '.mp4':'video/mp4', '.webm':'video/webm', '.vtt':'text/vtt;charset=utf-8', '.zip':'application/zip',
  };
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(base)) return route.abort();
    const relative = url.pathname.slice(new URL(base).pathname.length);
    const file = path.resolve(root, relative + (!relative || relative.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + path.sep)) return route.abort();
    try {
      const body = await readFile(file);
      const contentType = mime[path.extname(file)];
      // Media elements probe headers and seek by byte offset.
      const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range);
      if (range && contentType?.startsWith('video/')) {
        const start = Number(range[1]);
        const end = Math.min(Number(range[2] || body.length - 1),body.length - 1);
        if (start > end) return route.fulfill({status:416,headers:{'Content-Range':'bytes */' + body.length}});
        return route.fulfill({status:206,contentType,body:body.subarray(start,end+1),headers:{
          'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${body.length}`,
        }});
      }
      await route.fulfill({body,contentType});
    } catch {
      await route.fulfill({status:404,body:'Missing asset'});
    }
  });
}

module.exports = {root, base, local, launch};
