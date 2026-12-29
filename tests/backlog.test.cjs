'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {report,phase} = require('../scripts/backlog.cjs');
const project={repo:'example/widgets',name:'Widgets',pool:8,preview:'https://example.org/widgets/?lang=zh#demo'};
const item=(number,...labels)=>({
  number,title:'Request '+number,state:'open',labels:['需求池',...labels].map(name=>({name})),
});

test('only product requests count, and closing an issue is not proof of delivery',()=>{
  const issues=[
    item(8),item(10,'待实测'),item(20,'可开发'),{...item(17),state:'closed',state_reason:'completed'},
    {...item(18),state:'closed',state_reason:'not_planned'},{...item(19),pull_request:{}},{...item(21),labels:[]},
  ];
  const md=report([project],()=>issues);
  assert.match(md,/1 个项目　2 条未完成　1 条已交付/);
  assert.match(md,/## 待实测 · 1/);
  assert.match(md,/## 已关闭 · 1/);
  assert.doesNotMatch(md,/Request (8|19|21)\b/);
  assert.equal(phase(item(22,'可开发','待验收')),'待分流');
  assert.equal(phase(item(23)),'待分流');
  assert.match(md,/issues\/17\)/);
});

test('the snapshot treats issue titles as text and rejects malformed or duplicate repositories',()=>{
  const md=report([project],()=>[{...item(30),title:'[fake](https://some.invalid) |\n <i>hi</i> ![image](bad)'}]);
  assert.doesNotMatch(md,/\[fake\]\(|\n <i>|!\[image\]/);
  assert.match(md,/issues\/30\)/);
  const fail=()=>{throw Error('Unexpected GitHub read')};
  assert.throws(()=>report([{...project,repo:'../repo'}],fail),/格式/);
  assert.throws(()=>report([{...project,repo:'example/repo?key=1'}],fail),/格式/);
  assert.throws(()=>report([{...project,preview:'javascript:void(0)'}],fail),/HTTPS/);
  assert.throws(()=>report([project,{...project,repo:'Example/Widgets'}],fail),/重复/);
  assert.throws(()=>report([project],()=>{throw Error('Read failed')}),/Read failed/);
});
