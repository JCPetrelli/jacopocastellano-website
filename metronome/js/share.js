// Share sheet: social networks, messengers, e-mail, copy link, and the device's own share menu.
import { styleLink } from './themes.js';

const BASE = 'https://jacopocastellano.com/metronome/';
const pageUrl = () => styleLink(BASE, document.documentElement.dataset.theme);   // the style on screen
const TITLE = 'Da Metronome';
const TEXT = 'A free metronome for musicians: 20 sounds, 20 styles, accents, subdivisions and a tempo trainer.';
const IMAGE = 'https://jacopocastellano.com/metronome/og.png';

const e = encodeURIComponent;

export const targets = (URL_) => [
  { id: 'whatsapp', name: 'WhatsApp', href: `https://wa.me/?text=${e(`${TEXT} ${URL_}`)}` },
  { id: 'telegram', name: 'Telegram', href: `https://t.me/share/url?url=${e(URL_)}&text=${e(TEXT)}` },
  { id: 'facebook', name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${e(URL_)}` },
  { id: 'x', name: 'X', href: `https://x.com/intent/post?text=${e(TEXT)}&url=${e(URL_)}` },
  { id: 'bluesky', name: 'Bluesky', href: `https://bsky.app/intent/compose?text=${e(`${TEXT} ${URL_}`)}` },
  { id: 'threads', name: 'Threads', href: `https://www.threads.net/intent/post?text=${e(`${TEXT} ${URL_}`)}` },
  { id: 'linkedin', name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(URL_)}` },
  { id: 'reddit', name: 'Reddit', href: `https://www.reddit.com/submit?url=${e(URL_)}&title=${e(`${TITLE}: ${TEXT}`)}` },
  { id: 'pinterest', name: 'Pinterest', href: `https://www.pinterest.com/pin/create/button/?url=${e(URL_)}&media=${e(IMAGE)}&description=${e(`${TITLE}. ${TEXT}`)}` },
  { id: 'email', name: 'E-mail', href: `mailto:?subject=${e(TITLE)}&body=${e(`${TEXT}\n\n${URL_}`)}` },
  { id: 'sms', name: 'Text message', href: `sms:?&body=${e(`${TEXT} ${URL_}`)}` },
];

// consent-gated (see /js/consent.js): without a yes to Analytics nothing is sent
const track = (method) => { if (typeof window.jcTrack === 'function') window.jcTrack('share', { method, content_type: 'page', item_id: 'metronome' }); };

export function initShare() {
  const dlg = document.getElementById('shareDialog');
  const list = dlg.querySelector('.share-list');
  const copyBtn = dlg.querySelector('.share-copy');
  const native = dlg.querySelector('.share-native');
  const touch = matchMedia('(pointer: coarse)').matches;
  // filled each time the sheet opens, so every link points at the style on screen
  const fill = () => {
    const url = pageUrl();
    dlg.querySelector('.share-url').textContent = url.replace('https://', '');
    list.replaceChildren();
    targets(url).filter((t) => touch || t.id !== 'sms').forEach((t) => {
      const a = document.createElement('a');
      a.href = t.href;
      a.textContent = t.name;
      a.className = 'share-item';
      if (!/^(mailto|sms):/.test(t.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.addEventListener('click', () => track(t.id));
      list.appendChild(a);
    });
  };

  const canNative = typeof navigator.share === 'function';
  native.hidden = !canNative;
  native.addEventListener('click', async () => {
    try { await navigator.share({ title: TITLE, text: TEXT, url: pageUrl() }); track('native'); dlg.close(); } catch { /* cancelled */ }
  });

  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pageUrl()); }
    catch {
      const r = document.createRange(); r.selectNodeContents(dlg.querySelector('.share-url'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand('copy');
    }
    track('copy');
    copyBtn.textContent = 'Copied';
    setTimeout(() => { copyBtn.textContent = 'Copy link'; }, 1600);
  });

  document.getElementById('shareBtn').addEventListener('click', async () => {
    // Phones and tablets: straight to the system share sheet (Messages, WhatsApp, AirDrop, Instagram...).
    if (canNative && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: TITLE, text: TEXT, url: pageUrl() }); track('native'); return; }
      catch (err) { if (err && err.name === 'AbortError') return; }
    }
    fill();
    dlg.showModal();
    copyBtn.focus({ focusVisible: false });
  });
  dlg.querySelector('.share-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); });
}
