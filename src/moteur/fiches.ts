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
  statut: string
}

// apercu = vrai : l'admin teste un permis pas encore ouvert, brouillons compris
export async function chargerFiches(permisId: string, themeSlug: string, apercu = false): Promise<FicheCours[]> {
  if (!supabase) return []
  let requete = supabase
    .from('fiches')
    .select('id, titre, contenu, astuce, statut, themes!inner(slug, permis_id)')
    .eq('themes.permis_id', permisId)
    .eq('themes.slug', themeSlug)
  if (!apercu) requete = requete.eq('statut', 'publie')
  const { data, error } = await requete.order('ordre').order('cree_le')
  if (error) throw error
  return (data ?? []).map((f) => ({ id: f.id, titre: f.titre, contenu: f.contenu, astuce: f.astuce, statut: f.statut }))
}

export function useFiches(permisId: string, themeSlug: string, apercu = false, pret = true) {
  const [etat, setEtat] = useState<{ chargement: boolean; fiches: FicheCours[]; erreur: boolean }>({
    chargement: Boolean(supabase),
    fiches: [],
    erreur: false,
  })
  useEffect(() => {
    if (!pret) return
    let actif = true
    chargerFiches(permisId, themeSlug, apercu)
      .then((fiches) => actif && setEtat({ chargement: false, fiches, erreur: false }))
      .catch(() => actif && setEtat({ chargement: false, fiches: [], erreur: true }))
    return () => {
      actif = false
    }
  }, [permisId, themeSlug, apercu, pret])
  return etat
}
