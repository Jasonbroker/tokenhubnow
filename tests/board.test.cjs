'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {projects,phases,types,groups,readAll,normalize,issueUrl,parse,bookmark,matches} = require('../scripts/board-data');
const first = projects[0];
function issue(project=first,n=48,tags=['feature','可开发'],fields={}) {
  return {repository_url:'https://api.github.com/repos/'+project.repo,number:n,title:'Example '+n,
    labels:['需求池',...tags].map(name=>({name})),state:'open',updated_at:'2026-12-29T12:12:11Z',
    html_url:'https://example.com/ignore',body:'omit this value',user:{login:'omit this value'},...fields};
}
const rows = () => projects.map(p=>issue(p));
const reply = items => Response.json({total_count:items.length,items,incomplete_results:false});
function storage(t) {
  const data = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key),
  }});
  t.after(()=>{
    if (previous) Object.defineProperty(globalThis,'localStorage',previous);
    else delete globalThis.localStorage;
  });
  return data;
}

test('the public board has unique, explicit sources and never takes a destination from issue text',()=>{
  for (const key of ['repo','id']) assert.equal(new Set(projects.map(p=>p[key])).size,projects.length);
  for (const p of projects) {
    assert.match(p.repo,/^[A-Za-z0-9-]+\/[A-Za-z0-9][A-Za-z0-9.-]+$/);
    assert.equal(issueUrl(p),'https://github.com/'+p.repo+'/issues/'+p.pool);
    assert.equal(normalize(issue(p,p.pool),p),null);
    assert.equal(normalize({...issue(p),pull_request:{}},p),null);
    assert.equal(normalize({...issue(p),labels:[{name:'进行中'}]},p),null);
  }
  assert.throws(()=>normalize(issue(first,'10/anything'),first));
  assert.throws(()=>normalize({...issue(),updated_at:'invalid'},first));
  assert.deepEqual(Object.keys(normalize(issue(),first)).sort(),['number','phase','title','type','updated']);
});

test('classify conflicting labels, human verification, completions and cancellations independently',()=>{
  for (const [label,expected] of Object.entries({'待确认':'clarify','可开发':'todo','进行中':'doing',
    '测试中':'testing','待验收':'acceptance','待实测':'field','受阻':'blocked','已完成':'triage'})) {
    const item = normalize(issue(first,39,['bug',label]),first);
    assert.equal(item.phase,expected);
    assert.equal(item.type,'bug');
    assert.equal(matches(item,'review'),['field','acceptance'].includes(expected));
    assert.ok(matches(item,'open'));
  }
  for (const labels of [[],['bug','enhancement','待实测','测试中'],['已完成','进行中']]) {
    const i = normalize(issue(first,26,labels),first);
    assert.equal(i.phase,'triage');
    assert.equal(i.type,'unclassified');
  }
  for (const state_reason of ['completed','not_planned','duplicate',null]) {
    const i = normalize({...issue(),state:'closed',state_reason},first);
    assert.equal(i.phase,state_reason==='completed'?'done':'cancelled');
    assert.ok(!matches(i,'open') && matches(i,'all'));
  }
});

test('shareable filters round trip without searching from the URL or accepting arbitrary repositories',()=>{
  for (const project of ['',...projects.map(p=>p.id)]) {
    for (const scope of Object.keys({...phases,...groups})) {
      for (const type of ['',...Object.keys(types)]) {
        assert.deepEqual(parse(bookmark({project,scope,type,search:'secret'})),{project,scope,type});
      }
    }
  }
  assert.equal(bookmark(parse('#review')),'#review');
  assert.equal(bookmark(parse('#project/pd/testing/bugs')),'#project/pd/testing/bugs');
  for (const input of ['#project/unknown/doing','#constructor','#__proto__','#review/term','#project/site/bugs/more'])
    assert.deepEqual(parse(input),parse(''));
});

test('one anonymous request covers all pools and only compact public data is reused',async t=>{
  const cache = storage(t);
  let requests=0;
  const request = async (url,opt)=>{
    requests++;
    assert.equal(url.origin,'https://api.github.com');
    assert.equal(url.pathname,'/search/issues');
    assert.equal(url.searchParams.get('per_page'),'100');
    for (const p of projects) assert.ok(url.searchParams.get('q').includes('repo:'+p.repo));
    assert.ok(url.searchParams.get('q').includes('label:"需求池"'));
    assert.equal(opt.credentials,'omit');
    assert.equal(opt.referrerPolicy,'no-referrer');
    assert.equal(opt.redirect,'error');
    assert.deepEqual(Object.keys(opt.headers),['Accept']);
    return reply([...rows(),issue(first,first.pool),issue(first,90,[],{pull_request:{}})]);
  };
  for (const state of await readAll(false,request)) assert.equal(state.items.length,1);
  await readAll(false,request);
  assert.equal(requests,1);
  assert.equal(cache.size,projects.length);
  for (const value of cache.values()) assert.doesNotMatch(value,/omit this value|html_url|login|repository_url/);
  await readAll(true,request);
  assert.equal(requests,2);
});

test('page links are signals only, and data from different repositories never shares an issue key',async t=>{
  storage(t);
  const items = [...rows(),issue(first,93)];
  const pages = [];
  const source = await readAll(true,async url=>{
    assert.equal(url.origin,'https://api.github.com');
    const page = url.searchParams.get('page');
    pages.push(page);
    return Response.json({items:page==='1'?items.slice(0,-1):items.slice(-1),total_count:items.length,incomplete_results:false},
      {headers:page==='1'?{Link:'<https://example.org>; rel="next"'}:{}});
  });
  assert.deepEqual(pages,['1','2']);
  assert.deepEqual(source[0].items.map(i=>i.number),[48,93]);
  assert.equal(source[1].items.length,1);
});

test('omitted project is verified directly, pagination is deduplicated and a partial reply never overwrites the cache',async t=>{
  storage(t);
  let fail=false;
  const get = async url=>{
    if (url.pathname==='/search/issues') return reply(rows().slice(1));
    assert.equal(url.pathname,'/repos/'+first.repo+'/issues');
    assert.equal(url.searchParams.get('state'),'all');
    assert.equal(url.searchParams.get('labels'),'需求池');
    return url.searchParams.get('page')==='1'
      ? Response.json([issue()],{headers:{link:'<https://example.org>; rel="next"'}})
      : fail ? new Response(null,{status:503}) : Response.json([issue(),issue(first,99)]);
  };
  assert.equal((await readAll(true,get))[0].items.length,2);
  fail=true;
  const partial = await readAll(true,get);
  assert.equal(partial[0].error,'unavailable');
  assert.equal(partial[0].items.length,2);
  assert.equal(partial[1].error,undefined);
  const gone = await readAll(true,async url=>url.pathname==='/search/issues'?reply(rows().slice(1)):new Response(null,{status:404}));
  assert.equal(gone[0].items,undefined);
  assert.equal(gone[0].error,'unavailable');
  const empty = await readAll(true,async url=>url.pathname==='/search/issues'?reply(rows().slice(1)):Response.json([]));
  assert.deepEqual(empty[0].items,[]);
});

test('incomplete or over-cap searches fall back to the individual public repositories',async t=>{
  storage(t);
  for (const change of [{incomplete_results:true},{total_count:1001},{total_count:92},
    {items:[issue({repo:'unknown/other'})],total_count:1}]) {
    let calls=0;
    const result=await readAll(true,async url=>{
      if (url.pathname==='/search/issues') return Response.json({items:[],total_count:0,incomplete_results:false,...change});
      calls++;
      return Response.json([issue(first,126)]);
    });
    assert.equal(calls,projects.length);
    assert.ok(result.every(s=>s.items[0].number===126));
  }
});

test('offline and rate limits retain dated results for up to one day, without treating missing data as zero',async t=>{
  const cache=storage(t);
  const time=await readAll(true,async()=>reply(rows()));
  let calls=0;
  const limited=await readAll(true,async()=>{
    calls++;
    return new Response(null,{status:403,headers:{'x-ratelimit-remaining':'0','x-ratelimit-reset':'1800000000'}});
  });
  assert.equal(calls,1);
  assert.equal(limited[0].time,time[0].time);
  assert.equal(limited[0].reset,1800000000000);
  assert.ok(limited.every(s=>s.error==='limited' && s.items.length===1));
  const [a,b,c]=cache.keys();
  cache.set(a,JSON.stringify({items:[],time:Date.now()-24*60*60*1000}));
  cache.set(b,'not-json');
  cache.set(c,JSON.stringify({items:[{number:'/invalid/'}],time:Date.now()}));
  const offline=await readAll(false,async()=>{throw new Error('offline')});
  assert.ok(offline.slice(0,3).every(s=>!s.items && s.error));
  assert.equal(offline[3].items.length,1);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('unavailable')}});
  assert.ok((await readAll(false,async()=>reply(rows()))).every(s=>s.items.length===1));
});
