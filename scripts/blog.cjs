'use strict';

// A series can only order already published articles. It cannot publish a draft.
module.exports = (articles,groups,escape) => {
  if (!Array.isArray(groups)) throw Error('Expected a Blog series list');
  const byId = new Map(articles.map(post=>[post.number+'-'+post.slug,post]));
  const slugs = new Set();
  const series = groups.map(group=>{
    const {slug,zh,en,posts} = group;
    if (typeof slug!=='string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug))
      throw Error('Invalid or duplicate Blog series URL: '+slug);
    if (![zh,en].every(value=>typeof value==='string' && value.trim()) || !Array.isArray(posts) || !posts.length)
      throw Error('A series needs bilingual titles and published chapters: '+slug);
    slugs.add(slug);
    const book = {slug,zh,en,posts:[]};
    for (const id of posts) {
      const post = byId.get(id);
      if (!post) throw Error('Unpublished Blog chapter: '+id);
      if (post.series) throw Error('Duplicate Blog chapter: '+id);
      post.series = book;
      post.part = book.posts.push(post);
    }
    return book;
  });

  function seriesNav(post,lang,t) {
    if (!post.series) return '';
    const {posts,slug} = post.series;
    const link = (item,rel,label)=>item ?
      `<a rel="${rel}" href="../${item.slug}/"><small>${label}</small>${escape(item[lang].title)}</a>` : '';
    return `<div class="chapter-nav">
      ${link(posts[post.part-2],'prev',t('上一篇','Previous'))}
      <a href="../series/${slug}/">${t('专题目录','All parts')}</a>
      ${link(posts[post.part],'next',t('下一篇','Next'))}
    </div>`;
  }

  function renderBlog({page,icon,marker,entries}) {
    const line = ['从里面啄开，长出自己的工具。','Learn from the inside. Build your own tools.'];
    page('blog','blog',['Blog · Inside AI · TokenParty','Blog · Inside AI · TokenParty'],
      line.map(text=>'Inside AI · '+text),(lang,t,prefix)=>`
<section class="wrap blog-index">
  <header class="blog-hero">
    <div>${marker('TOKENPARTY / BLOG')}
      <h1>Inside AI<em>.</em></h1>
      <p class="deck">${t(...line)}</p>
    </div>
    <img src="${prefix}assets/hatch.svg" width="440" height="340" alt="">
  </header>
  ${series.length ? `<section class="series-list">
    <h2>${t('专题','Series')}</h2>
    <ul>${series.map(book=>`<li><a href="series/${book.slug}/">
      ${escape(book[lang])}<small>${t(book.posts.length+' 篇',book.posts.length===1?'1 part':book.posts.length+' parts')}</small>${icon('arrow')}
    </a></li>`).join('')}</ul>
  </section>`:''}
  <section class="blog-feed">
    <h2>${t('文章','Articles')}</h2>
    ${articles.length ? entries(articles,lang) : `<p>${t('暂无已发布的文章。','No articles published yet.')}</p>`}
  </section>
  <div class="blog-tools">
    <span>${t('实验工具','Tools')}</span>
    <a class="text-link" href="${prefix}inside/#trace">${t('429 排查实验','429 walkthrough')} ${icon('arrow')}</a>
    <a class="text-link" href="${prefix}inside/#kit">${t('MCP 实验包','MCP lab kit')} ${icon('arrow')}</a>
  </div>
</section>`);
    for (const book of series) {
      const titles = [book.zh,book.en].map(name=>name+' · Blog · TokenParty');
      page('blog/series/'+book.slug,'blog',titles,[book.zh+' · 专题目录',book.en+' · Series contents'],(lang,t)=>`
<section class="wrap blog-index series-index">
  <a class="back-link" href="../../">${icon('arrow')} Blog</a>
  <header>${marker(t('专题目录','SERIES'))}<h1>${escape(book[lang])}</h1></header>
  ${entries(book.posts,lang,{chapters:true})}
</section>`);
    }
  }
  return {series,seriesNav,renderBlog};
};
