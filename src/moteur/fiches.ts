import { useEffect, useState } from 'react'
import { supabase } from '../compte/supabase'

// Fiches de cours rédigées dans la page d'administration (table « fiches »).
// Seules les fiches au statut « publie » sont renvoyées par la base (RLS) ;
// on filtre aussi ici pour que l'admin voie l'app comme un utilisateur.
export type FicheCours = {
  id: string
  titre: string
  contenu: string
  astuce: string | null
}

export async function chargerFiches(permisId: string, themeSlug: string): Promise<FicheCours[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('fiches')
    .select('id, titre, contenu, astuce, themes!inner(slug, permis_id)')
    .eq('statut', 'publie')
    .eq('themes.permis_id', permisId)
    .eq('themes.slug', themeSlug)
    .order('ordre')
    .order('cree_le')
  if (error) throw error
  return (data ?? []).map((f) => ({ id: f.id, titre: f.titre, contenu: f.contenu, astuce: f.astuce }))
}

export function useFiches(permisId: string, themeSlug: string) {
  const [etat, setEtat] = useState<{ chargement: boolean; fiches: FicheCours[]; erreur: boolean }>({
    chargement: Boolean(supabase),
    fiches: [],
    erreur: false,
  })
  useEffect(() => {
    let actif = true
    chargerFiches(permisId, themeSlug)
      .then((fiches) => actif && setEtat({ chargement: false, fiches, erreur: false }))
      .catch(() => actif && setEtat({ chargement: false, fiches: [], erreur: true }))
    return () => {
      actif = false
    }
  }, [permisId, themeSlug])
  return etat
}
