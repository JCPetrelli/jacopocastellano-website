// One share card per page. Keys are the page path without slashes
// ("/" → "index", "/blog/foo/" → "blog/foo"); the card is served at /og/<key>.png.
// Pages that pass their own image (portfolio items, blog posts with `image:`,
// orchestra-instruments) never use these cards. A page missing here falls back
// to the neutral site card (DEFAULT_KEY).
import { getCollection } from 'astro:content';
import type { OgCard } from './ogCard';

export const DEFAULT_KEY = 'index';

const clip = (s: string | undefined, n = 110) => (s && s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export function ogKey(pathname: string): string {
  return pathname.replace(/^\/+|\/+$/g, '').replace(/\/index\.html$|\.html$/, '') || DEFAULT_KEY;
}

let cache: Promise<Map<string, OgCard>> | undefined;

export function getOgCards(): Promise<Map<string, OgCard>> {
  cache ??= (async () => {
    const cards = new Map<string, OgCard>([
      ['index', { title: 'Jacopo Castellano', section: 'Software & Video Design', subtitle: 'Senior Software Engineer & Video Designer' }],
      ['about', { title: 'About', subtitle: 'Senior Software Engineer and Video Designer based in Berlin' }],
      ['contact', { title: 'Contact', subtitle: 'Collaborations, projects, or just to say hello' }],
      ['blog', { title: 'Blog', subtitle: 'Software engineering, video design, the creative process' }],
      ['portfolio', { title: 'Portfolio', subtitle: 'Video design, software and creative projects' }],
      ['services', { title: 'Services', section: 'Websites and video', subtitle: 'Websites, SEO, audits, video editing, stage projections' }],
      ['services/it', { title: 'Servizi', section: 'Siti web e video', subtitle: 'Siti web, SEO, audit, montaggio video, proiezioni per la scena' }],
      ['store', { title: 'Store', subtitle: '3D model packs and animation packs' }],
      ['classical-music', { title: 'A videotrack for live music', section: 'Projections for classical music', subtitle: 'Video for concerts and ballet, played live with the music' }],
      ['services/musicians', { title: 'A website for your music', section: 'For musicians', subtitle: 'One page for your story, your music, your concerts and bookings' }],
      ['puppet-theatre', { title: 'Light for your stage', section: 'Projections for puppet theatre', subtitle: 'Video projections built into the set, played live during the show' }],
      ['ai-digest/archive', { title: 'AI Digest Archive', section: 'AI Digest' }],
    ]);

    const digests = (await getCollection('aiDigest')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
    cards.set('ai-digest', {
      title: 'AI Digest',
      section: 'Updated every 48 hours',
      subtitle: digests[0] ? `Latest edition: ${fmt(digests[0].data.date)}` : 'Everything you need to know about AI, in a 2-minute read',
    });
    for (const d of digests) {
      cards.set(`ai-digest/archive/${d.id}`, { title: fmt(d.data.date), section: 'AI Digest', subtitle: clip(d.data.points[0]?.headline) });
    }

    for (const post of await getCollection('blog', ({ data }) => !data.draft)) {
      cards.set(`blog/${post.id}`, { title: post.data.title, section: 'Blog', subtitle: fmt(post.data.date) });
    }
    return cards;
  })();
  return cache;
}

/** Share-image path for a page: its own card if registered, else the neutral site card. */
export async function ogImageFor(pathname: string): Promise<string> {
  const key = ogKey(pathname);
  return `/og/${(await getOgCards()).has(key) ? key : DEFAULT_KEY}.png`;
}
