// Build-time only. Keep diagrams as isolated images so their IDs, classes
// and fonts cannot change the document, other diagrams or the site icons.
import MarkdownIt from 'markdown-it';
import { renderMermaidSVG } from 'beautiful-mermaid';

const md = new MarkdownIt({html:false, linkify:false});
const escape = md.utils.escapeHtml;
const fence = md.renderer.rules.fence;

function imageFor(source, title) {
  const svg = renderMermaidSVG(source, {
    font:'system-ui', transparent:true, bg:'#ffffff', fg:'#1d1e1b',
    line:'#656861', muted:'#373a34', accent:'#a53a10', border:'#a0a49a', surface:'#f5f6f1',
  })
    .replace(/^\s*@import .*$/gm, '')
    .replace('</style>', `@media (prefers-color-scheme: dark) {
      svg { --bg:#20211e!important; --fg:#f9faf5!important; --muted:#e3e6df!important;
        --line:#b2b6ac!important; --accent:#ff9467!important; --surface:#2e302c!important;
        --border:#93998c!important }
    }</style>`);
  if (/@import|<script\b|<foreignObject\b|\bhref\s*=|url\(\s*[^#]/i.test(svg)) {
    throw new Error('Only self-contained Mermaid images can be published.');
  }
  const box = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!box) throw new Error('Missing diagram dimensions');
  const width = Math.round(Number(box[1])*1.32);
  const height = Math.round(Number(box[2])*1.32);
  const encoded = Buffer.from(svg).toString('base64');
  return `<img width="${width}" height="${height}" style="--diagram-size:${Math.ceil(Number(box[1]))}px" alt="${escape(title)}" src="data:image/svg+xml;base64,${encoded}">`;
}

md.renderer.rules.fence = (tokens, i, options, env, self) => {
  const token = tokens[i];
  const format = token.info.trim().split(/\s+/)[0];
  const code = fence(tokens, i, options, env, self);
  const t = (zh,en) => env.lang === 'zh' ? zh : en;
  const snippet = `<div class="source-code">
    <div><span>${escape(format || t('片段','Snippet'))}</span><button type="button" data-copy-code class="with-js">${t('复制','Copy')}</button></div>
    ${code}</div>`;
  if (format !== 'mermaid') return snippet + '\n';
  const alt = token.content.match(/^%%\s+(.+)$/m)?.[1] || env.title || t('架构图','Architecture');
  const caption = t('查看图的源代码','View diagram source');
  return `<figure class="source-diagram">
    <div class="diagram-frame" tabindex="0" role="group" aria-label="${t('Mermaid 图示','Mermaid diagram')}">${imageFor(token.content,alt)}</div>
    <details><summary>${caption}</summary>${snippet}</details>
  </figure>\n`;
};

export function renderTechnical(body, lang, title) {
  return md.render(body,{lang,title});
}
