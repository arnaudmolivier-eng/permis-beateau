import { createClient } from '@supabase/supabase-js'
import { SUPABASE_CLE_PUBLIQUE, SUPABASE_URL } from './config'

// Connexion à Supabase avec l'adresse du projet et la clé PUBLIQUE.
// La sécurité ne repose pas sur cette clé mais sur les règles RLS de la base.
const url = (import.meta.env.VITE_SUPABASE_URL || SUPABASE_URL).trim()
const clePublique = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || SUPABASE_CLE_PUBLIQUE).trim()

// null tant que les réglages ne sont pas remplis : l'app reste utilisable sans compte
export const supabase =
  url && clePublique
    ? createClient(url, clePublique, {
        auth: {
          // « PKCE » : le lien de l'email renvoie un code à usage unique dans l'adresse,
          // compatible avec notre navigation par # (#/cours, #/progres…)
          flowType: 'pkce',
          detectSessionInUrl: true,
          persistSession: true, // on reste connecté d'une visite à l'autre
          autoRefreshToken: true,
        },
      })
    : null

// Adresse où l'email renvoie l'utilisateur : la page actuelle, sans le # ni les paramètres.
// Elle doit figurer dans Supabase > Authentication > URL Configuration > Redirect URLs.
export function adresseDeRetour() {
  return window.location.origin + window.location.pathname
}
