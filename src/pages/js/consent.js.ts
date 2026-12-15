// /js/consent.js: the consent + GA loader for static pages outside Astro (public/metronome).
// Same source as the copy inlined in every Astro page (src/components/Consent.astro).
import consentJs from '../../scripts/consent.js?raw';

export const GET = () =>
  new Response(consentJs, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
