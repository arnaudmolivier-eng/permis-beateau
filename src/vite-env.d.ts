/// <reference types="vite/client" />

// Réglages lus au démarrage de l'app (fichier .env.local en local,
// variables d'environnement de Cloudflare Pages une fois en ligne)
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
