/* ============================================================================
   Velt Noir — language detection and toggle
   Elements wrapped in <… lang="en"> / <… lang="ro"> are shown or hidden via
   CSS based on the <html lang> attribute. This script picks the initial
   language from localStorage or the browser locale, and wires the toggle.
   ============================================================================ */
(function () {
  const KEY = 'velt-lang';

  function initialLang() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'ro' || saved === 'en') return saved;
    } catch (e) { /* localStorage unavailable */ }
    const nav = ((navigator.language || navigator.userLanguage || 'en') + '').toLowerCase();
    const langs = (navigator.languages || []).map(l => (l || '').toLowerCase());
    if (nav.startsWith('ro') || langs.some(l => l.startsWith('ro'))) return 'ro';
    // Timezone fallback: Romania users in Europe/Bucharest
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz === 'Europe/Bucharest') return 'ro';
    } catch (e) { /* no Intl */ }
    return 'en';
  }

  function setLang(lang) {
    document.documentElement.lang = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
    document.querySelectorAll('[data-lang-toggle] button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    document.dispatchEvent(new CustomEvent('velt:langchange', { detail: { lang } }));
  }

  // Set <html lang> synchronously so CSS hides the wrong language before paint.
  document.documentElement.lang = initialLang();

  function wire() {
    document.querySelectorAll('[data-lang-toggle] button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === document.documentElement.lang);
      btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }

  // Expose for booking.js to read the current language
  window.VeltLang = {
    get: () => document.documentElement.lang || 'en',
    set: setLang
  };
})();

/* ============================================================================
   Mobile nav hamburger — injected so each page doesn't need extra HTML
   ============================================================================ */
(function () {
  const HAMBURGER_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const CLOSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg>';

  function init() {
    const nav = document.querySelector('.nav');
    if (!nav) return;
    const navLinks = nav.querySelector('.nav-links');
    if (!navLinks) return;
    if (nav.querySelector('.nav-menu-btn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-menu-btn';
    btn.setAttribute('aria-label', 'Menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = HAMBURGER_ICON;

    // Insert just before the right-side wrapper (lang + cta)
    const navEnd = Array.from(nav.children).reverse().find(c => c.tagName === 'DIV');
    if (navEnd) nav.insertBefore(btn, navEnd);
    else nav.appendChild(btn);

    function setOpen(open) {
      navLinks.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = open ? CLOSE_ICON : HAMBURGER_ICON;
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!navLinks.classList.contains('open'));
    });
    navLinks.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('open') && !nav.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) setOpen(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
