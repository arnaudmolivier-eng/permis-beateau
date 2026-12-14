import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

// Thèmes « marqués comme révisés ».
// Sans compte : gardés sur le téléphone. Avec un compte : table themes_revises de Supabase.
const CLE_LOCALE = 'balisa-themes-revises'

export function lireLocal(): string[] {
  try {
    const valeur = JSON.parse(localStorage.getItem(CLE_LOCALE) ?? '[]')
    return Array.isArray(valeur) ? valeur.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function ecrireLocal(slugs: string[]) {
  try {
    if (slugs.length) localStorage.setItem(CLE_LOCALE, JSON.stringify(slugs))
    else localStorage.removeItem(CLE_LOCALE)
  } catch {
    // stockage indisponible : l'état reste valable jusqu'à la fermeture de l'écran
  }
}

// Correspondance « slug » (ex. 'feux') → identifiant du thème dans la base
// (permisId vide : tous les permis, les slugs étant uniques d'un permis à l'autre)
async function idsDesThemes(permisId?: string): Promise<Map<string, string>> {
  if (!supabase) return new Map()
  let requete = supabase.from('themes').select('id, slug')
  if (permisId) requete = requete.eq('permis_id', permisId)
  const { data, error } = await requete
  if (error) throw error
  return new Map((data ?? []).map((t: { id: string; slug: string }) => [t.slug, t.id]))
}

// Liste des thèmes révisés du compte connecté, pour un permis
export async function chargerRevises(permisId: string): Promise<string[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('themes_revises')
    .select('themes!inner(slug, permis_id)')
    .eq('themes.permis_id', permisId)
  if (error) throw error
  return (data ?? []).flatMap((ligne: { themes: { slug: string } | { slug: string }[] }) =>
    Array.isArray(ligne.themes) ? ligne.themes.map((t) => t.slug) : [ligne.themes.slug],
  )
}

// Marque ou démarque un thème comme révisé sur le compte
export async function enregistrerRevise(session: Session, permisId: string, slug: string, revise: boolean) {
  if (!supabase) return
  const themeId = (await idsDesThemes(permisId)).get(slug)
  if (!themeId) throw new Error(`Thème introuvable dans la base : ${slug}`)
  const { error } = revise
    ? await supabase
        .from('themes_revises')
        .upsert({ user_id: session.user.id, theme_id: themeId }, { onConflict: 'user_id,theme_id', ignoreDuplicates: true })
    : await supabase.from('themes_revises').delete().eq('user_id', session.user.id).eq('theme_id', themeId)
  if (error) throw error
}

// À la connexion : les thèmes révisés avant d'avoir un compte sont copiés sur le compte,
// puis effacés du téléphone (le compte devient la référence).
export async function transfererVersCompte(session: Session, permisId?: string) {
  if (!supabase) return
  const locaux = lireLocal()
  if (!locaux.length) return
  const ids = await idsDesThemes(permisId)
  const lignes = locaux
    .map((slug) => ids.get(slug))
    .filter((id): id is string => Boolean(id))
    .map((themeId) => ({ user_id: session.user.id, theme_id: themeId }))
  if (lignes.length) {
    const { error } = await supabase
      .from('themes_revises')
      .upsert(lignes, { onConflict: 'user_id,theme_id', ignoreDuplicates: true })
    if (error) throw error
  }
  ecrireLocal([])
}
