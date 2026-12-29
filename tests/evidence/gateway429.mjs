// Run against a locally built, trusted TokenParty checkout. See docs/gateway.md.
// Only fetch is simulated. The real Hono routes, budget query and SQLite migrations run.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const which = process.env.TOKENPARTY_PROXY_DIST;
if (!which) throw new Error('Set TOKENPARTY_PROXY_DIST to the compiled packages/proxy/dist directory.');
const built = file => import(pathToFileURL(resolve(which, file)).href);
const {createServer} = await built('server.js');
const {initDb} = await built('store/db.js');
const {_setConfigForTest} = await built('config.js');
const fixtures = JSON.parse(readFileSync(new URL('../../tools/gateway-429/traces.json',import.meta.url),'utf8'));

for (const [secondCost, expectedStatus, attempts] of [[3,200,['a','b']], [4,429,[]], [5,429,[]]]) {
  test(`monthly spend ${6+secondCost}/10 → HTTP ${expectedStatus}, ${attempts.length} upstream calls`, async t => {
    const dir = mkdtempSync(join(tmpdir(), 'gateway-evidence-'));
    const logDir = join(dir,'logs');
    mkdirSync(logDir);
    const key = 'fixture-only';
    const model = 'demo';
    const received = [];
    t.mock.method(globalThis,'fetch',async input => {
      const url = new URL(input instanceof Request ? input.url : input);
      assert.equal(url.pathname, '/v1/chat/completions');
      assert.ok(['a.invalid','b.invalid'].includes(url.hostname));
      received.push(url.hostname[0]);
      if (url.hostname === 'a.invalid') return Response.json({error:'rate limited'}, {status:429});
      return Response.json({id:'from-b', choices:[{message:{role:'assistant',content:'ok'}}]});
    });
    let db;
    t.after(()=>{
      db?.close();
      rmSync(dir,{recursive:true,force:true});
    });
    _setConfigForTest({
      server:{port:0,host:'127.0.0.1',dataDir:dir,logDir,upstreamTimeoutMs:1000,streamingUpstreamTimeoutMs:5000},
      providers:['a','b'].map((id,index)=>({
        id,name:id,type:'openai',apiKey:'test-only',baseUrl:`https://${id}.invalid/v1`,
        models:[{id:model,priority:index+1}],enabled:true,group:'default',currency:'USD',
      })),
      tokens:[{key,name:'fixture',allowedProviders:['*'],enabled:true,monthlyBudget:10}],
    });
    db = initDb();
    const insert = db.prepare('INSERT INTO usage_daily (date, token_id, provider_id, model, cost) VALUES (?,?,?,?,?)');
    const today = new Date();
    const current = today.toISOString().slice(0,10);
    const previous = new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),0)).toISOString().slice(0,10);
    // Noise rows would reject the first scenario if either filter were missing.
    insert.run(previous,key,'a',model,100);
    insert.run(current,'someone-else','b',model,100);
    insert.run(current,key,'a',model,6);
    insert.run(current,key,'b',model,secondCost);
    const reply = await createServer().request('/v1/chat/completions',{
      method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body: JSON.stringify({model,messages:[{role:'user',content:'hello'}]}),
    });
    const body = await reply.json();
    assert.equal(reply.status,expectedStatus);
    assert.deepEqual(received,attempts);
    const keyId = 'r-'+String(6+secondCost).padStart(2,'0');
    assert.deepEqual(fixtures[keyId],{
      spent:6+secondCost,cap:10,final_status:reply.status,
      attempts:received.map(id=>({provider:id.toUpperCase(),status:id==='a'?429:200})),
      error:body.error??null,
    });
    if (expectedStatus===429) assert.equal(body.error,'Monthly budget exceeded');
    else assert.equal(body.id,'from-b');
  });
}
