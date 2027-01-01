import { defineConfig } from 'astro/config';

// On Vercel this resolves to the production domain. For a custom domain, set SITE_URL.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL ?? (vercel ? `https://${vercel}` : 'http://localhost:4321'),
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
});
