'use strict';

// The browser can only request these public issue pools. Every destination,
// including subsequent pages and issue links, is built from this list.
const boardData = (() => {
  const projects = [
    {id:'pd', repo:'tokenpartyhub/solis-300w', pool:2, image:'thumbs/solis.webp', name:['PD300W 超级充电器','PD300W Super Charger']},
    {id:'toki', repo:'tokenpartyhub/toki', pool:1, image:'thumbs/toki.webp', name:['Toki 托奇','Toki']},
    {id:'gateway', repo:'tokenpartyhub/TokenParty', pool:1, image:'thumbs/gateway.webp', name:['TokenParty 网关','TokenParty Gateway']},
    {id:'pebble', repo:'tokenpartyhub/t3-pebble', pool:1, image:'thumbs/pebble.webp', name:['T3 Pebble','T3 Pebble']},
    {id:'hub', repo:'Jasonbroker/t3-hub', pool:1, image:'thumbs/workbench.webp', name:['平板工作台','Tablet Workbench']},
    {id:'site', repo:'tokenpartyhub/tokenpartyhub.github.io', pool:1, image:'icon.svg', name:['TokenParty 官网','TokenParty website']},
  ];
  const phases = {
    clarify:['待确认','Clarification'], todo:['待办','To do'], doing:['开发中','In progress'],
    testing:['测试中','Testing'], field:['待实测','Field test'], acceptance:['待验收','Acceptance'],
    blocked:['受阻','Blocked'], triage:['待分流','Triage'], done:['已完成','Done'], cancelled:['其他关闭','Other closures'],
  };
  const labels = {待确认:'clarify',可开发:'todo',进行中:'doing',测试中:'testing',待实测:'field',待验收:'acceptance',受阻:'blocked'};
  const types = {
    feature:['新功能','Feature'], enhancement:['增强','Enhancement'], bug:['缺陷','Bug'],
    question:['讨论','Discussion'], unclassified:['待分类','Unclassified'],
  };
  const kinds = {features:'feature',enhancements:'enhancement',bugs:'bug',questions:'question',unclassified:'unclassified'};
  const groups = {all:['全部','All'],open:['未完成','Open'],review:['待验证','To verify']};
  const overview = ['all','open','doing','testing','review','done'];
  const matches = (item,scope) => {
    if (scope==='all') return true;
    if (scope==='open') return item.phase!=='done' && item.phase!=='cancelled';
    if (scope==='review') return item.phase==='field' || item.phase==='acceptance';
    return item.phase===scope;
  };
  const issueUrl = (project,number=project.pool) => 'https://github.com/'+project.repo+'/issues/'+number;
  const interval = 5*60*1000;
  const maxAge = 24*60*60*1000;
  const validNumber = n => Number.isSafeInteger(n) && n>0;

  function normalize(issue,project) {
    if (issue.pull_request || issue.number===project.pool) return null;
    if (!Array.isArray(issue.labels)) throw new Error('Invalid issue labels');
    const names = new Set(issue.labels.map(label=>label.name));
    if (!names.has('需求池')) return null;
    const {number,title,state} = issue;
    const updated = Date.parse(issue.updated_at);
    if (!validNumber(number) || typeof title!=='string' || !title.trim() ||
        !Number.isFinite(updated) || !['open','closed'].includes(state)) throw new Error('Invalid issue');
    const stages = Object.keys(labels).filter(label=>names.has(label));
    const tags = Object.keys(types).filter(type=>names.has(type));
    let phase = stages.length===1 && !names.has('已完成') ? labels[stages[0]] : 'triage';
    if (state==='closed') phase = issue.state_reason==='completed' ? 'done' : 'cancelled';
    return {number,title,updated,phase,type:tags.length===1 ? tags[0] : 'unclassified'};
  }

  function parse(hash) {
    const empty = {project:'',scope:'open',type:''};
    const result = {...empty};
    const parts = hash.slice(1).split('/').filter(Boolean);
    if (parts[0]==='project') {
      const id = parts[1];
      if (!projects.some(p=>p.id===id)) return empty;
      result.project = id;
      parts.splice(0,2);
    }
    if (Object.hasOwn(groups,parts[0]) || Object.hasOwn(phases,parts[0])) result.scope = parts.shift();
    if (Object.hasOwn(kinds,parts[0])) result.type = kinds[parts.shift()];
    return parts.length ? empty : result;
  }
  function bookmark({project,scope,type}) {
    const parts = [];
    if (projects.some(p=>p.id===project)) parts.push('project',project);
    if (scope!=='open' && (Object.hasOwn(groups,scope) || Object.hasOwn(phases,scope))) parts.push(scope);
    const kind = Object.keys(kinds).find(key=>kinds[key]===type);
    if (kind) parts.push(kind);
    return parts.length ? '#'+parts.join('/') : '';
  }

  async function get(path,parameters,request) {
    const url = new URL(path,'https://api.github.com');
    url.search = new URLSearchParams({...parameters,per_page:100,sort:'created'});
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),12000);
    try {
      const response = await request(url,{
        signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer', redirect:'error',
        cache:'no-cache', headers:{Accept:'application/vnd.github+json'},
      });
      if (!response.ok) {
        const error = new Error('GitHub '+response.status);
        error.status = response.status;
        if (response.status===429 || (response.status===403 && response.headers.get('x-ratelimit-remaining')==='0')) {
          error.limited = true;
          error.reset = Number(response.headers.get('x-ratelimit-reset'))*1000;
        }
        throw error;
      }
      return {data:await response.json(),next:/\brel="next"/i.test(response.headers.get('link'))};
    } finally { clearTimeout(timeout); }
  }

  // One search serves all projects. Treat incomplete pages, shifting results
  // and the search cap as a reason to use repository listings instead.
  async function search(request) {
    const q = 'is:issue label:"需求池" '+projects.map(p=>'repo:'+p.repo).join(' ');
    const byRepo = new Map(projects.map(p=>['https://api.github.com/repos/'+p.repo.toLowerCase(),p]));
    const results = new Map();
    let total;
    for (let page=1;page<=10;page++) {
      const {data,next} = await get('/search/issues',{q,order:'asc',page},request);
      if (data.incomplete_results!==false || !Number.isSafeInteger(data.total_count) || data.total_count>1000 ||
          !Array.isArray(data.items) || (page>1 && total!==data.total_count)) return null;
      total = data.total_count;
      for (const item of data.items) {
        const project = byRepo.get(String(item.repository_url).toLowerCase());
        if (!project || !validNumber(item.number)) return null;
        const issues = results.get(project.id) || new Map();
        issues.set(item.number,normalize(item,project));
        results.set(project.id,issues);
      }
      if (!next) {
        const size = [...results.values()].reduce((n,page)=>n+page.size,0);
        return size===total ? results : null;
      }
    }
    return null;
  }

  async function listing(project,request) {
    const issues = new Map();
    for (let page=1;page<=100;page++) {
      const {data,next} = await get('/repos/'+project.repo+'/issues',
        {state:'all',labels:'需求池',direction:'asc',page},request);
      if (!Array.isArray(data)) throw new Error('Invalid issue page');
      for (const item of data) {
        const issue = normalize(item,project);
        if (issue) issues.set(issue.number,issue);
      }
      if (!next) return [...issues.values()];
    }
    throw new Error('Pagination did not finish');
  }

  const cacheKey = project => 'tokenparty:board:v1:'+project.repo;
  function cached(project,now=Date.now()) {
    try {
      const data = JSON.parse(localStorage.getItem(cacheKey(project)));
      if (!data || !Number.isFinite(data.time) || data.time>now || now-data.time>=maxAge ||
          !Array.isArray(data.items) || !data.items.every(i=>validNumber(i.number) && i.number!==project.pool &&
          typeof i.title==='string' && Number.isFinite(i.updated) && Object.hasOwn(phases,i.phase) &&
          Object.hasOwn(types,i.type))) return null;
      return data;
    } catch { return null; }
  }
  function fallback(project,error) {
    const gone = [401,404,410,451].includes(error.status);
    if (gone) {
      try { localStorage.removeItem(cacheKey(project)); } catch { /* Optional storage. */ }
    }
    return {project,...(gone ? {} : cached(project)),error:error.limited?'limited':'unavailable',reset:error.reset};
  }

  async function readAll(force=false,request=fetch) {
    const previous = projects.map(project=>({project,...cached(project)}));
    if (!force && previous.every(s=>s.items && Date.now()-s.time<interval)) return previous;
    let results;
    try {
      results = await search(request);
    } catch (error) {
      // A rate limit or offline device should not trigger a burst of retries.
      if (error.limited || !error.status) return projects.map(project=>fallback(project,error));
    }
    return Promise.all(projects.map(async project=>{
      try {
        // Search can silently omit an inaccessible repository. A direct listing
        // distinguishes a truly empty pool from one that couldn't be read.
        const matches = results?.get(project.id);
        const items = matches ? [...matches.values()].filter(Boolean) : await listing(project,request);
        const data = {items,time:Date.now()};
        try { localStorage.setItem(cacheKey(project),JSON.stringify(data)); } catch { /* Optional storage. */ }
        return {project,...data};
      } catch (error) {
        return fallback(project,error);
      }
    }));
  }
  return {projects,phases,types,groups,overview,interval,matches,issueUrl,normalize,parse,bookmark,readAll};
})();
if (typeof module!=='undefined') module.exports = boardData;
