'use strict';

const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {launch, base, local} = require('./browser.cjs');

let browser;
before(async () => {browser = await launch()});
after(async () => {await browser?.close()});

const names = ['toki','gateway','pebble','workbench','solis'];
async function pageFor(t, suffix = '', options = {}) {
  const page = await browser.newPage({reducedMotion:'reduce',...options});
  page.setDefaultTimeout(process.env.LIVE ? 15000 : 6000);
  if (process.env.LIVE) page.setDefaultNavigationTimeout(45000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', resp => {if (resp.status() >= 400) errors.push(resp.url())});
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  if (!process.env.LIVE) await local(page);
  await page.goto(base + suffix);
  // Firefox does not resolve page-side promises with JavaScript disabled.
  if (options.javaScriptEnabled !== false) await page.evaluate(() => document.fonts.ready);
  return page;
}

test('the gallery and studio load their previews without fetching the full project photos', async t => {
  const page = await pageFor(t);
  const photos = await page.evaluate(async () => {
    const images = Array.from(document.querySelectorAll('.gadget, .photo img, .preview-device img'));
    for (const img of images) img.loading = 'eager';
    await Promise.all(images.map(img => img.decode()));
    return images.map(img => ({
      url:img.currentSrc,
      width:img.naturalWidth,
      fetchedOriginal:!!img.dataset.original &&
        performance.getEntriesByName(new URL(img.dataset.original,location.href).href).length > 0,
    }));
  });
  assert.equal(photos.length,7);
  assert.equal(photos[0].url,photos.at(-1).url);
  for (const photo of photos.slice(1,-1)) {
    assert.ok(photo.url.startsWith(base + 'assets/thumbs/'));
    assert.ok(photo.width > 0 && !photo.fetchedOriginal);
  }
});

test('filter counts, dialog deep links, accessible Escape and browser navigation', async t => {
  const page = await pageFor(t);
  const visible = page.locator('.project:visible');
  for (const [filter, expected] of [
    ['hardware', ['toki','pebble']], ['software',['gateway','workbench']], ['mods',['solis']], ['all', names],
  ]) {
    await page.click(`[data-filter="${filter}"]`);
    assert.deepEqual(await visible.locator('.card').evaluateAll(els => els.map(a=>a.dataset.open)), expected);
    assert.equal(Number(await page.textContent('#total')), expected.length);
    assert.equal(await page.locator('.filters button[aria-pressed=true]').count(), 1);
  }
  await page.click('.hero-device');
  assert.equal(new URL(page.url()).hash,'#toki');
  assert.ok(await page.locator('dialog').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog',{state:'hidden'});
  assert.equal(await page.evaluate(()=>document.activeElement.className),'hero-device');
  await page.goForward();
  await page.waitForSelector('dialog[open]');
  await page.click('#close-project');
  await page.waitForSelector('dialog',{state:'hidden'});
  await page.click('.card[data-open="pebble"]');
  await page.reload();
  await page.waitForSelector('dialog[open]');
  await page.click('#close-project');
  await page.waitForSelector('dialog',{state:'hidden'});
});

test('all five demos produce the expected results and reset independently', async t => {
  const page = await pageFor(t);
  const output = () => page.innerText('#sample');
  const select = key => page.click(`#sample [data-action="${key}"]`);
  for (const name of names) {
    await page.goto(base + '#' + name);
    await page.waitForSelector(`[data-name="${name}"]`);
    const original = await output();
    if (name === 'toki') {
      await select('film');
      assert.match(await output(),/关灯放片/);
      await select('gallery');
      assert.match(await output(),/放映改到 14:40/);
    } else if (name === 'gateway') {
      await select('offline');
      assert.match(await output(),/超时/);
      assert.equal(await page.textContent('.provider.s1 b'),'B');
      await select('cap');
      assert.equal(await page.locator('.provider.s0').count(),2);
      assert.equal(await page.textContent('.command code'),'npx @tokenparty/tokenparty');
    } else if (name === 'pebble') {
      await select('net');
      assert.match(await output(),/11,880/);
      assert.match(await output(),/等你回答/);
      await select('sent-net');
      assert.match(await output(),/已回答/);
      await select('initial');
      await select('gross');
      await select('sent-gross');
      assert.match(await output(),/另列退款/);
    } else if (name === 'workbench') {
      await select('reply');
      assert.equal((await page.innerText('.answered')).trim(),'横屏双列');
      await select('switch');
      await select('reply');
      assert.match(await output(),/两个会话都已回答/);
      assert.equal((await page.innerText('.desk .answered')).trim(),'STEP');
      assert.equal((await page.innerText('.other-host .answered')).trim(),'横屏双列');
    } else {
      for (const [key,file] of [['flow','use-live'],['log','use-flows'],['trip','meter-trip']]) {
        await select(key);
        await page.locator('.meter img').evaluate(img => img.decode());
        assert.equal(await page.getAttribute('.meter img','src'), 'assets/lab/' + file + '.png');
      }
    }
    await page.click('.reset-demo');
    assert.equal(await output(), original);
  }
});

test('Toki plays inline on request, seeks, and stops when leaving the film', async t => {
  const page = await pageFor(t, '#toki');
  const movie = page.locator('#toki-film-panel video');
  const playing = position => page.waitForFunction(position => {
    const v = document.querySelector('#toki-film-panel video');
    return !v.paused && v.videoWidth > 0 && v.currentTime > position;
  }, position);
  assert.equal(await movie.getAttribute('src'),null);
  await page.click('#sample [data-action="gallery"]');
  await movie.evaluate(v => { v.muted = true });
  await page.click('#toggle-film');
  assert.equal(new URL(page.url()).hash,'#toki-film');
  await playing(0.05);
  assert.match(await movie.getAttribute('src'), /toki-zh\.(mp4|webm)$/);
  assert.ok(Math.abs(await movie.evaluate(v => v.duration) - 52) < 0.1);
  await movie.evaluate(v => {v.currentTime = 25; v.textTracks[0].mode = 'hidden'});
  await playing(25.1);
  await page.waitForFunction(() => document.querySelector('video').textTracks[0].cues?.length > 0);
  if (await page.isVisible('.film-quality')) {
    const before = await movie.getAttribute('src');
    await page.click('.film-quality');
    await playing(25.1);
    assert.notEqual(await movie.getAttribute('src'),before);
  }
  await page.click('#toggle-film');
  assert.equal(new URL(page.url()).hash,'#toki');
  assert.equal(await movie.evaluate(v => v.paused && !v.hasAttribute('src')),true);
  assert.match(await page.innerText('#sample'),/放映改到 14:40/);

  await page.goto(base + '?lang=en#toki-film');
  assert.ok(await page.isVisible('.film-start'));
  assert.equal(await movie.getAttribute('src'),null);
  await movie.evaluate(v => {v.muted = true});
  await page.click('.film-start');
  await playing(.05);
  assert.match(await movie.getAttribute('src'), /toki-en\.(mp4|webm)$/);
  await movie.evaluate(v => {v.currentTime=51.6});
  await page.waitForFunction(()=>document.querySelector('video').ended);
  await movie.evaluate(v => v.play());
  await playing(.05);
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog',{state:'hidden'});
  assert.ok(await movie.evaluate(v => v.paused && !v.hasAttribute('src')));
});

test('a broken video source falls back, with a download and retry if both fail', {skip:!!process.env.LIVE}, async t => {
  const page = await pageFor(t, '#toki-film');
  const movie = page.locator('video');
  await movie.evaluate(v => {v.muted = true});
  const dual = await page.isVisible('.film-quality');
  if (dual) {
    await page.route('**/toki-zh.mp4',route=>route.abort());
    await page.click('.film-start');
    await page.waitForFunction(()=>document.querySelector('video').currentTime > 0);
    assert.match(await movie.getAttribute('src'),/\.webm$/);
    await page.click('#toggle-film');
  }
  await page.route('**/films/*.{mp4,webm}',route=>route.abort());
  await page.click(dual ? '#toggle-film' : '.film-start');
  await page.waitForSelector('.film-retry');
  assert.equal(await page.getAttribute('.film-links [download]','href'),'assets/films/toki-zh.mp4');
  await page.unroute('**/films/*.{mp4,webm}');
  if (dual) await page.unroute('**/toki-zh.mp4');
  await page.click('.film-retry');
  await page.waitForFunction(()=>document.querySelector('video').currentTime > 0);
  assert.ok(await page.isHidden('.film-retry'));
});

test('mobile navigation, touch input, switch language and open a project directly', async t => {
  const page = await pageFor(t, '', {viewport:{width:375,height:750},hasTouch:true});
  await page.tap('.mobile-menu');
  await page.tap('nav [href="#lab"]');
  await page.waitForSelector('nav',{state:'hidden'});
  await page.tap('#clear-pixels');
  await page.locator('[role=gridcell]').first().tap();
  assert.equal(await page.locator('[aria-selected=true]').count(),1);
  await page.tap('[data-color="2"]');
  await page.tap('#language');
  await page.waitForSelector('html[lang="en"]');
  assert.equal(new URL(page.url()).hash,'#lab');
  assert.equal(new URL(page.url()).searchParams.has('face'),false);
  assert.equal(await page.locator('[aria-selected=true]').count(),1);
  assert.equal(await page.getAttribute('[data-color="2"]','aria-pressed'),'true');
  await page.goto(base + '?lang=en#workbench');
  await page.waitForSelector('dialog[open]');
  assert.equal(await page.textContent('#project-title'),'Tablet Workbench');
  assert.equal(await page.getAttribute('html','lang'),'en');
  assert.equal(await page.getAttribute('#download-folio','href'),'output/pdf/TokenParty-en.pdf');
  await page.tap('#close-project');
  await page.waitForSelector('dialog',{state:'hidden'});
  await page.tap('#language');
  await page.waitForSelector('html[lang="zh-CN"]');
  assert.equal(new URL(page.url()).hash,'#projects');
});

test('draw, erase and undo an entire stroke, then export and reload a design', async t => {
  const page = await pageFor(t, '#lab');
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),'tokenparty-test-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const count = () => page.locator('[aria-selected=true]').count();
  const cells = page.locator('[role=gridcell]');
  assert.equal(await cells.count(),192);
  await page.click('#clear-pixels');
  assert.equal(await count(),0);
  const start = await cells.first().boundingBox();
  const end = await cells.nth(15).boundingBox();
  const stroke = async () => {
    await page.mouse.move(start.x + 5,start.y + 5);
    await page.mouse.down();
    await page.mouse.move(end.x + 5,end.y + 5,{steps:4});
    await page.mouse.up();
  };
  await stroke();
  assert.equal(await count(),16);
  await stroke();
  assert.equal(await count(),0);
  await page.click('#undo-pixels');
  assert.equal(await count(),16);
  await cells.first().focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  assert.equal(await count(),17);
  await page.click('[data-color="1"]');
  assert.equal(await page.locator('.hero-device canvas').count(),1);

  for (const selector of ['#save-png','#save-c']) {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click(selector)]);
    await dl.saveAs(path.join(dir,dl.suggestedFilename()));
  }
  const image = await fs.readFile(path.join(dir,'toki-face.png'));
  assert.equal(image.subarray(1,4).toString(),'PNG');
  assert.equal(image.readUInt32BE(16),1024);
  assert.equal(image.readUInt32BE(20),768);
  const header = await fs.readFile(path.join(dir,'toki-face.h'),'utf8');
  assert.match(header, /0xff, 0xff/);
  assert.match(header, /0x80, 0x00/);
  assert.equal((header.match(/0x\w{2}\b/g) ?? []).length,24);
  if (process.env.TEST_CC) {
    const program = `#include "toki-face.h"
int main(void) {
  if (sizeof toki_face != 24 || TOKI_COLOR_RGB565 != 0x4ed8u) return 1;
  for (unsigned y=0;y<=12;y++)
    for (unsigned x=0;x<=16;x++)
      if (toki_pixel(x,y) != ((y==0 && x<16) || (x==0 && y==1))) return 2;
  return 0;
}`;
    for (const [compiler,lang,std] of [['cc','c','c99'],['c++','c++','c++11']]) {
      execFileSync(compiler, ['-x',lang,'-std='+std,'-Wall','-Werror','-','-o','pixel-check'],{input:program,cwd:dir});
      execFileSync(path.join(dir,'pixel-check'));
    }
  }
  // Intercept writes to avoid changing the developer's clipboard.
  await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{value:{writeText:text=>{window.copied=text}}}));
  await page.click('#share-pixels');
  const link = new URL(await page.evaluate(()=>window.copied));
  assert.equal(link.hash,'#lab');
  assert.equal(link.searchParams.get('face'),'1ffff8000'+'0'.repeat(40));
  await page.goto(link.href);
  assert.equal(await count(),17);
  assert.equal(await page.getAttribute('[data-color="1"]','aria-pressed'),'true');
  await page.goto(base + '?face=invalid#lab');
  assert.equal(await page.getAttribute('[data-preset="smile"]','aria-pressed'),'true');
});

test('both languages fit narrow phones, tablets and desktops without horizontal scrolling', async t => {
  const page = await pageFor(t);
  const errors = [];
  for (const lang of ['zh','en']) {
    const target = base + '?lang=' + lang;
    await page.goto(target);
    await page.evaluate(()=>document.fonts.ready);
    for (const width of [320,360,390,430,555,600,760,768,944,992,1024,1280,1440,1920]) {
      await page.setViewportSize({width,height:840});
      // WebKit applies viewport font sizes during the next layout frame.
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const issues = await page.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth) issues.push('page');
        for (const el of document.querySelectorAll('.intro h1, .actions, .filters, .section-bar, .export-row, .editor, .card-title, .evidence, .edit-row, .annotation span')) {
          const rect = el.getBoundingClientRect();
          if (rect.left < -1 || rect.right > innerWidth+1 || (el.scrollWidth > el.clientWidth+2 && !el.matches('.intro h1'))) issues.push(el.className || el.tagName);
        }
        return issues;
      });
      if (issues.length) errors.push({lang,width,issues});
    }
    await page.setViewportSize({width:320,height:610});
    for (const name of names) {
      await page.goto(target + '#' + name);
      await page.waitForSelector(`[data-name="${name}"]`);
      assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth <= el.clientWidth + 1), lang + '#' + name);
    }
  }
  assert.deepEqual(errors,[]);
});

test('automated accessibility checks for home and project dialogs', async t => {
  const page = await pageFor(t);
  for (const query of ['', '?lang=en']) {
    await page.goto(base + query);
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for (const suffix of ['',...names.map(name=>'#'+name),'#toki-film']) {
      if (suffix) {
        await page.goto(base + query + suffix);
        await page.waitForSelector(suffix === '#toki-film' ? '.film-start' : `[data-name="${suffix.slice(1)}"]`);
      }
      const issues = await page.evaluate(async() => {
        const report = await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
        return report.violations.map(v=>[v.id,...v.nodes.slice(0,3).map(n=>n.target.join(' '))]);
      });
      assert.deepEqual(issues,[],query + suffix);
    }
  }
});

test('project links and PDF remain available without scripts', async t => {
  const page = await pageFor(t, '', {javaScriptEnabled:false});
  const cards = await page.locator('.card').all();
  const links = await Promise.all(cards.map(card => card.getAttribute('href')));
  assert.equal(links.length,5);
  assert.ok(links.every(href=>href.startsWith('https://') || href.endsWith('.md')));
  assert.ok(await page.locator('#download-folio').isVisible());
  assert.ok(await page.locator('#lab').isHidden());
});
