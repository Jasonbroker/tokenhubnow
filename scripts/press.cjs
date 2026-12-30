'use strict';

// Render the public handouts and project résumés with live, language-specific links.
const {launch, base, local, root} = require('../tests/browser.cjs');
const {mkdir,writeFile} = require('node:fs/promises');
const path = require('node:path');
const file = name => path.join(root,name);

// Use the original assets for print, and encode smaller previews for the web.
// The hero and the studio share a responsive image so browsers can reuse it.
async function previews(page) {
  await mkdir(file('assets/thumbs'),{recursive:true});
  for (const image of await page.locator('.gadget, .photo img').all()) {
    const {name,data} = await image.evaluate(img => {
      const hero = img.classList.contains('gadget');
      const canvas = document.createElement('canvas');
      canvas.width = hero ? 864 : Number(img.getAttribute('width'));
      canvas.height = Math.round(canvas.width * img.naturalHeight / img.naturalWidth);
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      return {
        name: img.src.split('/').pop().replace(/\.\w+$/,'.webp'),
        data: canvas.toDataURL('image/webp',hero ? 0.91 : 0.85).split(',')[1],
      };
    });
    await writeFile(file('assets/thumbs/' + name),Buffer.from(data,'base64'));
  }
}

async function insideCard(page) {
  await page.goto(base + 'inside/?lang=zh');
  await page.locator('.hatch-drawing img:visible').evaluate(img=>img.decode());
  await page.addStyleTag({content:`
    .wrap {width:1060px}
    .masthead {border:0}
    .bar {height:120px}
    .brand {font-size:32px}
    .brand img {width:44px}
    .masthead .tools,nav,.hatch-intro .actions,.hatch-story,main>[id],footer.foot {display:none}
    .hatch-intro {height:480px;padding:0 0 60px;gap:4%}
    .hatch-intro h1 {font-size:94px;margin:26px 0}
    .hatch-intro .hatch-line {font-size:31px}
    .hatch-intro .eyebrow {font-size:19px}
    .hatch-intro .eyebrow::after {content:" / JASON ZHOU"}
    .hatch-drawing img {width:102%;max-width:none}
  `});
  await page.locator('.hatch-intro:visible .eyebrow').evaluate(el=>el.lastChild.nodeValue=' INSIDE AI');
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:file('assets/inside-share.png')});
}

async function blogCard(page) {
  await page.goto(base+'blog/?lang=zh');
  const directories = await page.locator('.series-list:visible a').evaluateAll(links=>links.map(a=>a.href));
  await page.locator('.blog-hero img:visible').evaluate(img=>img.decode());
  await page.addStyleTag({content:`
    .wrap {width:1060px}
    .masthead {border:0}
    .bar {height:120px}
    .brand {font-size:32px}
    .brand img {width:44px}
    .masthead .tools,nav,.blog-hero ~ *,footer.foot {display:none}
    .blog-hero {height:480px;padding:0 0 60px;grid-template-columns:1fr 40%;gap:4%}
    .blog-hero h1 {font-size:104px;margin:26px 0}
    .blog-hero .deck {font-size:30px}
    .blog-hero .eyebrow {font-size:19px}
  `});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:file('assets/blog-share.png')});
  for (const url of directories) {
    const slug = new URL(url).pathname.match(/^\/blog\/series\/([a-z0-9-]+)\/$/)?.[1];
    if (!slug) throw new Error('Invalid series link: '+url);
    await page.goto(url);
    await page.locator('.series-heading:visible img').evaluate(img=>img.decode());
    await page.addStyleTag({content:`
      .wrap {width:1060px}
      .masthead {border:0}
      .bar {height:120px}
      .brand {font-size:32px}
      .brand img {width:44px}
      .masthead .tools,nav,footer.foot,.back-link,.series-meta,.series-heading ~ * {display:none}
      .series-index {padding:0}
      .series-heading {border:0;height:480px;padding:0 0 60px;grid-template-columns:1fr 37%;gap:4%}
      .series-heading h1 {font-size:clamp(56px,6.7vw,80px);margin-top:24px}
      .series-heading .eyebrow {font-size:19px}
      .series-heading .eyebrow::after {content:" / INSIDE AI"}
    `});
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:file('assets/series-'+slug+'.png')});
  }
}

async function publishAssets() {
  const browser = await launch('chromium');
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}, reducedMotion:'reduce',locale:'zh-CN',colorScheme:'light'});
    await local(page);
    if (!process.argv.includes('--inside-only')) await blogCard(page);
    if (process.argv.includes('--blog-only')) return;
    await insideCard(page);
    if (process.argv.includes('--inside-only')) return;
    await mkdir(file('output/pdf'),{recursive:true});
    for (const locale of ['zh','en']) {
      // The rendering document must be a distinct URL or Chrome turns the
      // clickable project URLs into unresolved PDF-internal destinations.
      await page.emulateMedia({media:'screen'});
      await page.goto(base + '?print=1&lang=' + locale);
      await page.evaluate(async () => {
        for (const img of document.images) {
          img.removeAttribute('srcset');
          if (img.dataset.original) img.src = img.dataset.original;
          img.loading = 'eager';
        }
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, img => img.decode()));
      });
      if (locale === 'zh') {
        await previews(page);
        const style = await page.addStyleTag({content:`
          .bar {height:112px}
          .masthead {border:0}
          .wrap {width:1060px}
          .hero-inner {padding:0 0 50px;min-height:500px}
          .hero {overflow:visible}
          .hero::before {top:-115px}
          .intro .actions,.tools,nav,.annotation,.projects,.eyebrow,#lab {display:none!important}
          .intro .lead {font-size:23px;line-height:1.5;margin-top:44px;color:#383a36}
          .device-wrap {width:88%;margin-top:-35px}
          .brand {font-size:34px}
          .brand img {width:46px}
          .motto {font-size:90px}
        `});
        const intro = await page.locator('.lead').textContent();
        await page.locator('.lead').evaluate(el => el.textContent = 'AI 软件与硬件作品集　/　周正昌 Jason Zhou');
        await page.evaluate(()=>document.fonts.ready);
        await page.screenshot({path:file('assets/share.png')});
        await style.evaluate(el => el.remove());
        await page.locator('.lead').evaluate((el,text) => el.textContent=text,intro);
      }
      await page.emulateMedia({media:'print'});
      await page.evaluate(async url => {
        document.querySelectorAll('[data-open]').forEach(a => a.href = url + a.hash);
        document.querySelector('.brand').href = url;
        // Keep small paper thumbnails at print resolution. Embedding full
        // WebP originals as uncompressed PDF pixels makes e-mail unwieldy.
        for (const img of document.querySelectorAll('.photo img')) {
          const target = document.createElement('canvas');
          target.width = 520;
          target.height = Math.round(520 * img.naturalHeight / img.naturalWidth);
          const ctx = target.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, target.width, target.height);
          img.src = target.toDataURL('image/jpeg', 0.92);
          await img.decode();
        }
        await document.fonts.ready;
      },base + '?lang=' + locale);
      await page.pdf({path:file(`output/pdf/TokenParty-${locale}.pdf`),format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true});
      await page.goto(base + 'resume/?print=1&lang=' + locale);
      await page.locator('.cv:visible').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({path:file(`output/pdf/Jason-Zhou-Resume-${locale}.pdf`),format:locale === 'en' ? 'Letter' : 'A4',printBackground:true,tagged:true});
    }
  } finally {
    await browser.close();
  }
}
publishAssets().catch(error => {console.error(error); process.exitCode=1});
