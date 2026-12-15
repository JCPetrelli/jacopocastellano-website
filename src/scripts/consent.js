/* Cookie consent + Google Analytics loader for jacopocastellano.com (Google Consent Mode v2, basic mode).
 *
 * One plain script, used twice:
 *  - inlined in <head> by src/components/Consent.astro (every Astro page),
 *  - served as /js/consent.js (src/pages/js/consent.js.ts) for the static apps in public/ (Da Metronome).
 *
 * Nothing is requested from Google until the visitor says yes to Analytics.
 * Choice: localStorage "jc-consent" = {"v":1,"analytics":true|false,"ts":<ms>}, asked again after 12 months.
 * API: window.jcTrack(name, params) sends a GA4 event only with consent; window.jcConsent.open() shows the panel;
 * any element with [data-consent-reset] opens it too. A "jc:consent" event fires on window after each choice.
 */
(function () {
  if (window.jcConsent) return;
  var GA_ID = 'G-HQZQ0P6KD5';
  var KEY = 'jc-consent';
  var VERSION = 1;
  var MAX_AGE = 365 * 24 * 3600 * 1000;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var gtag = window.gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: 'denied', wait_for_update: 500
  });

  function read() {
    var raw;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    if (!raw) return null;
    var c = null;
    if (raw === 'granted' || raw === 'denied') {
      // older two-state value: keep the visitor's answer in the new format
      c = { v: VERSION, analytics: raw === 'granted', ts: Date.now() };
      write(c);
    } else {
      try { c = JSON.parse(raw); } catch (e) { return null; }
    }
    if (!c || typeof c.analytics !== 'boolean' || !(c.v >= VERSION) || !(Date.now() - c.ts < MAX_AGE)) return null;
    return c;
  }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  }

  function dropGaCookies() {
    var host = location.hostname;
    var parts = host.split('.');
    var domains = ['', host, '.' + host];
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    else domains.push('.' + host);
    document.cookie.split(';').forEach(function (kv) {
      var name = kv.split('=')[0].trim();
      if (name !== '_ga' && name.indexOf('_ga_') !== 0) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  var current = read();
  if (current && current.analytics) loadGA();

  function choose(analytics) {
    var was = !!(current && current.analytics);
    current = { v: VERSION, analytics: !!analytics, ts: Date.now() };
    write(current);
    close();
    try { window.dispatchEvent(new CustomEvent('jc:consent', { detail: { analytics: current.analytics } })); } catch (e) {}
    if (current.analytics) { loadGA(); return; }
    if (was || loaded) {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      dropGaCookies();
      location.reload();
    }
  }

  function clean(v) {
    return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 100) : v;
  }
  window.jcTrack = function (name, params) {
    if (!loaded || !current || !current.analytics) return;
    var p = {};
    for (var k in params || {}) if (Object.prototype.hasOwnProperty.call(params, k) && params[k] != null) p[k] = clean(params[k]);
    gtag('event', name, p);
  };

  /* ---------- banner ---------- */
  var T = {
    en: {
      title: 'Cookies and statistics',
      text: 'With your yes, I measure anonymous visit statistics with Google Analytics. Nothing is measured without a yes.',
      privacy: 'Privacy policy',
      accept: 'Accept all', reject: 'Reject non-essential', manage: 'Manage preferences', save: 'Save choices',
      necessary: 'Necessary', necessaryText: 'Always on. Stores only this cookie choice.',
      analytics: 'Analytics', analyticsText: 'Google Analytics, anonymous visit statistics.',
      privacyHref: '/privacy/'
    },
    it: {
      title: 'Cookie e statistiche',
      text: 'Con il tuo sì, misuro statistiche anonime sulle visite con Google Analytics. Senza un sì non viene misurato nulla.',
      privacy: 'Informativa privacy (in inglese)',
      accept: 'Accetta tutti', reject: 'Rifiuta non essenziali', manage: 'Gestisci preferenze', save: 'Salva scelte',
      necessary: 'Necessari', necessaryText: 'Sempre attivi. Salvano solo questa scelta sui cookie.',
      analytics: 'Statistiche', analyticsText: 'Google Analytics, statistiche anonime sulle visite.',
      privacyHref: '/privacy/'
    }
  };

  var CSS =
    '.jcc{position:fixed;z-index:2147483000;right:16px;bottom:16px;width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:22px 22px 20px;' +
    '--jcc-bg:var(--bg,#fff);--jcc-ink:var(--text,var(--ink,#000));background:var(--jcc-bg);color:var(--jcc-ink);border:1px solid var(--border,var(--line,currentColor));border-radius:var(--panel-radius,0);font-family:var(--font,var(--font-ui,inherit));font-size:14px;line-height:1.5;letter-spacing:normal;text-align:left;box-shadow:0 12px 40px rgba(0,0,0,.18)}' +
    '.jcc *{box-sizing:border-box}' +
    '.jcc:focus{outline:none}' +
    '.jcc h2{margin:0 0 8px;font:inherit;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:inherit}' +
    '.jcc p{margin:0;color:inherit}' +
    '.jcc a{color:inherit;text-decoration:underline;text-underline-offset:2px}' +
    '.jcc-prefs{margin:16px 0 0;padding:0;border:0;display:grid;gap:12px}' +
    '.jcc-prefs[hidden]{display:none}' +
    '.jcc-row{display:grid;grid-template-columns:1fr auto;gap:2px 16px;align-items:center;padding-top:12px;border-top:1px solid var(--hairline,var(--line,rgba(127,127,127,.3)))}' +
    '.jcc-row label{font-weight:600;cursor:pointer}' +
    '.jcc-row small{grid-column:1;font-size:13px;opacity:.75}' +
    '.jcc-row input{grid-column:2;grid-row:1/span 2;appearance:none;-webkit-appearance:none;margin:0;width:42px;height:24px;border-radius:999px;border:1px solid currentColor;background:transparent;position:relative;cursor:pointer;flex:none}' +
    '.jcc-row input::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:currentColor;opacity:.45;transition:transform .2s ease,opacity .2s ease}' +
    '.jcc-row input:checked{background:var(--jcc-ink)}' +
    '.jcc-row input:checked::after{transform:translateX(18px);background:var(--jcc-bg);opacity:1}' +
    '.jcc-row input:disabled{cursor:not-allowed;opacity:.55}' +
    '.jcc-btns{display:grid;grid-template-columns:1fr;gap:8px;margin-top:18px}' +
    '.jcc-btns button{appearance:none;-webkit-appearance:none;margin:0;width:100%;min-height:44px;padding:10px 18px;border:1px solid currentColor;border-radius:var(--radius-pill,999px);background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:400;letter-spacing:.01em;cursor:pointer;transition:background-color .2s ease,color .2s ease}' +
    '.jcc-btns button:hover{background:var(--jcc-ink);color:var(--jcc-bg)}' +
    '.jcc a:focus-visible,.jcc button:focus-visible,.jcc input:focus-visible{outline:2px solid currentColor;outline-offset:3px}' +
    '@media (min-width:600px){.jcc-btns{grid-template-columns:1fr 1fr}.jcc-btns button:last-child{grid-column:1/-1}}' +
    '@media (prefers-reduced-motion:reduce){.jcc-row input::after,.jcc-btns button{transition:none}}' +
    '@media print{.jcc{display:none}}';

  var box = null, lastFocus = null, reopened = false;

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }

  function build(t) {
    if (!document.getElementById('jcc-style')) {
      var st = el('style', { id: 'jcc-style' });
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var b = el('div', { 'class': 'jcc', id: 'jcc', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'jcc-title', 'aria-describedby': 'jcc-text', tabindex: '-1' });
    b.appendChild(el('h2', { id: 'jcc-title' }, t.title));
    var p = el('p', { id: 'jcc-text' }, t.text + ' ');
    p.appendChild(el('a', { href: t.privacyHref }, t.privacy));
    b.appendChild(p);

    var prefs = el('div', { 'class': 'jcc-prefs', id: 'jcc-prefs', role: 'group', 'aria-label': t.manage });
    prefs.hidden = true;
    function row(id, label, text, on, disabled) {
      var r = el('div', { 'class': 'jcc-row' });
      r.appendChild(el('label', { 'for': id }, label));
      var i = el('input', { type: 'checkbox', role: 'switch', id: id, 'aria-describedby': id + '-d' });
      i.checked = on; i.disabled = disabled;
      i.setAttribute('aria-checked', String(on));
      i.addEventListener('change', function () { i.setAttribute('aria-checked', String(i.checked)); });
      r.appendChild(i);
      r.appendChild(el('small', { id: id + '-d' }, text));
      return r;
    }
    prefs.appendChild(row('jcc-necessary', t.necessary, t.necessaryText, true, true));
    prefs.appendChild(row('jcc-analytics', t.analytics, t.analyticsText, !!(current && current.analytics), false));
    b.appendChild(prefs);

    var btns = el('div', { 'class': 'jcc-btns' });
    var accept = el('button', { type: 'button', 'data-jcc': 'accept' }, t.accept);
    var reject = el('button', { type: 'button', 'data-jcc': 'reject' }, t.reject);
    var manage = el('button', { type: 'button', 'data-jcc': 'manage', 'aria-controls': 'jcc-prefs', 'aria-expanded': 'false' }, t.manage);
    btns.appendChild(accept); btns.appendChild(reject); btns.appendChild(manage);
    b.appendChild(btns);

    accept.addEventListener('click', function () { choose(true); });
    reject.addEventListener('click', function () { choose(false); });
    manage.addEventListener('click', function () {
      if (prefs.hidden) showPrefs(true);
      else choose(document.getElementById('jcc-analytics').checked);
    });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || prefs.hidden) return;
      e.stopPropagation();
      if (reopened) close();          // the stored choice stays as it was
      else { showPrefs(false); manage.focus(); }
    });
    b._t = t;
    return b;
  }

  function showPrefs(on) {
    var prefs = document.getElementById('jcc-prefs');
    var manage = box.querySelector('[data-jcc="manage"]');
    prefs.hidden = !on;
    manage.textContent = on ? box._t.save : box._t.manage;
    manage.setAttribute('aria-expanded', String(on));
    if (on) {
      var a = document.getElementById('jcc-analytics');
      a.checked = !!(current && current.analytics);
      a.setAttribute('aria-checked', String(a.checked));
      a.focus({ preventScroll: true });
    }
  }

  function open(withPrefs) {
    var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    if (!box) {
      box = build(T[lang] || T.en);
      document.body.appendChild(box);
    }
    lastFocus = document.activeElement;
    reopened = !!withPrefs;
    showPrefs(!!withPrefs);
    if (!withPrefs) box.focus({ preventScroll: true });
  }

  function close() {
    if (!box) return;
    box.remove();
    box = null;
    if (reopened && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-consent-reset]');
    if (!a) return;
    e.preventDefault();
    if (box) close();
    open(true);
  });

  function boot() { if (!current) open(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.jcConsent = {
    get: function () { return current; },
    open: function () { if (box) close(); open(true); },
    accept: function () { choose(true); },
    reject: function () { choose(false); }
  };
})();
