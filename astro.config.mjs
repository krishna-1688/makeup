// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://TODO_DOMAIN',
  integrations: [sitemap()],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  image: { layout: 'constrained' },
  build: { inlineStylesheets: 'auto' },
});
