import { supabase } from '../compte/supabase'

export { cheminImageValide } from './chemin-image'

// Images des questions : la colonne image_url contient soit une adresse complète
// (https://…), soit un chemin dans le bucket Supabase public « questions »
// (ex. signalisation/A1.png). Cette fonction renvoie l'adresse à afficher.
export const BUCKET_IMAGES = 'questions'

export function urlImage(chemin: string | null | undefined): string | null {
  const c = chemin?.trim()
  if (!c) return null
  if (/^https:\/\//i.test(c)) return c
  if (!supabase) return null
  return supabase.storage.from(BUCKET_IMAGES).getPublicUrl(c.replace(/^\/+/, '')).data.publicUrl
}
