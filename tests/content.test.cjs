'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');

// Exercise the renderer in a disposable directory. No fixture is an article on
// the site, and builds in this test cannot overwrite any public page.
function fixture(t) {
  const real = path.join(__dirname,'..');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'tokenparty-render-'));
  t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  const loc = name => path.join(temp,name);
  const write = (file,text) => {
    fs.mkdirSync(path.dirname(loc(file)),{recursive:true});
    fs.writeFileSync(loc(file),text);
  };
  const read = file => fs.readFileSync(loc(file),'utf8');
  fs.symlinkSync(path.join(real,'node_modules'),loc('node_modules'),'junction');
  for (const name of ['index.html','scripts/content.cjs','scripts/blog.cjs','scripts/inside-page.cjs','tools/gateway-429/server.py',
    'scripts/technical-markdown.mjs','scripts/board-page.cjs','scripts/board-data.js','tools/gateway-429/protocol.md',
    'tools/gateway-429/traces.json','content/resume/zh.md','content/resume/en.md']) {
    write(name,fs.readFileSync(path.join(real,name),'utf8'));
  }
  const manifest = ids => write('content/essays/published.json',JSON.stringify(ids));
  const sample = (lang,link='-',date='2001-02-03') => write('content/essays/01-render-test.'+lang+'.md',
    `<!-- ${date} | Test | ${link} -->\n# ${lang} & <title>\n\nText\n\n## Test\n\n**Bold**\n\n<script>void 0</script>\n`);
  function run(...args) {
    return spawnSync(process.execPath,['scripts/content.cjs',...args],{
      cwd:temp,encoding:'utf8',env:{...process.env,NODE_PATH:path.join(real,'node_modules')},
    });
  }
  manifest([]);
  write('content/inside/published.json','[]');
  const series = groups=>write('content/inside/series.json',JSON.stringify(groups));
  series([]);
  const blog = ids=>{
    write('content/inside/published.json',JSON.stringify(ids));
    for (const id of ids) for (const lang of ['zh','en']) {
      write('content/inside/'+id+'.'+lang+'.md',
        '<!-- 2001-02-03 | Example | - -->\n# '+lang+' '+id+'\n\nTest fixture\n\n```js\nconst n = 0;\n```\n');
    }
  };
  return {read,write,run,sample,manifest,loc,series,blog};
}

test('the empty publication list has no articles, and raw drafts cannot slip into the public tree', t => {
  const f = fixture(t);
  assert.equal(f.run().status,0);
  assert.match(f.read('ai/index.html'),/观点纯手搓/);
  assert.doesNotMatch(f.read('ai/index.html'),/class="entry"/);
  const blog = f.read('blog/index.html');
  assert.match(blog,/Inside AI<em>/);
  assert.match(blog,/暂无已发布的文章/);
  assert.doesNotMatch(blog,/class="entry"|class="series-list"|href="series\//);
  assert.match(blog,/href="\.\.\/inside\/#trace"/);
  assert.match(blog,/href="\.\.\/inside\/#kit"/);
  f.sample('zh');
  assert.match(f.run().stderr,/Unlisted Markdown/);
  assert.equal(fs.existsSync(f.loc('ai/render-test/index.html')),false);
});

test('standalone Blog posts have source links and stay independent of opinions and the lab',t=>{
  const f = fixture(t);
  f.blog(['01-source','02-flow']);
  assert.equal(f.run().status,0);
  assert.match(f.read('blog/index.html'),/href="source\/"/);
  assert.doesNotMatch(f.read('inside/index.html'),/01-source|class="entry"/);
  const detail=f.read('blog/source/index.html');
  assert.doesNotMatch(detail,/chapter-nav|chapter-index/);
  assert.match(detail,/content\/inside\/01-source.en.md/);
  assert.match(detail,/class="language-js"/);
  assert.match(detail,/data-tab="blog" aria-current="page"/);
  assert.doesNotMatch(detail,/观点纯手搓/);
  assert.doesNotMatch(f.read('ai/index.html'),/01-source|class="entry"/);
  f.write('content/inside/03-never-publish.zh.md','Unlisted');
  assert.match(f.run().stderr,/Unlisted Markdown/);
});

test('series order is independent of the Blog feed, with bounded navigation in both languages',t=>{
  const f=fixture(t);
  f.blog(['03-third','02-other','01-first','04-middle','05-single']);
  f.series([
    {slug:'demo',zh:'甲 & 乙',en:'A < B',posts:['01-first','04-middle','03-third']},
    {slug:'second',zh:'另一个',en:'Other',posts:['02-other']},
  ]);
  assert.equal(f.run().status,0);
  assert.equal(f.run('--check').status,0);
  const feed=f.read('blog/index.html');
  assert.match(feed,/href="series\/demo\/"/);
  assert.match(feed,/href="series\/second\/"/);
  assert.ok(feed.indexOf('href="third/"')<feed.indexOf('href="first/"'));
  const index=f.read('blog/series/demo/index.html');
  assert.match(index,/甲 &amp; 乙/);
  assert.match(index,/A &lt; B/);
  assert.match(index,/og:type" content="website"/);
  assert.match(index,/href="\.\.\/\.\.\/\.\.\/blog\/" data-tab="blog" aria-current="page"/);
  assert.deepEqual([...index.matchAll(/class="entry" href="\.\.\/\.\.\/(\w+)\/"/g)].map(m=>m[1]),
    ['first','middle','third','first','middle','third']);
  const first=f.read('blog/first/index.html'),middle=f.read('blog/middle/index.html'),last=f.read('blog/third/index.html');
  assert.match(middle,/href="\.\.\/series\/demo\/">甲 &amp; 乙 · 2 \/ 3/);
  assert.match(middle,/href="\.\.\/series\/demo\/">A &lt; B · 2 \/ 3/);
  assert.match(middle,/rel="prev" href="\.\.\/first\/"/);
  assert.match(middle,/rel="next" href="\.\.\/third\/"/);
  assert.doesNotMatch(first,/rel="prev"/);
  assert.doesNotMatch(last,/rel="next"/);
  assert.doesNotMatch(f.read('blog/other/index.html'),/rel="prev"|rel="next"/);
  assert.doesNotMatch(f.read('blog/single/index.html'),/chapter-nav|chapter-index/);
  assert.doesNotMatch(f.read('ai/index.html'),/series\/demo|03-third/);
  f.series([]);
  assert.match(f.run('--check').stderr,/Unlisted generated article/);
});

test('a confirmed series keeps one URL before and after its first chapter',t=>{
  const f=fixture(t);
  const series={slug:'demo',zh:'读源码',en:'Code reading',announced:true,
    repository:'example/sample',projects:['workbench','pebble'],posts:[]};
  f.series([series]);
  assert.equal(f.run().status,0);
  const home=f.read('blog/index.html'),path='blog/series/demo/index.html';
  assert.match(home,/href="series\/demo\/"/);
  assert.match(home,/首篇筹备中/);
  assert.doesNotMatch(home,/class="entry"|0 parts|0 篇/);
  const preview=f.read(path);
  assert.match(preview,/https:\/\/github.com\/example\/sample/);
  assert.match(preview,/href="\.\.\/\.\.\/\.\.\/#workbench"/);
  assert.match(preview,/href="\.\.\/\.\.\/\.\.\/#pebble"/);
  assert.doesNotMatch(preview,/class="entry"|class="chapter-nav"/);
  f.blog(['01-first']);
  f.series([{...series,posts:['01-first']}]);
  assert.equal(f.run().status,0);
  assert.doesNotMatch(f.read(path),/首篇筹备中|First article in the works/);
  assert.match(f.read(path),/href="\.\.\/\.\.\/first\/"/);
  assert.match(f.read('blog/first/index.html'),/href="\.\.\/series\/demo\/"/);
  assert.match(f.read('blog/index.html'),/1 part</);
  assert.equal(f.run('--check').status,0);
});

test('a series cannot publish unlisted, repeated or ambiguously named entries',t=>{
  const f=fixture(t);
  f.blog(['01-first']);
  const valid={slug:'start',zh:'甲',en:'One',posts:['01-first']};
  for(const [spec,pattern] of [
    [{slug:'../private'},/series URL/],[{en:'  '},/bilingual/],[{posts:[]},/published chapters/],
    [{posts:[],announced:'false'},/published chapters/],[{repository:'../hidden'},/repository/],
    [{projects:['secret']},/series projects/],[{projects:['pebble','pebble']},/series projects/],
    [{posts:['02-secret']},/Unpublished Blog chapter/],[{posts:['01-first','01-first']},/Duplicate Blog chapter/],
  ]){
    f.series([{...valid,...spec}]);
    assert.match(f.run().stderr,pattern);
  }
  f.series([valid,valid]);
  assert.match(f.run().stderr,/duplicate Blog series URL/);
  f.series([valid,{...valid,slug:'again'}]);
  assert.match(f.run().stderr,/Duplicate Blog chapter/);
  assert.equal(fs.existsSync(f.loc('blog/index.html')),false);
});

test('technical Markdown renders self-contained diagrams and keeps the source copyable', t=>{
  const f=fixture(t);
  f.write('content/inside/published.json','["01-diagram"]');
  for (const lang of ['zh','en']) {
    f.write('content/inside/01-diagram.'+lang+'.md', [
      '<!-- 2001-02-03 | Lab | - -->','# Test with diagram','','Sample','',
      '```mermaid','flowchart LR','%% A & B','A[Request] --> B[Gateway]','```','',
      '```python','if x < 3:','    print("ok")','```',
    ].join('\n'));
  }
  assert.equal(f.run().status,0);
  assert.equal(f.run('--check').status,0);
  const html=f.read('blog/diagram/index.html');
  assert.match(html,/alt="A &amp; B"/);
  assert.match(html,/if x &lt; 3:\n    print/);
  assert.match(html,/data-copy-code/);
  assert.match(html,/class="language-mermaid"/);
  const svgFrom = page=>Buffer.from(page.match(/src="data:image\/svg\+xml;base64,([^"]+)"/)[1],'base64').toString();
  const flow=svgFrom(html);
  const sequence=svgFrom(f.read('inside/index.html'));
  assert.match(flow,/Gateway/);
  assert.match(sequence,/notifications\/initialized/);
  for(const svg of [flow,sequence]) {
    assert.match(svg,/prefers-color-scheme: dark/);
    assert.doesNotMatch(svg,/@import|https:\/\/fonts\.|<script|<foreignObject/);
  }
});

test('illustrated AI opinions share a sized local cover and keep both localized descriptions', t => {
  const f = fixture(t);
  f.manifest(['01-render-test']);
  const image = '../../assets/essays/cover.png';
  const addImage = (lang,alt) => {
    f.sample(lang);
    fs.appendFileSync(f.loc('content/essays/01-render-test.'+lang+'.md'),'\n!['+alt+']('+image+')\n');
  };
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
  f.write('assets/essays/cover.png',png);
  addImage('zh','甲 & 乙');
  f.sample('en');
  assert.match(f.run().stderr,/Mismatched essay covers/);
  addImage('en','');
  assert.match(f.run().stderr,/Missing essay illustration description/);
  addImage('en','A and B');
  assert.equal(f.run().status,0);
  const html=f.read('ai/render-test/index.html');
  assert.ok(html.includes('property="og:image" content="https://tokenpartyhub.github.io/assets/essays/cover.png"'));
  assert.ok(html.includes('property="og:image:alt" content="甲 &amp; 乙"'));
  for (const alt of ['甲 &amp; 乙','A and B']) {
    assert.ok(html.includes('<img src="'+image+'" alt="'+alt+'" width="1" height="1">'));
  }
  assert.ok(f.read('ai/index.html').includes('assets/share.png'));
  f.write('assets/essays/cover.png','Invalid image');
  assert.match(f.run().stderr,/Invalid essay PNG/);
});

test('only a listed, matching bilingual pair is rendered with escaped HTML and optional project links', t => {
  const f = fixture(t);
  f.manifest(['01-render-test']);
  f.sample('zh');
  assert.notEqual(f.run().status,0);
  f.sample('en','toki');
  assert.match(f.run().stderr,/Mismatched translations/);
  f.sample('en','-','2001-02-30');
  assert.match(f.run().stderr,/Invalid date/);
  f.sample('en');
  assert.equal(f.run().status,0);
  assert.equal(f.run('--check').status,0);
  const article = f.read('ai/render-test/index.html');
  assert.match(article,/en &amp; &lt;title&gt;/);
  assert.match(article,/zh &amp; &lt;title&gt;/);
  assert.match(article,/<strong>Bold<\/strong>/);
  assert.match(article,/&lt;script&gt;/);
  assert.doesNotMatch(article,/class="try-it"/);
  assert.match(article,/href="\.\.\/\.\.\/about\/"/);
  f.sample('zh','toki');
  f.sample('en','toki');
  assert.notEqual(f.run('--check').status,0);
  assert.equal(f.run().status,0);
  assert.match(f.read('ai/render-test/index.html'),/class="try-it" href="\.\.\/\.\.\/#toki"/);
  for (const lang of ['zh','en']) fs.unlinkSync(f.loc('content/essays/01-render-test.'+lang+'.md'));
  f.manifest([]);
  assert.match(f.run().stderr,/Unlisted generated article/);
});
