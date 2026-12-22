import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // base './' : l'app fonctionne quel que soit le dossier où elle est publiée
  base: './',
  plugins: [react()],
  // L'app est publiée sur balisa.app/app/ ; le site vitrine occupe la racine (voir astro.config.mjs)
  build: { outDir: 'dist/app' },
})
