'use strict';

// Resolve the initial language and palette before the first paint on any page.
// Explicit language links are stable across devices. Plain URLs follow the browser.
const displaySettings = (() => {
  const root = document.documentElement;
  const requested = new URLSearchParams(location.search).get('lang');
  const explicit = ['en','zh'].includes(requested) ? requested : null;
  const systemLanguage = () => /^zh(?:-|$)/i.test(navigator.languages?.[0] || navigator.language) ? 'zh' : 'en';
  const language = explicit || systemLanguage();
  root.lang = language === 'zh' ? 'zh-CN' : 'en';
  if (!explicit) addEventListener('languagechange', () => {
    if (systemLanguage() !== language) location.reload();
  });

  const dark = matchMedia('(prefers-color-scheme: dark)');
  const themeKey = 'tokenparty:theme';
  let theme = 'system';
  try {
    const choice = localStorage.getItem(themeKey);
    if (choice === 'light' || choice === 'dark') theme = choice;
  } catch { /* System colors still work when storage is blocked. */ }
  function apply() {
    const isDark = theme === 'system' ? dark.matches : theme === 'dark';
    root.dataset.theme = isDark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = isDark ? '#161715' : '#f8f8f5';
    document.querySelector('.theme-picker use')?.setAttribute('href', isDark ? '#moon' : '#sun');
  }
  function bind(select) {
    select.value = theme;
    apply();
    select.addEventListener('change', () => {
      theme = select.value;
      apply();
      try {
        if (theme === 'system') localStorage.removeItem(themeKey);
        else localStorage.setItem(themeKey,theme);
      } catch { /* Keep the current page usable without persistent storage. */ }
    });
  }
  dark.addEventListener('change',apply);
  apply();
  return {language,explicit,bind};
})();
