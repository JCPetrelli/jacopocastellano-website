// JC-1727 — the store's data: catalog.json (hand-edited registry) joined with generated/<slug>.json
// (written by scripts/store/build_store.py from the pack sources). Used by /store/, /store/<slug>/ and llms.txt.
import catalog from './catalog.json';

type Fact = { value: string; label: string };
type Faq = { q: string; a: string };
type Clip = { src: string; bg: string };

export type LottieData = {
  type: 'lottie'; name: string; summary: string; intro: string[]; notes: string[]; inside: string[];
  formats: string[]; specs: string[]; licence: string; tags: string[]; count: number; variants: string[];
  groups: string[]; facts: Fact[]; faq: Faq[]; hero: string; heroLarge: string; card: string;
  items: { title: string; description: string; seconds: number; oneShot: boolean; group: string; media: Record<string, Clip> }[];
};
export type OrchestraData = {
  type: 'orchestra'; about: string; formats: string[]; animate: string; notes: string[]; licence: string;
  families: string[]; tech: [string, string][]; pictures: { src: string; large: string }[]; count: number; facts: Fact[]; faq: Faq[];
  hero: string; heroLarge: string; card: string;
  version: string; updated: string; history: [string, string, string][]; whatsNew: string[]; packCount: number; packPrice: number;
  items: { title: string; family: string; moving: boolean; video: string; large: string; size: string; tris: number[]; parts: number }[];
};
export type ExternalData = { type: 'external' };

export type Entry = {
  slug: string; title: string; shelf: string; price: number; gumroad: string; card: string; image: string;
  source: { type: string };
  // Optional search-result wording for the product page (<title> without the site name, meta description).
  seo?: { title?: string; description?: string };
};
export type Product = Entry & {
  division: string; shelfTitle: string; gumroadUrl: string; href: string; external: boolean; kind: string;
  data: LottieData | OrchestraData | ExternalData;
};

const generated = import.meta.glob<{ default: LottieData | OrchestraData | ExternalData }>('./generated/*.json', { eager: true });

export const shelves = catalog.shelves;
// The two parts of the store. Each has its own page, /store/<id>/; a shelf belongs to one of them.
const divisionOf = Object.fromEntries(shelves.map((s) => [s.id, s.division]));

export const featured = catalog.featured;
const shelfTitle = Object.fromEntries(shelves.map((s) => [s.id, s.title]));

export const products: Product[] = (catalog.products as Entry[]).map((p) => {
  const data = generated[`./generated/${p.slug}.json`]?.default ?? { type: 'external' as const };
  const gumroadUrl = `https://jacopocastellano.gumroad.com/l/${p.gumroad}`;
  const external = data.type === 'external';
  const kind = p.source.type === 'orchestra' ? (data.type === 'orchestra' && data.count === 1 ? '3D model' : '3D model pack') : 'Lottie animation pack';
  return { ...p, division: divisionOf[p.shelf], shelfTitle: shelfTitle[p.shelf] ?? p.shelf, gumroadUrl, href: external ? gumroadUrl : `/store/${p.slug}/`, external, kind, data };
});

export const bySlug = (slug: string) => products.find((p) => p.slug === slug);
export const price = (n: number) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;

export const divisions = catalog.divisions.map((d) => ({
  ...d, href: `/store/${d.id}/`, items: products.filter((p) => p.division === d.id),
}));
export type Division = (typeof divisions)[number];
/** Animations or models in a set of products, counting what is inside each pack. */
export const animationCount = (items: Product[]) => items.reduce((n, p) => n + (p.data.type === 'lottie' ? p.data.count : 0), 0);
