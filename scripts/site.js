'use strict';

const site = (() => {
  const english = displaySettings.language === 'en';
  const t = (zh, en) => english ? en : zh;
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const language = $('#language');
  const alternate = new URL(location.href);
  alternate.searchParams.set('lang',english ? 'zh' : 'en');
  if (english) {
    $$('[data-en]').forEach(el => el.textContent = el.dataset.en);
    $$('[data-aria]').forEach(el => el.setAttribute('aria-label', el.dataset.aria));
    $$('[data-alt]').forEach(el => el.alt = el.dataset.alt);
    $$('[data-href-en]').forEach(el => el.href = el.dataset.hrefEn);
    $$('[data-content-en]').forEach(el => el.content = el.dataset.contentEn);
    language.lang = 'zh-CN';
    language.setAttribute('aria-label', '中 · 切换至中文');
    language.querySelector('span').textContent = '中';
    if ($('#qr')) $('#qr').src = 'assets/qr-en.svg';
  }
  displaySettings.bind($('#theme'));
  // Preserve explicit language choices on internal pages, including links
  // rendered from Markdown. Leave downloads and same-document anchors alone.
  const root = new URL(document.documentElement.dataset.root || './', location.href);
  if (displaySettings.explicit) {
    for (const link of $$('a[href]')) {
      if (link === language || link.getAttribute('href').startsWith('#')) continue;
      const url = new URL(link.href);
      if (!url.href.startsWith(root.href) || !url.pathname.endsWith('/') || url.searchParams.has('lang')) continue;
      url.searchParams.set('lang',displaySettings.language);
      link.href = url.href;
    }
  }
  $$('.qr').forEach(link => link.href = root.href + '?lang=' + displaySettings.language);
  function updateLanguageLink() {
    alternate.hash = location.hash;
    language.href = alternate.href;
  }
  updateLanguageLink();
  window.addEventListener('hashchange', updateLanguageLink);

  const menu = $('.mobile-menu');
  const nav = $('#nav');
  function setMenu(isOpen) {
    nav.classList.toggle('open', isOpen);
    menu.setAttribute('aria-expanded', String(isOpen));
    menu.innerHTML = icon(isOpen ? 'cross' : 'menu');
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  $('.masthead').addEventListener('focusout', e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
  });

  const projects = $$('.project');
  const filters = $$('[data-filter]');
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    let count = 0;
    for (const project of projects) {
      project.hidden = filter !== 'all' && filter !== project.dataset.category;
      if (!project.hidden) count++;
    }
    $('.gallery').classList.toggle('filtered', filter !== 'all');
    $('.gallery').classList.toggle('two', count === 2);
    $('#total').textContent = String(count).padStart(2, '0');
    $('#filter-count').textContent = t(`显示 ${count} 件作品`, `Showing ${count} project${count === 1 ? '' : 's'}`);
  }));

  const status = $('#status');
  let statusTimer;
  function announce(text, fallbackValue) {
    clearTimeout(statusTimer);
    const parent = $('dialog[open]') ?? document.body;
    if (status.parentElement !== parent) parent.append(status);
    status.textContent = text;
    if (fallbackValue) {
      const input = document.createElement(fallbackValue.includes('\n') ? 'textarea' : 'input');
      input.value = fallbackValue;
      input.readOnly = true;
      input.setAttribute('aria-label', t('手动复制', 'Copy manually'));
      status.append(input);
      input.focus();
      input.select();
    }
    statusTimer = setTimeout(() => status.replaceChildren(), fallbackValue ? 12000 : 2800);
  }
  async function copy(value, message) {
    try {
      await navigator.clipboard.writeText(value);
      announce(message);
    } catch {
      announce(t('请手动复制', 'Select and copy'), value);
    }
  }
  for (const button of $$('[data-copy-code]')) {
    button.addEventListener('click', () => {
      const content = button.closest('.source-code').querySelector('code').textContent;
      copy(content, t('代码已复制', 'Code copied'));
    });
  }
  document.documentElement.classList.add('js');
  return { $, $$, t, icon, copy, announce, english, updateLanguageLink };
})();
