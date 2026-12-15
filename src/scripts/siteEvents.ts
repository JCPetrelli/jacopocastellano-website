// GA4 events for the whole site. Every event goes through track() (consent-gated, see consent.js).
// One capture-phase click listener on the document, so links and cards added later are covered.
//
// Kept unchanged from the old OutboundTracking.astro:
//   outbound_click {link_url, link_domain, link_text, page_path, transport_type}
//   store_click    {item_id, ...same params}                 Gumroad links
// Added:
//   contact_click    {contact_method: email|phone|whatsapp|form}   never the address
//   cta_click        {cta_label, cta_location}                     [data-track="cta"]
//   select_content   {content_type, content_id}                    cards, related links, filter chips
//   language_switch  {to_language}                                 a[hreflang] in the page
//   newsletter_signup{location}                                    Buttondown form submit (no e-mail sent)
//   search           {search_term}                                 store search box
//   view_item        {item_id, item_name, item_category}           [data-view-item] (store product pages)
//   article_read     {content_id, percent}                         [data-read-id], 25/50/75/100 once each
//   engaged_read     {content_id, seconds}                         30 s visible and 50% scrolled, once
//   video_play       {video_title}                                 user-started <video controls> (YouTube: ytFacade.ts)
import { track, granted } from './track';

const here = () => location.hostname.replace(/^www\./, '');
const text = (el: Element | null) => (el?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);

function onClick(event: MouseEvent): void {
  const target = event.target as Element | null;
  if (!target || !target.closest) return;

  const cta = target.closest<HTMLElement>('[data-track="cta"]');
  if (cta) {
    track('cta_click', {
      cta_label: cta.dataset.trackLabel || text(cta),
      cta_location: cta.dataset.trackLocation || location.pathname,
    });
  }

  const chip = target.closest<HTMLElement>('button[data-filter], button[data-chip]');
  if (chip) {
    const p = location.pathname;
    const type = p.startsWith('/portfolio') ? 'portfolio_category'
      : /^\/store\/[^/]+\//.test(p) ? 'preview_group'
      : p.startsWith('/store') ? 'store_shelf' : 'filter';
    track('select_content', { content_type: type, content_id: chip.dataset.filter || chip.dataset.chip });
  }

  const link = target.closest<HTMLAnchorElement>('a[href]');
  if (!link) return;
  let url: URL;
  try { url = new URL(link.href, location.href); } catch { return; }

  if (url.protocol === 'mailto:') { track('contact_click', { contact_method: 'email' }); return; }
  if (url.protocol === 'tel:') { track('contact_click', { contact_method: 'phone' }); return; }
  if (!/^https?:$/.test(url.protocol)) return;

  const host = url.hostname.replace(/^www\./, '');
  if (host !== here()) {
    if (host === 'wa.me' || host === 'api.whatsapp.com') track('contact_click', { contact_method: 'whatsapp' });
    const params = {
      link_url: url.href,
      link_domain: host,
      link_text: text(link),
      page_path: location.pathname,
      transport_type: 'beacon',
    };
    track('outbound_click', params);
    if (/(^|\.)gumroad\.com$/.test(host)) {
      const slug = (url.pathname.match(/\/l\/([^/?#]+)/) || [])[1] || url.pathname;
      track('store_click', { item_id: slug, ...params });
    }
    return;
  }

  // same site
  if (link.hasAttribute('hreflang') && link.closest('main')) {
    track('language_switch', { to_language: link.getAttribute('hreflang')! });
    return;
  }
  if (!link.closest('main') || url.pathname === location.pathname) return;
  const m = url.pathname.match(/^\/(portfolio|blog|store|ai-digest\/archive)\/([^/]+)\/?$/);
  if (m) {
    const type = { portfolio: 'portfolio', blog: 'article', store: 'product', 'ai-digest/archive': 'ai_digest' }[m[1]]!;
    track('select_content', { content_type: type, content_id: m[2] });
  }
}
document.addEventListener('click', onClick, true);
document.addEventListener('auxclick', (e) => { if (e.button === 1) onClick(e); }, true);

// Forms: contact form and newsletter signup. Only the fact of the submit, never the contents.
document.addEventListener('submit', (e) => {
  const form = e.target as HTMLFormElement;
  const action = form.getAttribute('action') || '';
  if (/buttondown\.com/.test(action)) track('newsletter_signup', { location: form.dataset.trackLocation || location.pathname, transport_type: 'beacon' });
  else if (/formspree\.io/.test(action) || form.dataset.track === 'contact') track('contact_click', { contact_method: 'form', transport_type: 'beacon' });
}, true);

// Store search box: the term once the visitor stops typing.
const q = document.getElementById('st-q') as HTMLInputElement | null;
if (q) {
  let timer = 0, last = '';
  const send = () => {
    const term = q.value.trim().toLowerCase();
    if (term.length < 2 || term === last) return;
    last = term;
    track('search', { search_term: term });
  };
  q.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(send, 1200); });
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { clearTimeout(timer); send(); } });
}

// <video controls> started by the visitor (muted autoplay previews have no controls and do not count).
document.addEventListener('play', (e) => {
  const v = e.target as HTMLVideoElement;
  if (!(v instanceof HTMLVideoElement) || !v.controls || v.dataset.tracked) return;
  v.dataset.tracked = '1';
  const src = v.currentSrc || v.getAttribute('src') || v.poster || '';
  track('video_play', { video_title: v.getAttribute('aria-label') || v.title || src.split('/').pop()?.split('?')[0] || 'video' });
}, true);

// Page-level events: sent on load with consent, or right after the visitor accepts on this page.
function pageEvents(): void {
  const item = document.querySelector<HTMLElement>('[data-view-item]');
  if (item) {
    track('view_item', {
      item_id: item.dataset.viewItem,
      item_name: item.dataset.itemName,
      item_category: item.dataset.itemCategory,
    });
  }
}
if (granted()) pageEvents();
else window.addEventListener('jc:consent', (e) => { if ((e as CustomEvent).detail?.analytics) pageEvents(); }, { once: true });

// Reading depth on articles: [data-read-id] marks the article and carries its slug.
const article = document.querySelector<HTMLElement>('[data-read-id]');
if (article) {
  const id = article.dataset.readId!;
  const sent = new Set<number>();
  let maxPct = 0, visibleMs = 0, since = document.visibilityState === 'visible' ? Date.now() : 0, engaged = false;

  const seconds = () => Math.round((visibleMs + (since ? Date.now() - since : 0)) / 1000);
  const checkEngaged = () => {
    if (engaged || maxPct < 50) return;
    const s = seconds();
    if (s < 30) return;
    engaged = true;
    track('engaged_read', { content_id: id, seconds: s });
  };
  const onScroll = () => {
    const r = article.getBoundingClientRect();
    const pct = r.height > 0 ? Math.min(100, ((innerHeight - r.top) / r.height) * 100) : 0;
    if (pct > maxPct) maxPct = pct;
    for (const t of [25, 50, 75, 100]) {
      if (maxPct >= t - 0.5 && !sent.has(t)) { sent.add(t); track('article_read', { content_id: id, percent: t }); }
    }
    checkEngaged();
  };
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') since = Date.now();
    else if (since) { visibleMs += Date.now() - since; since = 0; }
  });
  const tick = window.setInterval(() => { checkEngaged(); if (engaged) clearInterval(tick); }, 1000);
  onScroll();
}
