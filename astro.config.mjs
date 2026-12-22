// Réglages du site vitrine (balisa.app), fabriqué par Astro en pages HTML complètes.
// L'application (React + Vite) est fabriquée à part, dans dist/app (voir vite.config.ts).
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://balisa.app',
  srcDir: './site',
  publicDir: './site/public',
  outDir: './dist',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Pages exclues du plan du site : 404 et pages juridiques pas encore rédigées (noindex)
  integrations: [
    sitemap({
      filter: (page) => !['/404', '/mentions-legales/', '/confidentialite/', '/cgv/'].some((c) => page.includes(c)),
    }),
  ],
})
