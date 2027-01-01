'use strict';

(() => {
  const {t,english,updateLanguageLink} = site;
  const {projects,phases,types,groups,overview,interval,issueUrl,matches,parse,bookmark,readAll} = boardData;
  const root = document.querySelector('[data-locale="'+t('zh','en')+'"] .board');
  const $ = selector => root.querySelector(selector);
  const projectPicker = $('.board-project-select');
  const stage = $('.board-stage');
  const typePicker = $('.board-type');
  const search = $('.board-search input');
  const list = $('.board-items');
  const refresh = $('.board-refresh');
  const more = $('.board-more');
  const notice = $('.board-warning');
  const status = $('.board-status');
  const scopes = {...groups,...phases};
  const limit = 30;
  let filters = parse(location.hash);
  let displayed = limit;
  let updating = false;
  let lastCheck = 0;
  let sources = [];
  let rows = [];

  function element(tag,className,text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text!==undefined) node.textContent = text;
    return node;
  }
  function link(text,href) {
    const anchor = element('a','',text);
    anchor.href = href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }
  const locale = t('zh-CN','en');
  const day = new Intl.DateTimeFormat(locale,{month:'short',day:'numeric'});
  const clock = new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const stamp = time => day.format(time)+' '+clock.format(time);
  const count = (items,scope) => items.filter(i=>matches(i,scope)).length;
  const tabName = scope => t(...scopes[scope]);

  function issueRow(item) {
    const {project,number,title,updated,type,phase} = item;
    const row = element('div','board-row');
    const titleLink = link(title,issueUrl(project,number));
    titleLink.className = 'board-issue';
    const meta = element('div','board-meta');
    const pool = link(t(...project.name),issueUrl(project));
    const date = element('time','',updated < new Date(new Date().getFullYear(),0,1)
      ? new Date(updated).toLocaleDateString(locale) : day.format(updated));
    date.dateTime = new Date(updated).toISOString();
    date.title = t('更新于 ','Updated ')+stamp(updated);
    meta.append(pool,element('span','board-number','#'+number),date);
    const kind = element('span','board-kind',t(...types[type]));
    kind.dataset.kind = type;
    const badge = element('span','board-phase',tabName(phase));
    badge.dataset.phase = phase;
    row.append(kind,badge,titleLink,meta);
    return row;
  }

  function show() {
    const {project,scope,type} = filters;
    stage.value = scope;
    projectPicker.value = project;
    typePicker.value = type;
    const fromProject = rows.filter(i=>!project || i.project.id===project);
    const available = sources.some(s=>(!project || project===s.project.id) && s.items);
    const query = search.value.trim().toLocaleLowerCase();
    const searched = query ? fromProject.filter(i=>('#'+i.number+' '+i.title).toLocaleLowerCase().includes(query)) : fromProject;
    const typed = type ? searched.filter(i=>i.type===type) : searched;
    const selected = typed.filter(i=>matches(i,scope));
    const byStage = searched.filter(i=>matches(i,scope));
    for (const option of stage.options) {
      option.textContent = tabName(option.value)+(available ? ' · '+count(typed,option.value) : '');
    }
    for (const option of typePicker.options) {
      const name = option.value ? t(...types[option.value]) : t('全部类型','All types');
      const total = option.value ? byStage.filter(i=>i.type===option.value).length : byStage.length;
      option.textContent = name+(available ? ' · '+total : '');
    }
    for (const key of overview) {
      const button = $('[data-scope="'+key+'"]');
      button.setAttribute('aria-pressed',String(key===scope));
      button.querySelector('strong').textContent = available ? count(typed,key) : '–';
    }
    for (const button of root.querySelectorAll('[data-project]')) {
      button.setAttribute('aria-pressed',String(project===button.dataset.project));
    }
    $('.board-clear').hidden = !project && !type && !query && scope==='open';
    const heading = $('.board-result');
    list.replaceChildren();
    more.hidden = true;
    if (!available) {
      heading.textContent = updating ? t('正在读取…','Loading…') : t('暂时无法读取','Currently unavailable');
      if (!updating) list.append(element('p','board-empty',t('可从上方提示直接打开 GitHub 需求池。','Open the GitHub links above to check individual projects.')));
      return;
    }
    const current = projects.find(p=>p.id===project);
    heading.textContent = (query || type ? t('筛选结果','Results') : tabName(scope))+' · '+selected.length;
    if (current) heading.append(link(t('需求池 ↗','Issue pool ↗'),issueUrl(current)));
    if (!selected.length) {
      const missing = sources.some(s=>(!project || project===s.project.id) && !s.items);
      const text = missing ? t('已读取的项目中没有匹配项。','No matches in the projects available.') :
        type || query ? t('没有匹配的工单，试试其他关键词或类型。','No matching issues. Try another keyword or type.') :
        scope==='review' ? t('暂时没有需要验证的工单。','Nothing awaiting verification.') :
        t('当前范围暂无工单。','No issues in this view.');
      list.append(element('p','board-empty',text));
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const item of selected.slice(0,displayed)) fragment.append(issueRow(item));
    list.append(fragment);
    more.hidden = selected.length<=displayed;
  }

  function report() {
    const loaded = sources.filter(s=>s.items);
    const failed = sources.filter(s=>s.error);
    const times = loaded.map(s=>s.time);
    const complete = loaded.length===projects.length;
    const fraction = loaded.length+'/'+projects.length;
    const summary = t('已读取 '+fraction+' 个项目',fraction+' projects loaded');
    status.textContent = failed.length ? summary :
      t(projects.length+' 个项目 · 更新于 ',projects.length+' projects · Updated ')+stamp(Math.min(...times));
    status.classList.toggle('incomplete',failed.length>0);
    notice.hidden = !failed.length;
    notice.replaceChildren();
    if (failed.length) {
      const limited = failed.find(s=>s.error==='limited');
      const why = limited ? t('GitHub 请求次数已达上限。','GitHub rate limit reached. ') :
        t('部分数据暂时无法更新。','Some updates are unavailable. ');
      const retry = limited?.reset>Date.now() ? t('可在 '+clock.format(limited.reset)+' 后重试。','Try again after '+clock.format(limited.reset)+'. ') : '';
      notice.append(element('p','',why+retry+(complete?'':t('汇总仅含已读取的项目。','Totals only include loaded projects.'))));
      for (const s of failed) {
        const p = element('p','');
        p.append(link(t(...s.project.name)+' ↗',issueUrl(s.project)), s.items
          ? t(' · 上次读取 ',' · Last read ')+stamp(s.time) : t(' · 未计入',' · Not counted'));
        notice.append(p);
      }
    }
    function ratio(items) {
      return items ? count(items,'open')+' / '+items.length : '–';
    }
    $('[data-project=""] b').textContent = ratio(loaded.length?rows:null);
    for (const {project,items,error} of sources) {
      const button = $('[data-project="'+project.id+'"]');
      button.querySelector('b').textContent = ratio(items);
      button.classList.toggle('incomplete',Boolean(error));
      projectPicker.querySelector('option[value="'+project.id+'"]').textContent =
        t(...project.name)+'  ·  '+(items ? t('未完成 ','Open ')+ratio(items) : t('未读取','Unavailable'));
    }
  }

  async function load(force=false) {
    if (updating) return;
    updating = true;
    refresh.disabled = true;
    list.setAttribute('aria-busy','true');
    status.textContent = t('正在读取公开项目…','Loading public projects…');
    // A failed repo is reported separately. Never swap a partial page into its cache.
    sources = await readAll(force);
    rows = sources.flatMap(({project,items})=>(items||[]).map(item=>({...item,project})));
    rows.sort((a,b)=>Number(matches(b,'review'))-Number(matches(a,'review')) || b.updated-a.updated);
    lastCheck = sources.some(s=>s.error) ? Date.now() : Math.min(...sources.map(s=>s.time));
    updating = false;
    report();
    show();
    list.setAttribute('aria-busy','false');
    refresh.disabled = false;
  }

  function select(change) {
    filters = {...filters,...change};
    displayed = limit;
    const hash = bookmark(filters);
    if (hash!==location.hash) {
      history.pushState(null,'',location.pathname+location.search+hash);
      updateLanguageLink();
    }
    show();
  }
  root.querySelectorAll('[data-project]').forEach(button=>{
    button.addEventListener('click',()=>select({project:button.dataset.project}));
  });
  root.querySelectorAll('[data-scope]').forEach(button=>{
    button.addEventListener('click',()=>select({scope:button.dataset.scope}));
  });
  projectPicker.addEventListener('change',()=>select({project:projectPicker.value}));
  stage.addEventListener('change',()=>select({scope:stage.value}));
  typePicker.addEventListener('change',()=>select({type:typePicker.value}));
  search.addEventListener('input',()=>{ displayed = limit; show(); });
  $('.board-clear').addEventListener('click',()=>{
    search.value = '';
    select(parse(''));
    stage.focus({preventScroll:true});
  });
  more.addEventListener('click',()=>{
    const index = displayed;
    displayed += limit;
    show();
    list.querySelectorAll('.board-issue')[index]?.focus({preventScroll:true});
  });
  window.addEventListener('hashchange',()=>{
    filters = parse(location.hash);
    displayed = limit;
    search.value = '';
    show();
  });
  refresh.addEventListener('click',()=>load(true));
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && Date.now()-lastCheck>=interval) load();
  });
  $('.board-notes').open = false;
  load();
  show();
})();
