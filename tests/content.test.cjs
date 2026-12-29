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
  for (const name of ['index.html','scripts/content.cjs','scripts/inside-page.cjs','tools/gateway-429/server.py',
    'scripts/technical-markdown.mjs','tools/gateway-429/protocol.md',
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
  return {read,write,run,sample,manifest,loc};
}

test('the empty publication list has no articles, and raw drafts cannot slip into the public tree', t => {
  const f = fixture(t);
  assert.equal(f.run().status,0);
  assert.match(f.read('ai/index.html'),/观点纯手搓/);
  assert.doesNotMatch(f.read('ai/index.html'),/class="entry"/);
  f.sample('zh');
  assert.match(f.run().stderr,/Unlisted Markdown/);
  assert.equal(fs.existsSync(f.loc('ai/render-test/index.html')),false);
});

test('a technical series has its own index, source links and byline, independent of opinions',t=>{
  const f = fixture(t);
  const pages=['01-source','02-flow'];
  f.write('content/inside/published.json',JSON.stringify(pages));
  for (const name of pages) {
    for (const language of ['zh','en']) {
      f.write('content/inside/'+name+'.'+language+'.md',
        '<!-- 2001-02-03 | Example | - -->\n# '+language+' '+name+'\n\nTest fixture\n\n```js\nconst n = 0;\n```\n');
    }
  }
  assert.equal(f.run().status,0);
  assert.match(f.read('inside/index.html'),/href="source\/"/);
  const detail=f.read('inside/source/index.html');
  assert.match(detail,/href="\.\.\/flow\/"/);
  assert.match(detail,/content\/inside\/01-source.en.md/);
  assert.match(detail,/class="language-js"/);
  assert.match(detail,/data-tab="inside" aria-current="page"/);
  assert.doesNotMatch(detail,/观点纯手搓/);
  assert.doesNotMatch(f.read('ai/index.html'),/01-source|class="entry"/);
  f.write('content/inside/03-never-publish.zh.md','Unlisted');
  assert.match(f.run().stderr,/Unlisted Markdown/);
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
  const html=f.read('inside/diagram/index.html');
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
