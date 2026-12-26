// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { lastmodByPath } from './scripts/lastmod.mjs';

const lastmod = lastmodByPath();

// https://astro.build/config
export default defineConfig({
  site: 'https://jacopocastellano.com',
  integrations: [sitemap({
    serialize(item) {
      item.lastmod = lastmod.get(new URL(item.url).pathname);
      return item;
    },
  })],
  // JC-1727: the Orchestra Instruments page moved into the store.
  redirects: {
    '/orchestra-instruments': '/store/orchestra-instruments/',
  },
  build: {
    // Generate clean URLs without .html extension
    format: 'directory',
  },
});
