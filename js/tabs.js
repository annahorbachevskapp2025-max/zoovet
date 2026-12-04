/* =========================================================
   ZooVet — навігація вкладками та перемикач теми
   Самостійна робота
   ========================================================= */
(function () {
  'use strict';

  /* ================= 1. Вкладки ================= */

  const buttons = Array.from(document.querySelectorAll('.tab-btn'));
  const panels  = Array.from(document.querySelectorAll('.tab-panel'));

  if (!buttons.length || !panels.length) {
    console.warn('[ZooVet] Вкладки не знайдено, навігацію вимкнено.');
    return;
  }

  const ACTIVE = ['border-brand', 'text-link'];

  // Карта «id секції → id вкладки». Будується з розмітки,
  // тому при додаванні нової секції код міняти не треба.
  const sectionToTab = {};
  panels.forEach(function (panel) {
    const tab = panel.id.replace('panel-', '');
    panel.querySelectorAll('section[id]').forEach(function (sec) {
      sectionToTab[sec.id] = tab;
    });
  });

  function activate(tabId, scrollToId) {
    if (!sectionToTab[tabId] && !document.getElementById('panel-' + tabId)) return false;

    panels.forEach(function (panel) {
      var off = panel.id !== 'panel-' + tabId;
      panel.hidden = off;
      panel.classList.toggle('hidden', off);
    });

    // Підсвічуємо один пункт меню. Якщо перехід був на конкретну секцію —
    // саме її пункт, інакше перший пункт цієї вкладки.
    const inTab = buttons.filter(function (b) { return b.dataset.tab === tabId; });
    const exact = scrollToId
      ? inTab.filter(function (b) { return b.getAttribute('href') === '#' + scrollToId; })
      : [];
    const chosen = exact.length ? exact : inTab.slice(0, 1);

    buttons.forEach(function (btn) {
      const on = chosen.indexOf(btn) !== -1;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.classList.toggle('border-transparent', !on);
      if (on) btn.classList.add(...ACTIVE);
      else    btn.classList.remove(...ACTIVE);
    });

    // Swiper і Fancybox рахують розміри лише для видимих елементів,
    // тому після показу вкладки повідомляємо їх про зміну.
    document.dispatchEvent(new CustomEvent('zoovet:tabchange', { detail: { tab: tabId } }));

    const target = scrollToId ? document.getElementById(scrollToId) : null;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });

    return true;
  }

  // Маршрутизація по хешу: #calculator відкриває вкладку «Послуги»
  // і прокручує до калькулятора.
  function routeFromHash() {
    const id = decodeURIComponent(location.hash.replace('#', ''));
    if (!id || id === 'top') { activate('home'); return; }

    const tab = sectionToTab[id];
    if (tab) { activate(tab, id); return; }

    if (document.getElementById('panel-' + id)) { activate(id); return; }

    activate('home');
  }

  // Усі внутрішні посилання працюють через той самий маршрутизатор
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    if (!id) return;
    e.preventDefault();
    if (location.hash === '#' + id) routeFromHash();
    else location.hash = id;

    const menu = document.getElementById('mobile-menu');
    const toggle = document.getElementById('menu-toggle');
    if (menu && !menu.classList.contains('hidden')) {
      menu.classList.add('hidden');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  });

  window.addEventListener('hashchange', routeFromHash);
  routeFromHash();

  // Стрілки вліво та вправо перемикають вкладки з клавіатури
  const tablistBtns = buttons.filter(function (b) { return b.closest('[role="tablist"]'); });
  tablistBtns.forEach(function (btn, i) {
    btn.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tablistBtns[(i + (e.key === 'ArrowRight' ? 1 : -1) + tablistBtns.length) % tablistBtns.length];
      next.focus();
      next.click();
    });
  });

  /* ================= 2. Тема ================= */

  const themeBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;

  function paintTheme() {
    const dark = root.classList.contains('dark');
    if (!themeBtn) return;
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    const sun  = themeBtn.querySelector('.theme-icon-sun');
    const moon = themeBtn.querySelector('.theme-icon-moon');
    if (sun)  sun.classList.toggle('hidden', dark);
    if (moon) moon.classList.toggle('hidden', !dark);
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const dark = !root.classList.contains('dark');
      root.classList.toggle('dark', dark);
      localStorage.setItem('zoovet-theme', dark ? 'dark' : 'light');
      paintTheme();
    });
    paintTheme();
  }
})();
