// @ts-check
/**
 * LATPrep — Astro configuration.
 *
 * ── Hosting architecture (GitHub → Netlify | Cloudflare → Supabase) ──
 * The site is a fully STATIC build (`output: 'static'`). There are no Astro
 * API routes or server-only features: every dynamic behaviour (auth, quizzes,
 * admin CRUD) runs in the browser against Supabase, which is provider-neutral.
 *
 * Consequence: the SAME `dist/` output deploys unchanged to BOTH Netlify and
 * Cloudflare Pages, with no adapter, no server runtime and no platform lock-in.
 * If a server runtime is ever genuinely required, add the matching adapter
 * (`@astrojs/netlify` or `@astrojs/cloudflare`) behind a conditional and keep
 * this default static path otherwise.
 */
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Public site URL — canonical URLs, sitemap and structured data.
// Set PUBLIC_SITE_URL in the hosting provider's env vars; falls back for local dev.
const SITE = process.env.PUBLIC_SITE_URL || 'https://latprep.pk';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // Static output → identical artifact for Netlify and Cloudflare Pages.
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    // Emits /path/index.html — handled natively by both hosts.
    format: 'directory',
  },
  integrations: [
    react(),
    sitemap({
      // Keep private surfaces out of the sitemap.
      filter: (page) =>
        !page.includes('/admin') && !page.includes('/dashboard') && !page.includes('/login') && !page.includes('/register'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  prefetch: {
    prefetchAll: true,
  },
});
