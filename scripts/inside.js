'use strict';

(() => {
  const {english,t,copy,updateLanguageLink} = site;
  const lab = document.querySelector('[data-locale="'+(english?'en':'zh')+'"] .trace-lab');
  const source = document.querySelector('[data-locale="'+(english?'en':'zh')+'"] .mcp-blueprint');
  const wire = source.parentElement.querySelector('.mcp-wire');
  wire.id = 'protocol';
  wire.addEventListener('toggle',()=>{
    if (!wire.open && location.hash === '#protocol') {
      history.replaceState(history.state,'','#kit');
      updateLanguageLink();
    }
  });
  source.querySelector('[data-tool-copy]').addEventListener('click',()=>{
    copy(source.querySelector('code').textContent,t('工具定义已复制','Tool definition copied'));
  });
  const stages = ['prompt','agent','mcp','skill'];
  const scenarios = [...lab.querySelectorAll('[data-scenario]')];
  const tabs = [...lab.querySelectorAll('[data-stage]')];
  const sequence = lab.querySelector('[data-architecture]');
  const destination = new URL(sequence.href);
  const active = () => lab.querySelector('[data-panel]:not([hidden])');
  let ticket='r-09', stage=0;

  function display() {
    for (const scenario of scenarios) scenario.setAttribute('aria-pressed',String(scenario.dataset.scenario===ticket));
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(+tab.dataset.stage===stage));
    for (const query of lab.querySelectorAll('[data-prompt]')) query.hidden=query.dataset.prompt!==ticket;
    for (const panel of lab.querySelectorAll('[data-panel]')) panel.hidden=panel.dataset.panel!==ticket+'-'+stage;
    sequence.hidden=ticket==='missing';
    destination.hash=ticket==='r-09'?'gateway-trace-failover':'gateway-trace-budget';
    sequence.href=destination.href;
  }

  function readLink() {
    if (location.hash === '#protocol') {
      wire.open = true;
      wire.scrollIntoView({behavior:'instant'});
      return;
    }
    const match=/^#trace-(r-09|r-10|missing)-(prompt|agent|mcp|skill)$/.exec(location.hash);
    if (!match) return;
    ticket=match[1];
    stage=stages.indexOf(match[2]);
    display();
    document.getElementById('trace').scrollIntoView({behavior:'instant'});
  }
  lab.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-clip')) {
      copy(active().querySelector('code').textContent,t('片段已复制','Snippet copied'));
      return;
    }
    const next=button.hasAttribute('data-next');
    if (button.hasAttribute('data-scenario')) ticket = button.dataset.scenario;
    else if (button.hasAttribute('data-stage') || next) stage = Number(button.dataset.stage??button.dataset.next);
    else return;
    display();
    history.replaceState(history.state,'','#trace-'+ticket+'-'+stages[stage]);
    updateLanguageLink();
    if (next) {
      tabs[stage].focus({preventScroll:true});
      if (tabs[stage].getBoundingClientRect().top<0) tabs[stage].scrollIntoView({block:'start'});
    }
  });
  addEventListener('hashchange',readLink);
  readLink();
  document.documentElement.classList.add('lab-ready');
})();
