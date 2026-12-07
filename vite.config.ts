import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // base './' : l'app fonctionne quel que soit le dossier où elle est publiée
  base: './',
  plugins: [react()],
})
