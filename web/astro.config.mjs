// Statische Seite für Hostpoint. Die Adresse kommt aus der Umgebung (Test- oder echte Domain).
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://retroaarberg.ch',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/api/') })],
});
