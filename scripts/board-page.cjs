'use strict';

const {projects,phases,types,groups,overview,issueUrl} = require('./board-data.js');

module.exports = ({page,icon}) => page('board','board',
  ['项目看板 · TokenParty','Project board · TokenParty'],
  ['查看各项目的公开需求、缺陷和验证进度。数据来自各仓库的 GitHub Issues。',
   'Track features, bugs and verification across TokenParty projects, straight from public GitHub Issues.'],
  (lang,t,prefix)=>{
    const scopes = {...groups,...phases};
    const options = values => Object.entries(values).map(([key,name])=>`<option value="${key}">${t(...name)}</option>`).join('');
    const sources = projects.map(p=>`<a href="${issueUrl(p)}" target="_blank" rel="noopener noreferrer">${t(...p.name)} ${icon('external')}</a>`).join('');
    return `
<div class="wrap board">
  <div class="board-heading">
    <div>
      <p class="eyebrow"><span class="led"></span> GITHUB ISSUES</p>
      <h1>${t('项目看板','Project board')}<em>.</em></h1>
    </div>
    <div class="board-sync with-js">
      <span role="status" class="board-status">${t('正在读取公开项目…','Loading public projects…')}</span>
      <button type="button" class="board-refresh" disabled>${icon('reset')} ${t('刷新','Refresh')}</button>
    </div>
  </div>
  <noscript><p>${t('启用 JavaScript 查看汇总，或直接打开各项目的需求池。','Enable JavaScript to see the board, or open an issue pool below.')}</p></noscript>
  <div class="with-js board-interactive">
    <div class="board-warning" role="status" hidden></div>
    <div class="board-summary" role="group" aria-label="${t('按阶段查看','Browse by stage')}">
      ${overview.map(key=>`<button type="button" data-scope="${key}" aria-pressed="false">
        <span>${t(...scopes[key])}</span><strong>–</strong>
      </button>`).join('\n      ')}
    </div>
    <div class="board-layout">
      <aside class="board-projects" aria-label="${t('按项目查看','Browse by project')}">
        <div class="board-project-caption"><h2>${t('项目','Projects')}</h2><span>${t('未完成 / 总数','Open / total')}</span></div>
        <div class="board-project-buttons">
          <button type="button" data-project="" aria-pressed="true">
            <span class="board-grid" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span>${t('全部项目','All projects')}</span><b>–</b>
          </button>
          ${projects.map(p=>`<button type="button" data-project="${p.id}" aria-pressed="false">
            <img width="36" height="36" src="${prefix}assets/${p.image}" alt="">
            <span>${t(...p.name)}</span><b>–</b>
          </button>`).join('\n          ')}
        </div>
      </aside>
      <div class="board-feed">
        <div class="board-filters">
          <select class="board-project-select" aria-label="${t('项目','Project')}">
            <option value="">${t('全部项目','All projects')}</option>
            ${projects.map(p=>`<option value="${p.id}">${t(...p.name)}</option>`).join('')}
          </select>
          <select class="board-stage" aria-label="${t('阶段','Stage')}">${options(scopes)}</select>
          <select class="board-type" aria-label="${t('类型','Type')}"><option value="">${t('全部类型','All types')}</option>${options(types)}</select>
          <label class="board-search">
            <svg viewBox="0 0 24 24" aria-hidden="true" class="icon"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
            <input type="search" maxlength="160" placeholder="${t('搜索标题或 #编号','Search title or #number')}" aria-label="${t('搜索标题或编号','Search by title or issue number')}">
          </label>
        </div>
        <div class="board-list-title">
          <h2 class="board-result" aria-live="polite" aria-atomic="true">${t('正在读取…','Loading…')}</h2>
          <button type="button" class="board-clear" hidden>${t('重置筛选','Reset filters')}</button>
        </div>
        <div class="board-items" aria-busy="true"></div>
        <button type="button" class="board-more" hidden>${t('显示更多','Show more')} ${icon('down')}</button>
      </div>
    </div>
  </div>
  <details class="board-notes" open>
    <summary>${t('数据来源与统计口径','Sources and counting rules')}</summary>
    <p>${t('各项目在 GitHub Issues 里维护需求和缺陷。仅统计带「需求池」标签的工单，跳过置顶入口和合并请求。点标题可看原单、测试记录和讨论。',
      'Each project maintains its own GitHub Issues. Only issues labeled 需求池 are included. Pinned index issues and pull requests are excluded. Open a title for the original discussion and test results.')}</p>
    <p>${t('待验证包含待实测和待验收。只有以完成为由关闭的工单计入已完成。重复、取消等归入其他关闭。阶段缺失或冲突的开放工单归入待分流。',
      'To verify includes field tests and acceptance. Only issues closed as completed count as done. Cancellations and duplicates count as other closures. Open issues with missing or conflicting stages need triage.')}</p>
    <p>${t('首次打开时读取 GitHub，五分钟内优先使用此浏览器上次读取的结果。切回页面会检查是否需要更新，也可手动刷新。时间按本地时区显示。',
      'The board reads GitHub on first visit and reuses results in this browser for five minutes. Returning to this tab checks for updates. Refresh anytime. Times are local.')}</p>
    <div class="board-sources">${sources}</div>
  </details>
</div>`;
  });
