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
  const page = await browser.newPage({locale:'zh-CN',colorScheme:'light',reducedMotion:'reduce',...options});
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

test('the bilingual headline sends Toki a temporary heart without modifying a shared pixel drawing', async t => {
  const suffix = '?lang=zh&face=1ffff' + '0'.repeat(44);
  const page = await pageFor(t, suffix, {viewport:{width:375,height:770},hasTouch:true,colorScheme:'dark'});
  const mark = page.locator('.ai-mark');
  const heart = page.locator('.love-face');
  const face = () => page.locator('.hero-device canvas').evaluate(el=>el.toDataURL());
  const selectedTitle = () => page.locator('#hero-title').evaluate(el=>{
    const selection = getSelection();
    selection.selectAllChildren(el);
    const text = selection.toString().trim().replace(/\s+/g,' ');
    selection.removeAllRanges();
    return text;
  });
  const before = await face();
  const title = '我们超AI玩，你想活出怎样的人生？';
  assert.equal(await page.getByRole('heading',{level:1,name:title,exact:true}).count(),1);
  assert.equal((await selectedTitle()).replace(/\s/g,''),title);
  assert.ok(await heart.isHidden());
  await mark.tap();
  assert.ok(await heart.isVisible());
  assert.equal(await mark.evaluate(el=>getComputedStyle(el,'::after').content),'"爱"');
  assert.equal(await mark.evaluate(el=>getComputedStyle(el,'::after').opacity),'1');
  assert.equal(await page.locator('.motto').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  await heart.waitFor({state:'hidden'});
  assert.equal(await face(),before);
  assert.equal(await page.locator('[aria-selected=true]').count(),16);
  assert.equal(page.url(),base+suffix);
  await page.click('#language');
  const english = 'We love to play with AI. What kind of life do you want to live?';
  await page.getByRole('heading',{level:1,name:english,exact:true}).waitFor();
  assert.equal(await selectedTitle(),english);
  await mark.press('Enter');
  assert.ok(await heart.isVisible());
  assert.equal(await mark.locator('span').evaluate(el=>getComputedStyle(el).opacity),'1');
  assert.equal(await face(),before);
});

test('filter counts, dialog deep links, accessible Escape and browser navigation', async t => {
  const page = await pageFor(t);
  const visible = page.locator('.project:visible');
  for (const [filter, expected] of [
    ['hardware', ['toki','pebble','solis']], ['software',['gateway','workbench']], ['all', names],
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
  const mediaTimeout = {timeout:process.env.LIVE ? 45000 : 6000};
  const playing = position => page.waitForFunction(position => {
    const v = document.querySelector('#toki-film-panel video');
    return !v.paused && !v.seeking && v.readyState >= 2 && v.videoWidth > 0 && v.currentTime > position;
  }, position, mediaTimeout);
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
  await page.waitForFunction(() => document.querySelector('video').textTracks[0].cues?.length > 0, null, mediaTimeout);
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
  await page.waitForFunction(()=>document.querySelector('video').ended, null, mediaTimeout);
  await movie.evaluate(v => v.play());
  await playing(.05);
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog',{state:'hidden'});
  assert.ok(await movie.evaluate(v => v.paused && !v.hasAttribute('src')));
});

test('a stalled film can recover at the same time, without restarting after pause or close', {skip:!!process.env.LIVE}, async t => {
  const page = await pageFor(t, '#toki-film');
  const movie = page.locator('video');
  await page.clock.install();
  const canSwitch = await page.isVisible('.film-quality');
  let release;
  const hold = new Promise(resolve => { release = resolve });
  const requested = [];
  await page.route('**/films/*.{mp4,webm}', async route => {
    const file = route.request().url().split('/').pop();
    requested.push(file);
    if (file.endsWith('.webm') && canSwitch) return route.fallback();
    await hold;
    await route.abort();
  });
  try {
    await movie.evaluate(v => {v.muted = true});
    const start = page.waitForRequest('**/films/*.{mp4,webm}');
    await page.click('.film-start');
    await start;
    const hd = (await movie.getAttribute('src')).endsWith('.mp4');
    if (!hd && canSwitch) return t.skip('Browser already prefers data saver');
    await movie.evaluate(v => { v.currentTime = 25 });
    await page.clock.fastForward(8200);
    if (canSwitch) {
      await page.waitForFunction(() => {
        const v = document.querySelector('video');
        return !v.paused && !v.seeking && v.currentTime > 25.05 && v.videoWidth > 0;
      });
      assert.match(await movie.getAttribute('src'), /\.webm$/);
      assert.ok(await page.isHidden('.film-retry'));
      // An explicit return to HD must not produce an endless switch loop.
      await page.click('.film-quality');
      await page.clock.fastForward(8200);
      assert.match(await movie.getAttribute('src'), /\.mp4$/);
      assert.ok(await page.isVisible('.film-retry'));
      await page.click('.film-retry');
      await page.clock.fastForward(8200);
      await page.waitForFunction(() => {
        const v = document.querySelector('video');
        return !v.paused && !v.seeking && v.currentTime > 25.05 && v.videoWidth > 0;
      });
      assert.ok(await page.isHidden('.film-retry'));
    } else assert.ok(await page.isVisible('.film-retry'));
    await page.click('#toggle-film');

    requested.length = 0;
    await page.click('#toggle-film');
    await movie.evaluate(v => v.pause());
    await page.clock.fastForward(9000);
    assert.ok(await movie.evaluate(v => v.paused));
    assert.ok(await page.isHidden('.film-retry'));
    await page.click('#toggle-film');
    await page.click('#toggle-film');
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog',{state:'hidden'});
    await page.clock.fastForward(9000);
    assert.ok(await movie.evaluate(v => v.paused && !v.hasAttribute('src')));
    assert.ok(!canSwitch || !requested.some(file => file.endsWith('.webm')));
  } finally {
    release();
  }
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
  await page.tap('nav [href="#projects"]');
  await page.waitForSelector('nav',{state:'hidden'});
  await page.tap('.card[data-open="toki"]');
  await page.tap('.shortcuts [href="#lab"]');
  await page.waitForSelector('dialog',{state:'hidden'});
  assert.equal(new URL(page.url()).hash,'#lab');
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
          if (rect.left < -1 || rect.right > innerWidth+1 || el.scrollWidth > el.clientWidth+2) issues.push(el.className || el.tagName);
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
  assert.equal(await page.getAttribute('.card[data-open=workbench]', 'href'), 'https://github.com/Jasonbroker/t3-hub');
  assert.ok(await page.locator('noscript a[href="https://github.com/tokenpartyhub/toki"]').isVisible());
  assert.ok(await page.locator('#download-folio').isVisible());
  assert.ok(await page.locator('#lab').isHidden());
});

test('the organization root and public sections advertise the same URLs to visitors and link previews', async t => {
  const page = await pageFor(t, '', {javaScriptEnabled:false});
  assert.equal(base, 'https://tokenpartyhub.github.io/');
  for (const section of ['', 'blog/', 'inside/', 'ai/', 'about/', 'resume/']) {
    const url = base + section;
    if (section) await page.goto(url);
    assert.equal(page.url(), url);
    assert.equal(await page.getAttribute('link[rel="canonical"]','href'), url);
    assert.equal(await page.getAttribute('meta[property="og:url"]','content'), url);
    assert.ok((await page.getAttribute('meta[property="og:image"]','content')).startsWith(base + 'assets/'));
    for (const [tag, lang] of [['zh-Hans','zh'], ['en','en']]) {
      assert.equal(await page.getAttribute('link[hreflang="' + tag + '"]','href'), url + '?lang=' + lang);
    }
  }
});

test('language follows the main system preference, with explicit bilingual share URLs', async t => {
  for (const [locale,lang] of [['zh-TW','zh-CN'],['en-US','en'],['fr-CA','en']]) {
    const page = await pageFor(t,'',{locale});
    assert.equal(await page.getAttribute('html','lang'),lang);
    const handoutLang = lang === 'en' ? 'en' : 'zh';
    assert.equal(await page.getAttribute('.paper-foot a.qr','href'),base+'?lang='+handoutLang);
    assert.equal(await page.getAttribute('#qr','src'),handoutLang==='en'?'assets/qr-en.svg':'assets/qr.svg');
    assert.deepEqual(await page.locator('#nav a').evaluateAll(nodes=>nodes.map(n=>n.dataset.tab)),['projects','board','blog','ai','about']);
    assert.equal(await page.locator('#nav a[data-tab="blog"]').innerText(),'Blog');
    assert.equal(await page.locator('nav [href="#lab"]').count(),0);
    assert.equal(await page.locator('#nav a[aria-current]').getAttribute('data-tab'),'projects');
    await page.click('#nav [data-tab=ai]');
    await page.waitForSelector('.notes-index:visible');
    assert.equal(await page.getAttribute('html','lang'),lang);
    assert.equal(await page.locator('#nav a[aria-current]').getAttribute('data-tab'),'ai');
    assert.ok(!new URL(page.url()).searchParams.has('lang'));
    await page.click('#language');
    const manual = lang === 'en' ? 'zh' : 'en';
    await page.waitForURL(base+'ai/?lang='+manual);
    assert.equal(await page.getAttribute('html','lang'),manual==='zh' ? 'zh-CN' : 'en');
    await page.click('#nav a[data-tab=about]');
    await page.waitForSelector('.about-page:visible');
    assert.equal(new URL(page.url()).searchParams.get('lang'), manual);
    await page.click('.team-hero:visible [href="#team"]');
    assert.equal(new URL(page.url()).hash,'#team');
    const creatorLinks=page.locator('#team .identity:visible ~ .actions');
    const x=creatorLinks.locator('a[href="https://x.com/JasonBroker"]');
    assert.equal(await x.count(),1);
    assert.match(await x.innerText(),/@JasonBroker/);
    assert.equal(await creatorLinks.locator('a[href="https://github.com/Jasonbroker"]').count(),1);
    await creatorLinks.locator('a.solid').click();
    await page.waitForSelector('.cv:visible');
    assert.equal(page.url(),base+'resume/?lang='+manual);
    assert.equal(await page.locator('.cv:visible').count(),1);
    assert.equal(await page.locator('.cv:visible h3').count(),5);
    assert.equal(await page.locator('a.resume-download:visible').getAttribute('href'),'../output/pdf/Jason-Zhou-Resume-'+manual+'.pdf');
    assert.equal(await page.locator('.cv:visible a[href="https://github.com/Jasonbroker"]').count(),1);
    const portfolio = page.locator('.cv:visible a[href="' + base + '?lang=' + manual + '"]');
    assert.equal(await portfolio.innerText(),new URL(base).host);
    assert.equal(await page.locator('.cv:visible a[href^="mailto:"], .cv:visible a[href^="tel:"]').count(),0);
    await page.click('#nav a[data-tab=projects]');
    await page.waitForSelector('.gallery');
    assert.equal(page.url(),base+'?lang='+manual+'#projects');
  }
});

test('theme follows system changes, explicit preference persists, and System restores it', async t => {
  const page = await pageFor(t,'about/',{locale:'en-US',colorScheme:'dark'});
  const palette = () => page.getAttribute('html','data-theme');
  assert.equal(await palette(),'dark');
  assert.equal(await page.inputValue('#theme'),'system');
  await page.emulateMedia({colorScheme:'light'});
  await page.waitForSelector('html[data-theme=light]');
  await page.selectOption('#theme','dark');
  assert.equal(await palette(),'dark');
  await page.click('.resume-cta');
  await page.waitForSelector('.cv:visible');
  assert.equal(await palette(),'dark');
  assert.equal(await page.inputValue('#theme'),'dark');
  await page.selectOption('#theme','system');
  assert.equal(await palette(),'light');
  await page.emulateMedia({colorScheme:'dark'});
  await page.waitForSelector('html[data-theme=dark]');
  await page.selectOption('#theme','light');
  await page.reload();
  assert.equal(await palette(),'light');
  assert.equal(await page.inputValue('#theme'),'light');
});

test('project stories, component diagrams and both trace paths are navigable and shareable', async t => {
  const page = await pageFor(t,'?lang=en#projects',{viewport:{width:375,height:740},colorScheme:'dark'});
  for (const name of names) {
    await page.click('.card[data-open="'+name+'"]');
    assert.match(await page.innerText('.project-intro'),/Why we built it/);
    assert.match(await page.innerText('.project-intro'),/The friction/);
    const pool = {workbench:'hub',solis:'pd'}[name] || name;
    assert.equal(await page.getAttribute('.shortcuts .project-board','href'),base+'board/?lang=en#project/'+pool+'/all');
    assert.match(await page.innerText('.notes'),/How it works/);
    await page.click('.shortcuts [data-jump]');
    assert.equal(new URL(page.url()).hash,'#'+name+'-architecture');
    assert.equal(await page.locator('.components:visible [data-node]').count(),4);
    const details = new Set();
    for (const node of await page.locator('.components [data-node]').all()) {
      await node.click();
      assert.equal(await page.locator('[data-node][aria-pressed=true]').count(),1);
      details.add(await page.innerText('.inspect'));
    }
    assert.equal(details.size,4);
    const views = page.locator('.view-choices [data-view]:not([data-view=diagram])');
    assert.equal(await views.count(),2);
    for(const view of await views.all()) {
      const type = await view.getAttribute('data-view');
      await view.click();
      const href = '#'+name+'-trace-'+type;
      assert.equal(new URL(page.url()).hash, href);
      assert.equal(new URL(await page.getAttribute('#language','href')).hash,href);
      assert.ok(await page.isHidden('.components'));
      const rows = await page.locator('.sequence [data-step]').all();
      assert.ok(rows.length >= 3);
      for (const [i,row] of rows.entries()) {
        await row.click();
        assert.equal(await row.getAttribute('aria-pressed'),'true');
        assert.ok((await page.innerText('.step-detail b')).startsWith((i+1)+' / '+rows.length));
        assert.ok((await page.innerText('.step-detail p')).length > 30);
      }
      const source = await page.getAttribute('.source-link','href');
      assert.ok(source.startsWith('https://'));
      if (name==='workbench') {
        const path = {
          answer:'packages/client-runtime/src/hub/dialogue.ts#L93-L116',
          switch:'apps/mobile/src/features/hub/useHubVoice.ts#L138-L170',
        }[type];
        assert.ok(path);
        assert.match(source, /^https:\/\/github\.com\/Jasonbroker\/t3-hub\/blob\/[0-9a-f]{40}\/source\//);
        assert.ok(source.endsWith('/source/' + path));
      }
      if (name==='gateway') {
        assert.ok((await page.getAttribute('.proof-link','href')).endsWith('docs/gateway.md#english'));
        assert.match(await page.innerText('.sequence-status'),type==='failover' ? /2 mock provider calls/ : /0 mock provider calls/);
      }
      assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth <= el.clientWidth + 1));
    }
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog',{state:'hidden'});
    assert.equal(new URL(page.url()).hash,'#projects');
  }
  await page.goto(base+'?lang=en#gateway-trace-budget');
  assert.equal(await page.locator('.blueprint').getAttribute('data-view'),'budget');
  assert.equal(await page.locator('.actors b').count(),4);
  assert.ok(await page.locator('#gateway-architecture').evaluate(el=>el.getBoundingClientRect().top>=0));
  await page.reload();
  await page.waitForSelector('.timing');
  assert.match(await page.innerText('.sequence'),/Local 429/);
  await page.click('[data-view=diagram]');
  assert.equal(new URL(page.url()).hash,'#gateway-architecture');
  await page.click('#close-project');
  await page.waitForSelector('dialog',{state:'hidden'});
});

test('a phone visitor opening an engineering link can return to the start of the right project', async t => {
  const page = await pageFor(t, '?lang=en#gateway-trace-budget', {viewport:{width:320,height:640},hasTouch:true});
  for (const [link,project] of [['gateway-trace-budget','gateway'],['toki-architecture','toki'],['pd300w-desk','solis']]) {
    await page.goto(base+'?lang=en#'+link);
    await page.waitForSelector('.to-overview:visible');
    await page.tap('.to-overview');
    assert.equal(new URL(page.url()).hash,'#'+project);
    assert.equal(await page.locator('dialog').evaluate(el=>el.scrollTop), 0);
    assert.ok(await page.locator('#project-title').evaluate(el=>el === document.activeElement));
    assert.ok(await page.locator('.to-overview').isHidden());
    assert.equal(await page.locator('.demo').getAttribute('data-name'),project);
  }
});

test('project stories link to the Android extension and build guide in both languages', async t => {
  const page = await pageFor(t, '?lang=zh#workbench', {viewport:{width:320,height:740},colorScheme:'dark'});
  const repo = 'https://github.com/Jasonbroker/t3-hub';
  const source = repo + '/tree/main/source';
  for (const [lang, shortcut, build, notes] of [
    ['zh','查看源码','构建与测试',''],
    ['en','Source code','Build & test','#english'],
  ]) {
    if (lang === 'en') await page.goto(base + '?lang=en#workbench');
    await page.waitForSelector('.demo[data-name=workbench]');
    assert.match(await page.textContent('.card[data-open=workbench] + .evidence'), /MIT/);
    assert.equal(await page.locator('.shortcuts').getByRole('link',{name:shortcut,exact:true}).getAttribute('href'),source);
    assert.match(await page.innerText('.notes'),/T3 Code v0\.1\.18/);
    const resources = page.locator('.resources');
    assert.equal(await resources.locator('a').first().getAttribute('href'),source);
    assert.equal(await resources.getByRole('link',{name:build,exact:true}).getAttribute('href'),repo + '/blob/main/BUILD.md');
    const urls = await resources.locator('a').evaluateAll(links => links.map(link => link.href));
    assert.ok(urls.includes('https://github.com/tokenpartyhub/tokenpartyhub.github.io/blob/main/docs/workbench.md' + notes));
    assert.ok(urls.includes(repo + '/issues/1'));
    assert.ok(await page.locator('dialog').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  }
});

test('Toki separates the device and Mac code from the interactive demo in both languages', async t => {
  const page = await pageFor(t, '?lang=zh#toki', {viewport:{width:375,height:760},hasTouch:true});
  const repo = 'https://github.com/tokenpartyhub/toki';
  for (const [lang, source, demo] of [
    ['zh', '固件与 Mac 端源码', '演示源码'],
    ['en', 'Firmware & Mac code', 'Demo source'],
  ]) {
    if (lang === 'en') await page.goto(base + '?lang=en#toki');
    await page.waitForSelector('.demo[data-name=toki]');
    assert.equal(await page.locator('.shortcuts a[href="' + repo + '"]').count(), 1);
    const resources = page.locator('.resources');
    assert.equal(await resources.getByRole('link',{name:source,exact:true}).getAttribute('href'), repo);
    assert.equal(await resources.getByRole('link',{name:demo,exact:true}).getAttribute('href'), repo + '-site');
    assert.equal(await resources.locator('a[href="https://tokenpartyhub.github.io/toki-site/?lang=' + lang + '"]').count(), 1);
  }
});

test('PD300W has one TokenParty hardware entry, product site, source and backlog', async t => {
  const page = await pageFor(t);
  const product = 'https://tokenpartyhub.github.io/solis-300w/';
  const repo = 'https://github.com/tokenpartyhub/solis-300w';
  for (const lang of ['zh','en']) {
    const landing = product + '?lang=' + lang;
    await page.goto(base + '?lang=' + lang + '#solis');
    assert.equal(await page.locator('.project[data-category=hardware] a[data-open=solis]').count(), 1);
    assert.equal(await page.locator('.shortcuts a[href="' + landing + '"]').count(), 1);
    const links = await page.locator('.resources a').evaluateAll(nodes => nodes.map(a => a.href));
    assert.deepEqual(links, [
      landing, product + 'feature/' + (lang === 'en' ? '?view=meter-home-en' : ''),
      product + 'firmware.html#pack', repo, repo + '/issues/2',
    ]);
    await page.goto(base + 'about/?lang=' + lang);
    const groups = page.locator('.team-projects:visible > div');
    const projects = await groups.first().locator('a').evaluateAll(nodes => nodes.map(a => a.hash));
    assert.deepEqual(projects, ['#toki','#pebble','#solis']);
    assert.deepEqual(await groups.last().locator('a').evaluateAll(nodes => nodes.map(a => a.hash)), ['#workbench']);
    await page.goto(base + 'resume/?lang=' + lang);
    const résumé = page.locator('.cv:visible');
    for (const url of [repo,landing]) assert.equal(await résumé.locator('a[href="' + url + '"]').count(), 1);
  }
});

test('desk mode compares power, estimates energy and expires stale indicators with no device calls', async t => {
  const page = await pageFor(t,'?lang=zh#pd300w-desk',{viewport:{width:320,height:740},colorScheme:'dark'});
  const calls = [];
  page.on('request',r=>{if (['fetch','xhr','eventsource','websocket'].includes(r.resourceType())) calls.push(r.url());});
  await page.waitForSelector('.desk-lab');
  assert.equal(await page.innerText('#project-title'),'PD300W 超级充电器');
  const meter = () => page.innerText('.instrument');
  const pick = key => page.click('[data-desk="'+key+'"]');
  const mode = key => page.click('[data-case="'+key+'"]');
  assert.match(await meter(),/42 W/);
  await pick('camera');
  assert.match(await meter(),/65 W/);
  await pick('camera');
  assert.match(await meter(),/18 W/);
  await mode('pack');
  assert.match(await meter(),/16\.0 \/ 20 Wh/);
  await pick('5');
  assert.match(await meter(),/14\.0 \/ 20 Wh/);
  await pick('20');
  assert.match(await page.innerText('.outcome'),/三台都能达到目标/);
  await mode('focus');
  assert.match(await meter(),/专注到/);
  await pick('open');
  assert.match(await meter(),/01/);
  await pick('offline');
  assert.match(await meter(),/连接已过期/);
  assert.doesNotMatch(await meter(),/01/);
  assert.match(await meter(),/42 W/);
  assert.deepEqual(calls,[]);
  await page.goto(base+'?lang=zh#pd300w');
  assert.equal(await page.innerText('#project-title'),'PD300W 超级充电器');
  await page.goto(base+'?lang=zh#solis');
  assert.equal(await page.innerText('#project-title'),'PD300W 超级充电器');
});

test('secondary pages fit both languages and keep the right content visible', async t => {
  const page = await pageFor(t);
  const widths = [320,375,390,480,555,600,700,760,761,800,900,1000,1121,1290,1600];
  for (const lang of ['zh','en']) {
    for (const route of ['ai/','about/','resume/','inside/','blog/']) {
      await page.goto(base+route+'?lang='+lang);
      await page.waitForSelector('[data-locale='+lang+']:visible');
      assert.equal(await page.locator('main h1:visible').count(),1);
      const visible = await page.locator('main [data-locale]:visible').evaluateAll(nodes=>nodes.map(el=>el.dataset.locale));
      assert.deepEqual([...new Set(visible)],[lang]);
      const duplicates = await page.locator('[id]').evaluateAll(nodes=>nodes.map(el=>el.id).filter((id,i,ids)=>ids.indexOf(id)!==i));
      assert.deepEqual(duplicates,[]);
      if (route === 'about/') {
        await page.click('.team-hero:visible a[href="#team"]');
        assert.ok(await page.locator('#team').isVisible());
        await page.waitForFunction(()=>{
          const top=document.querySelector('#team').getBoundingClientRect().top;
          const offset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          return Math.abs(top-offset)<3;
        });
      }
      const section = {'resume/':'about','inside/':'blog'}[route] || route.slice(0,-1);
      assert.equal(await page.locator('#nav a[aria-current]').getAttribute('data-tab'),section);
      await page.evaluate(()=>document.fonts.ready);
      for (const width of widths) {
        await page.setViewportSize({width,height:800});
        const overflow = await page.evaluate(async()=>{
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))));
          return [document.documentElement, ...document.querySelectorAll('.bar,.tools,.team-block,.cv,.identity,.resume-bar,.deck,.empty-notes,.writing-hero')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className || el.tagName);
        });
        assert.deepEqual(overflow,[],route+lang+' '+width);
        if (route==='about/') {
          const rows = await page.locator('.creator-profiles:visible a').evaluateAll(links=>
            links.map(link=>Math.round(link.getBoundingClientRect().top)));
          assert.equal(rows.length,2);
          assert.equal(rows[0],rows[1],'GitHub and X should stay together at '+width+'px, '+lang);
        }
      }
    }
  }
});

test('dark mode, secondary pages and diagrams pass automated accessibility checks', async t => {
  const page = await pageFor(t,'',{colorScheme:'dark'});
  for(const lang of ['zh','en']) {
    for(const route of ['ai/','about/','resume/','inside/','blog/','']) {
      const target = base + route +'?lang='+lang;
      await page.goto(target);
      if (route==='inside/') {
        await page.click('.trace-lab:visible [data-stage="2"]');
        await page.click('.mcp-blueprint:visible summary');
        await page.click('.mcp-wire:visible > summary');
        await page.click('.mcp-wire:visible .source-diagram summary');
      }
      await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
      for(const suffix of route ? [''] : ['',...names.map(name=>'#'+name),'#gateway-trace-budget','#toki-trace-timeout','#pd300w-desk','#toki-film']){
        if(suffix) {
          await page.goto(target+suffix);
          await page.waitForSelector('dialog[open]');
        }
        const issues = await page.evaluate(async()=>{
          const report = await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
          return report.violations.map(v=>[v.id,...v.nodes.slice(0,3).map(n=>n.target.join(' '))]);
        });
        assert.deepEqual(issues,[],target+suffix);
      }
    }
  }
});

test('AI takes follow the publication list and keep the selected language on every reading link',async t=>{
  const ids=JSON.parse(await fs.readFile(path.join(__dirname,'../content/essays/published.json'),'utf8'));
  const page=await pageFor(t,'ai/?lang=zh',{viewport:{width:320,height:720},colorScheme:'dark'});
  for (const lang of ['zh','en']) {
    const index=base+'ai/?lang='+lang;
    if (lang==='en') await page.click('#language');
    await page.waitForURL(index);
    const links=page.locator('.notes-index:visible .entry');
    const urls=ids.map(id=>base+'ai/'+id.replace(/^\d+-/,'')+'/?lang='+lang);
    assert.deepEqual(await links.evaluateAll(rows=>rows.map(row=>row.href)),urls);
    const titles=await links.locator('h2').allTextContents();
    if (!ids.length) continue;
    await links.first().click();
    const article=page.locator('.essay:visible');
    for (const [i,url] of urls.entries()) {
      await page.waitForURL(url);
      assert.equal(await article.locator('h1').textContent(),titles[i]);
      assert.equal(await article.locator('.back-link').getAttribute('href'),index);
      const images=article.locator('.prose img');
      const valid=await images.evaluateAll(async imgs=>{
        await Promise.all(imgs.map(img=>img.decode()));
        return imgs.every(img=>img.alt.trim() && img.naturalWidth>0);
      });
      assert.ok(valid);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url);
      const next=article.locator('.next-essay');
      if (ids.length===1) assert.equal(await next.count(),0);
      else {
        assert.equal(await next.getAttribute('href'),urls[(i+1)%urls.length]);
        if (i+1<urls.length) await next.click();
      }
    }
    await article.locator('.back-link').click();
    await page.waitForURL(index);
  }
});

test('Blog keeps Inside AI as its theme, routes to the lab and only lists published work',async t=>{
  const page=await pageFor(t,'blog/?lang=en',{viewport:{width:375,height:760},colorScheme:'dark'});
  const manifest=async file=>JSON.parse(await fs.readFile(path.join(__dirname,'../content/inside/'+file+'.json'),'utf8'));
  const articles=await manifest('published'),series=await manifest('series');
  for(const lang of ['en','zh']){
    const current=page.locator('.blog-index:visible');
    await current.waitFor();
    assert.equal(new URL(page.url()).searchParams.get('lang'),lang);
    assert.equal(await current.locator('h1').textContent(),'Inside AI.');
    assert.equal(await page.locator('#nav a[aria-current]').textContent(),'Blog');
    assert.equal(await current.locator('.entry').count(),articles.length);
    assert.equal(await current.locator('.series-list a').count(),series.length);
    assert.equal(await current.locator('.blog-tools a').last().getAttribute('href'),base+'inside/?lang='+lang+'#kit');
    if(lang==='en') await page.click('#language');
  }
  await page.click('.mobile-menu');
  await page.click('#nav [data-tab=ai]');
  await page.waitForSelector('.notes-index:visible');
  assert.equal(page.url(),base+'ai/?lang=zh');
});

test('Blog series have direct bilingual links and keep project demos separate from chapters',async t=>{
  const series=JSON.parse(await fs.readFile(path.join(__dirname,'../content/inside/series.json'),'utf8'));
  const page=await pageFor(t,'blog/?lang=zh',{viewport:{width:360,height:740},colorScheme:'dark'});
  for (const book of series) {
    const seriesPath=base+'blog/series/'+book.slug+'/';
    await page.locator('.series-list:visible a[href*="/'+book.slug+'/"]').click();
    for (const lang of ['zh','en']) {
      await page.waitForURL(seriesPath+'?lang='+lang);
      const directory=page.locator('.series-index:visible');
      assert.equal(await directory.locator('h1').textContent(),book[lang]+'.');
      assert.equal(await directory.locator('.entry').count(),book.posts.length);
      assert.equal(await directory.locator('.series-related a').count(),(book.projects||[]).length);
      if (book.repository) assert.equal(await directory.locator('.series-meta a').getAttribute('href'),'https://github.com/'+book.repository);
      assert.equal(await directory.locator('.back-link').getAttribute('href'),base+'blog/?lang='+lang);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.click('#language');
    }
    await page.waitForURL(seriesPath+'?lang=zh');
    await page.locator('.series-index:visible .back-link').click();
    await page.waitForURL(base+'blog/?lang=zh');
  }
});

test('Inside AI leaves the example readable until the first click can be handled', {skip:!!process.env.LIVE}, async t=>{
  const page=await pageFor(t);
  let release;
  const hold=new Promise(resolve=>{release=resolve});
  await page.route('**/scripts/inside.js',async route=>{
    await hold;
    await route.fallback();
  });
  try {
    await page.goto(base+'inside/?lang=en#trace',{waitUntil:'commit'});
    await page.locator('html.js').waitFor({state:'attached'});
    assert.equal(await page.locator('.walk-panel:visible').count(),1);
    assert.equal(await page.locator('.inside-kit [download]:visible').count(),1);
    assert.equal(await page.locator('main .with-js:visible').count(),0);
  } finally {
    release();
    await page.waitForLoadState('domcontentloaded');
  }
  await page.locator('.trace-lab:visible [data-stage="1"]').click();
  assert.equal(await page.locator('.walk-panel:visible').getAttribute('data-panel'),'r-09-1');
  assert.equal(new URL(page.url()).hash,'#trace-r-09-agent');
});

test('Inside AI traces an ID, separates tool errors from an empty trace and downloads the verified kit', async t=>{
  const page=await pageFor(t,'?lang=zh',{viewport:{width:1060,height:800}});
  await page.click('#nav a[data-tab="blog"]');
  await page.click('.blog-tools:visible a[href$="#trace"]');
  await page.waitForSelector('.trace-lab:visible');
  assert.equal(page.url(),base+'inside/?lang=zh#trace');
  assert.equal(await page.locator('#nav [aria-current]').textContent(),'Blog');
  const panel=page.locator('.walk-panel:visible');
  const stage=async i=>page.click('.trace-lab:visible [data-stage="'+i+'"]');
  const sample=async id=>page.click('.trace-lab:visible [data-scenario="'+id+'"]');
  const rows=JSON.parse(await fs.readFile(path.join(__dirname,'../tools/gateway-429/traces.json'),'utf8'));
  assert.match(await panel.innerText(),/先约定/);
  for(const id of ['r-09','r-10','missing']){
    await sample(id);
    for (const step of [0,1,2,3]){
      await stage(step);
      const active=await page.locator('.trace-lab:visible [data-stage][aria-pressed=true]').getAttribute('data-stage');
      assert.equal(active,String(step));
      assert.equal(await panel.getAttribute('data-panel'),id+'-'+step);
      assert.equal(await panel.count(),1);
      assert.equal(new URL(page.url()).hash,new URL(await page.getAttribute('#language','href')).hash);
      assert.ok(await panel.locator('code').isVisible());
      if (step===2){
        const shown=await panel.locator('code').textContent();
        if(id==='missing'){
          assert.match(shown,/tool_calls = 0/);
          assert.doesNotMatch(shown,/structuredContent/);
          assert.equal(await page.locator('[data-architecture]:visible').count(),0);
        } else {
          const result=JSON.parse(shown.split('structuredContent\n')[1]);
          assert.deepEqual(result,{request_id:id,...rows[id]});
          assert.ok((await page.locator('[data-architecture]:visible').getAttribute('href')).endsWith(id==='r-09'?'#gateway-trace-failover':'#gateway-trace-budget'));
        }
      }
    }
  }
  await sample('r-10');
  await stage(1);
  await panel.locator('[data-next]').click();
  assert.equal(await panel.getAttribute('data-panel'),'r-10-2');
  await page.click('#language');
  await page.waitForSelector('[lang=en] [data-panel="r-10-2"]:visible');
  assert.match(await panel.innerText(),/Monthly budget exceeded/);
  await page.reload();
  assert.equal(await panel.getAttribute('data-panel'),'r-10-2');
  await page.click('.mcp-blueprint:visible summary');
  const excerpt=await page.locator('.mcp-blueprint:visible pre code').textContent();
  const server=await fs.readFile(path.join(__dirname,'../tools/gateway-429/server.py'),'utf8');
  assert.ok(server.includes(excerpt));
  const kit=page.locator('.inside-kit:visible [download]');
  const archive=await fs.readFile(path.join(__dirname,'../output/kits/inside-ai-429.zip'));
  if (process.env.LIVE) {
    const [download]=await Promise.all([page.waitForEvent('download'),kit.click()]);
    assert.equal(download.suggestedFilename(),'inside-ai-429.zip');
    assert.deepEqual(await fs.readFile(await download.path()),archive);
  } else {
    // Native downloads can bypass page.route() in Chromium and WebKit.
    // Exercise the exact link through the fixture instead of hitting production.
    const bytes=await kit.evaluate(async el=>{
      const result=await fetch(el.href);
      if (!result.ok || !result.headers.get('content-type').includes('application/zip')) throw new Error('Invalid ZIP response');
      return Array.from(new Uint8Array(await result.arrayBuffer()));
    });
    assert.deepEqual(Buffer.from(bytes),archive);
  }
});

test('the MCP sequence is shareable and preserves code indentation if clipboard access fails',async t=>{
  const page=await pageFor(t,'inside/?lang=zh',{viewport:{width:375,height:732}});
  await page.click('.lab-foot:visible a[href="#protocol"]');
  const wire=page.locator('.mcp-wire:visible');
  await page.waitForSelector('#protocol[open]');
  assert.equal(new URL(page.url()).hash,'#protocol');
  assert.equal(new URL(await page.getAttribute('#language','href')).hash,'#protocol');
  await wire.locator('img').evaluate(image=>image.decode());
  await wire.locator('.source-diagram summary').click();
  const code=await wire.locator('pre code').textContent();
  assert.match(code,/sequenceDiagram\n +participant/);
  assert.match(code,/isError=true/);
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('disabled for test')}}});
  });
  await wire.locator('[data-copy-code]').click();
  const fallback=page.locator('#status textarea');
  assert.equal(await fallback.inputValue(),code);
  assert.deepEqual(await fallback.evaluate(n=>[n.selectionStart,n.selectionEnd]),[0,code.length]);
  await page.click('#language');
  await page.waitForSelector('html[lang="en"] #protocol[open]');
  assert.match(await wire.innerText(),/successful lookup/);
  await wire.locator(':scope > summary').click();
  await page.waitForFunction(()=>location.hash==='#kit');
});

test('Inside AI code, navigation and architecture fit narrow screens in both languages',async t=>{
  const page=await pageFor(t,'inside/?lang=en#trace-r-09-mcp',{viewport:{width:320,height:720},colorScheme:'dark'});
  for (const lang of ['en','zh']){
    await page.goto(base+'inside/?lang='+lang+'#trace-r-09-mcp');
    await page.click('.mcp-blueprint:visible summary');
    await page.click('.mcp-wire:visible > summary');
    await page.click('.mcp-wire:visible .source-diagram summary');
    for(const width of [320,360,375,408,480,540,571,670,760,761,778,820,940,961,991,1050,1121,1200,1560]){
      await page.setViewportSize({width,height:760});
      const issues=await page.evaluate(async()=>{
        await document.fonts.ready;
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))));
        const nodes=document.querySelectorAll('.bar, .snippet, .kit-route, .walk-copy, .kit-fold, .source-code, .review-steps, .topic-rows, .trace-lab');
        const errors=[document.documentElement,...nodes].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className);
        const nav=document.getElementById('nav').getBoundingClientRect();
        const logo=document.querySelector('header .brand').getBoundingClientRect();
        const tools=document.querySelector('header .tools').getBoundingClientRect();
        if (nav.width && (nav.left < logo.right+9 || nav.right+9 > tools.left)) errors.push('nav overlap');
        return errors;
      });
      assert.deepEqual(issues,[],lang+' '+width);
    }
  }
});

test('the project board shares public filters across languages, short screens and history', async t=>{
  const page = await pageFor(t,'?lang=zh',{viewport:{width:375,height:770},hasTouch:true,colorScheme:'dark'});
  const {projects} = require('../scripts/board-data');
  const issue = (p,number,label,kind,title,fields={})=>({
    repository_url:'https://api.github.com/repos/'+p.repo,number,title,
    labels:['需求池',kind,label].map(name=>({name})),updated_at:'2026-12-31T00:00:00Z',
    state:'open',body:'Untrusted body',html_url:'https://example.org/ignored',...fields,
  });
  const pd = projects.find(p=>p.id==='pd');
  const injection = '<img src=x onerror=alert(1)> #67';
  const items = [
    ...projects.map(p=>issue(p,41,'待验收','feature','Feature '+p.id)),
    issue(pd,67,'测试中','bug',injection),issue(pd,68,'待实测','enhancement','Field test'),
    issue(pd,69,'已完成','bug','Fixed',{state:'closed',state_reason:'completed'}),
    issue(pd,71,'已完成','bug','Duplicate',{state:'closed',state_reason:'not_planned'}),
    issue(pd,pd.pool,'进行中','feature','Index'),issue(pd,73,'可开发','bug','PR',{pull_request:{}}),
    ...Array.from({length:30},(_,i)=>issue(pd,100+i,'可开发','question','More '+i)),
  ];
  let calls=0;
  await page.route('https://api.github.com/**',route=>{
    calls++;
    return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{items,total_count:items.length,incomplete_results:false}});
  });
  await page.tap('.gallery-heading a');
  await page.waitForURL(base+'board/?lang=zh');
  const board = page.locator('.board:visible');
  const ready = async()=>board.locator('.board-items[aria-busy=false]').waitFor();
  await ready();
  assert.equal(await board.count(),1);
  assert.equal(await page.getAttribute('#nav [aria-current]','data-tab'),'board');
  assert.equal(new URL(page.url()).search,'?lang=zh');
  assert.equal(calls,1);
  assert.equal(await board.locator('[data-scope=review] strong').textContent(),String(projects.length+1));
  assert.equal(await board.locator('[data-scope=done] strong').textContent(),'1');
  assert.equal(await board.locator('.board-row').count(),30);
  await board.locator('.board-more').click();
  assert.equal(await board.locator('.board-row').count(),projects.length+32);
  await board.locator('[data-scope=review]').click();
  assert.equal(new URL(page.url()).hash,'#review');
  await board.locator('.board-project-select').selectOption('pd');
  assert.equal(await board.locator('.board-row').count(),2);
  assert.equal(await board.locator('.board-result a').getAttribute('href'),'https://github.com/tokenpartyhub/solis-300w/issues/2');
  await board.locator('.board-stage').selectOption('testing');
  await board.locator('.board-type').selectOption('bug');
  assert.equal(new URL(page.url()).hash,'#project/pd/testing/bugs');
  const issueLink=board.locator('.board-issue');
  assert.equal(await issueLink.textContent(),injection);
  assert.equal(await issueLink.getAttribute('href'),'https://github.com/tokenpartyhub/solis-300w/issues/67');
  assert.equal(await board.locator('.board-row img').count(),0);
  await board.locator('input').fill('unmatched private search');
  assert.ok(await board.locator('.board-empty').isVisible());
  assert.ok(!page.url().includes('unmatched'));
  await board.locator('input').fill('#67');
  assert.equal(await board.locator('.board-row').count(),1);
  await page.tap('#language');
  await page.waitForURL(base+'board/?lang=en#project/pd/testing/bugs');
  await page.waitForSelector('html[lang=en] .board-items:visible[aria-busy=false]');
  assert.equal(await board.count(),1);
  assert.equal(new URL(page.url()).hash,'#project/pd/testing/bugs');
  assert.equal(await board.locator('.board-phase').textContent(),'Testing');
  assert.equal(await board.locator('input').inputValue(),'');
  assert.equal(calls,1);
  assert.ok(await page.evaluate(()=>!JSON.stringify(localStorage).includes('Untrusted body')));
  await board.locator('[data-scope=done]').click();
  assert.equal(await issueLink.textContent(),'Fixed');
  await page.goBack();
  await board.locator('[data-scope=testing][aria-pressed=true]').waitFor();
  await board.locator('.board-clear').click();
  assert.equal(new URL(page.url()).hash,'');
  await board.locator('.board-refresh').click();
  await ready();
  assert.equal(calls,2);
  for (const width of [320,375,760,761,920,921,1050,1121,1450]) {
    await page.setViewportSize({width,height:750});
    const touchHeights=await board.locator('.board-filters select:visible').evaluateAll(list=>list.map(n=>n.getBoundingClientRect().height));
    assert.ok(touchHeights.length>=2 && touchHeights.every(height=>height>=44),String(width));
    const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.bar,.board-summary button,.board-filters,.board-row,.board-project-buttons button')]
      .filter(n=>n.clientWidth && n.scrollWidth>n.clientWidth+1).map(n=>n.className));
    assert.deepEqual(overflow,[],String(width));
  }
  await board.locator('[data-project=hub]').click();
  assert.equal(await board.locator('.board-row').count(),1);
  if ((!process.env.BROWSER || process.env.BROWSER==='chromium') && !process.env.LIVE) {
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for(const width of [360,1280]){
      await page.setViewportSize({width,height:820});
      const issues=await page.evaluate(async()=>(await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}})).violations.map(v=>v.id));
      assert.deepEqual(issues,[]);
    }
  }
});

test('the project board remains useful offline and links to GitHub without scripts',async t=>{
  const plain=await pageFor(t,'board/',{javaScriptEnabled:false});
  const {projects}=require('../scripts/board-data');
  assert.equal(await plain.locator('.board-sources:visible a').count(),projects.length);
  const page=await pageFor(t,'?lang=en');
  await page.route('https://api.github.com/**',r=>r.abort());
  await page.goto(base+'board/?lang=en#review');
  await page.waitForSelector('.board-items:visible[aria-busy=false]');
  const board=page.locator('.board:visible');
  assert.equal(await board.locator('.board-warning a').count(),projects.length);
  assert.match(await board.locator('.board-warning').innerText(),/Not counted/);
  assert.equal(await board.locator('[data-scope=all] strong').textContent(),'–');
  assert.match(await board.locator('.board-result').textContent(),/unavailable/);
});
