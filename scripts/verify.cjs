'use strict';

// Run one explicit verification pass, with a nonzero exit if any engine fails.
// This command never writes to GitHub or changes a deployment.
const {spawnSync} = require('node:child_process');
const {readdirSync} = require('node:fs');
const {resolve} = require('node:path');
const root = resolve(__dirname,'..');
const live = process.argv.includes('--live');
const engines = ['chromium','webkit','firefox'];
const run = (args,env={}) => {
  const result = spawnSync(process.execPath,args,{
    cwd:root,stdio:'inherit',env:{...process.env,...env},
  });
  if(result.error) throw result.error;
  return result.status === 0;
};
if (!run(['scripts/content.cjs','--check'])) process.exit(1);
const unitFiles = readdirSync(resolve(root,'tests'))
  .filter(file=>file.endsWith('.test.cjs') && file !== 'site.test.cjs')
  .map(file=>'tests/'+file);
if (!run(['--test',...unitFiles])) process.exit(1);
const failures=[];
for(const engine of engines) {
  console.log('\n'+(live?'GitHub Pages':'Local')+' · '+engine);
  if(!run(['--test','--test-timeout=150000','tests/site.test.cjs'],{
    BROWSER:engine,LIVE:live?'1':'',
  })) failures.push(engine);
}
if (failures.length) {
  console.error('Failed browser suites: '+failures.join(', '));
  process.exitCode=1;
}
