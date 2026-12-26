// Real lastmod dates for the sitemap (JC-2250). scripts/indexnow.py submits the pages whose lastmod is recent,
// so a build-time date on every page would submit the whole site on each deploy.
// Dates come from the content: `lastmod`, else `date`. Pages with no known date (about, store...) get none.
import { readdirSync, readFileSync } from 'node:fs';

const CONTENT = new URL('../src/content/', import.meta.url);

const frontmatterDay = (text) => {
  const head = text.split(/^---\s*$/m)[1] ?? '';
  const day = (key) => head.match(new RegExp(`^${key}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
  if (/^draft:\s*true/m.test(head)) return undefined;
  return day('lastmod') ?? day('date');
};
const jsonDay = (text) => {
  const data = JSON.parse(text);
  return (data.lastmod ?? data.date)?.slice(0, 10);
};

/** Map of pathname -> YYYY-MM-DD. */
export function lastmodByPath() {
  const dates = new Map();
  const add = (folder, ext, prefix, dayOf, indexes) => {
    let newest = '';
    for (const file of readdirSync(new URL(`${folder}/`, CONTENT)).filter((f) => f.endsWith(ext))) {
      const day = dayOf(readFileSync(new URL(`${folder}/${file}`, CONTENT), 'utf8'));
      if (!day) continue;
      dates.set(`${prefix}${file.slice(0, -ext.length)}/`, day);
      if (day > newest) newest = day;
    }
    // The list pages change when their newest entry does.
    if (newest) for (const path of indexes) if (newest > (dates.get(path) ?? '')) dates.set(path, newest);
  };
  add('blog', '.md', '/blog/', frontmatterDay, ['/blog/', '/']);
  add('portfolio', '.md', '/portfolio/', frontmatterDay, ['/portfolio/']);
  add('ai-digest', '.json', '/ai-digest/archive/', jsonDay, ['/ai-digest/', '/ai-digest/archive/']);
  return dates;
}
