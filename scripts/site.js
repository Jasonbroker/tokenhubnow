'use strict';

// Chinese is the shareable default. The query string keeps the recipient's
// choice even on a first visit, without storing a preference on their device.
const site = (() => {
  const english = new URLSearchParams(location.search).get('lang') === 'en';
  const t = (zh, en) => english ? en : zh;
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const language = $('#language');
  const alternate = new URL(location.href);
  if (english) {
    document.documentElement.lang = 'en';
    document.title = 'TokenParty · Taking AI off-screen | Jason Zhou';
    $('meta[name="description"]').content = 'Five hands-on projects from Jason Zhou, spanning pocket AI, a self-hosted model gateway, hardware mods and an interactive pixel studio.';
    $$('[data-en]').forEach(el => el.textContent = el.dataset.en);
    $$('[data-aria]').forEach(el => el.setAttribute('aria-label', el.dataset.aria));
    $$('[data-alt]').forEach(el => el.alt = el.dataset.alt);
    language.lang = 'zh-CN';
    language.setAttribute('aria-label', '中 · 切换至中文');
    language.querySelector('span').textContent = '中';
    $('#download-folio').href = 'output/pdf/TokenParty-en.pdf';
    $('#qr').src = 'assets/qr-en.svg';
    $$('.qr').forEach(a => a.href += '?lang=en');
    alternate.searchParams.delete('lang');
  } else {
    alternate.searchParams.set('lang', 'en');
  }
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
      const input = document.createElement('input');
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
  document.documentElement.classList.add('js');
  return { $, $$, t, icon, copy, announce, english, updateLanguageLink };
})();
