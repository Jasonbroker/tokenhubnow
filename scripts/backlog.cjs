'use strict';

// A manual, read-only snapshot. GitHub Issues remains the source of truth.
// Keep routing for non-public projects and the resulting file out of Pages.
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const directory = path.resolve(__dirname, '../output/private');
const phases = ['待确认', '可开发', '进行中', '待实测', '待验收'];
const projectName = /^[\w.-]+\/[\w.-]+$/;

function text(value) {
  // An issue title is untrusted plain text, never Markdown or a command.
  return String(value).replace(/\s+/g,' ').replace(/([\\|[\]*_`<>!~&#])/g, '\\$1').trim();
}

function validate(projects) {
  if (!Array.isArray(projects) || !projects.length) throw new Error('缺少项目清单');
  const seen = new Set();
  for (const project of projects) {
    const {repo, pool, name, preview} = project;
    if (typeof repo !== 'string' || !projectName.test(repo) || repo.split('/').some(s=>s==='.'||s==='..') ||
        !Number.isSafeInteger(pool) || pool < 1 || typeof name !== 'string' || !name.trim()) {
      throw new Error('项目格式错误，请核对 owner/repo、项目名和置顶单编号');
    }
    if (preview && !/^https:\/\/[a-zA-Z0-9.-]+\/[^\s()<>\\]*$/.test(preview)) throw new Error('请填写 HTTPS 预览地址');
    if (seen.has(repo.toLowerCase())) throw new Error('项目重复 '+repo);
    seen.add(repo.toLowerCase());
  }
}

function phase(issue) {
  if (issue.state === 'closed') return issue.state_reason === 'completed' ? '已交付' : '已关闭';
  const labels = phases.filter(phase=>issue.labels.some(label=>label.name===phase));
  return labels.length===1 ? labels[0] : '待分流';
}

function fetchIssues({repo}) {
  const stdout = execFileSync('gh', [
    'api','--method','GET','--paginate','repos/'+repo+'/issues',
    '-f','labels=需求池','-f','state=all','-f','per_page=100',
    '--jq','.[] | select(.pull_request == null) | {number,title,state,state_reason,labels:[.labels[]|{name}]} | @json',
  ], {encoding:'utf8',maxBuffer:8*1024*1024,timeout:60000});
  return stdout.split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
}

function report(projects, read = fetchIssues) {
  validate(projects);
  const groups = projects.map(p=>{
    const base='https://github.com/'+p.repo+'/issues';
    const issues=read(p).filter(i=>!i.pull_request && i.number!==p.pool && i.labels.some(l=>l.name==='需求池'));
    if (!issues.every(i=>Number.isSafeInteger(i.number) && i.number>0)) throw new Error('无法识别需求编号');
    return {...p,base,items:issues.map(i=>({...i,phase:phase(i)}))};
  });
  const rows = groups.flatMap(g=>g.items.map(i=>({...i,project:g.name,url:g.base+'/'+i.number})));
  const open = rows.filter(i=>i.state==='open');
  const done = rows.filter(i=>i.phase==='已交付');
  const date = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',dateStyle:'medium',timeStyle:'short'}).format(new Date());
  const out = [
    '# 产品需求与交付', '',
    '本地快照 · '+date+'（北京时间）　'+groups.length+' 个项目　'+open.length+' 条未完成　'+done.length+' 条已交付', '',
    '点击项目名进入置顶需求池，里面可以新建需求。点击需求标题查看验收条件、版本和测试记录。快照由 `npm run backlog` 手动刷新，最新状态以 GitHub 为准。','',
    '| 项目 | 需求 | 演示 |', '| --- | --- | --- |',
  ];
  for (const g of groups) {
    const link = (title,q)=>'['+title+']('+g.base+'?q='+encodeURIComponent('is:issue label:需求池 '+q)+')';
    out.push('| ['+text(g.name)+']('+g.base+'/'+g.pool+') | '+link('未完成 '+g.items.filter(i=>i.state==='open').length,'is:open')+' · '+link('交付 '+g.items.filter(i=>i.phase==='已交付').length,'is:closed reason:completed')+' | '+(g.preview?'[查看效果]('+g.preview+')':'—')+' |');
  }
  for (const name of ['待分流',...phases,'已交付','已关闭']) {
    const selected = rows.filter(i=>i.phase===name);
    if (!selected.length) continue;
    out.push('', '## '+name+' · '+selected.length,'');
    for (const issue of selected) {
      out.push('- '+text(issue.project)+'　['+issue.number+' · '+text(issue.title)+']('+issue.url+')');
    }
  }
  return out.join('\n')+'\n';
}

if (require.main === module) {
  const file = path.join(directory,'pools.json');
  const projects = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8'))
    : [{name:'TokenParty 作品集',repo:'tokenpartyhub/tokenpartyhub.github.io',pool:1,preview:'https://tokenpartyhub.github.io/'}];
  // Only replace a previous snapshot if all the reads succeeded.
  const result=report(projects);
  fs.mkdirSync(directory,{recursive:true,mode:0o700});
  const target=path.join(directory,'requirements.md');
  const staging=target+'.'+process.pid;
  fs.writeFileSync(staging,result,{mode:0o600,flag:'wx'});
  fs.renameSync(staging,target);
  console.log(target);
}
module.exports={report,phase};
