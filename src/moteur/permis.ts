import { useEffect, useState, useSyncExternalStore } from 'react'
import { useEstAdmin } from '../compte/admin'
import { supabase } from '../compte/supabase'
import { themesDe, trouverPermis } from '../donnees/catalogue'
import { permis as listePermis, type Permis } from '../donnees/exemple'

// Le permis choisi sur l'Accueil (Fluvial, CRR…), ses règles d'examen lues dans
// la table « permis » et le mode « aperçu » réservé à l'administrateur.

// ---------- Règles et case « actif » enregistrées dans Supabase ----------

type LignePermis = {
  id: string
  actif?: boolean
  nb_questions_examen?: number | null
  fautes_max?: number | null
  secondes_par_question?: number | null
}

let memoire: Promise<Map<string, LignePermis>> | null = null

// « * » : l'app fonctionne même si une colonne récente n'existe pas encore dans la base
export function chargerPermisBase(forcer = false): Promise<Map<string, LignePermis>> {
  if (!supabase) return Promise.resolve(new Map())
  if (!memoire || forcer) {
    const sb = supabase
    memoire = (async () => {
      const { data, error } = await sb.from('permis').select('*')
      if (error) throw error
      return new Map(((data ?? []) as LignePermis[]).map((l) => [l.id, l]))
    })().catch(() => {
      memoire = null
      return new Map<string, LignePermis>()
    })
  }
  return memoire
}

// Le permis tel que l'app l'utilise : catalogue + valeurs de la base (prioritaires)
export function fusionner(p: Permis, ligne?: LignePermis): Permis {
  if (!ligne) return p
  return {
    ...p,
    actif: p.actif || ligne.actif === true,
    nbQuestionsExamen: ligne.nb_questions_examen ?? p.nbQuestionsExamen,
    fautesMax: ligne.fautes_max !== undefined ? ligne.fautes_max : p.fautesMax,
    secondesParQuestion:
      ligne.secondes_par_question !== undefined ? ligne.secondes_par_question : p.secondesParQuestion,
  }
}

export async function chargerPermis(permisId: string): Promise<Permis> {
  const base = await chargerPermisBase()
  return fusionner(trouverPermis(permisId), base.get(permisId))
}

function usePermisBase(): Map<string, LignePermis> | null {
  const [base, setBase] = useState<Map<string, LignePermis> | null>(null)
  useEffect(() => {
    let actif = true
    chargerPermisBase().then((b) => actif && setBase(b))
    return () => {
      actif = false
    }
  }, [])
  return base
}

// ---------- Permis choisi (mémorisé sur le téléphone) ----------

const CLE_LOCALE = 'balisa-permis'
const abonnes = new Set<() => void>()

function lireChoix(): string {
  try {
    return localStorage.getItem(CLE_LOCALE) ?? 'fluvial'
  } catch {
    return 'fluvial'
  }
}

export function choisirPermis(id: string) {
  if (lireChoix() === id) return
  try {
    localStorage.setItem(CLE_LOCALE, id)
  } catch {
    // stockage indisponible : le choix vaut jusqu'à la fermeture de l'app
  }
  abonnes.forEach((f) => f())
}

function sAbonner(f: () => void) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

export type EtatPermis = {
  permis: Permis // le permis choisi, avec ses règles
  liste: Permis[] // tous les permis, avec leurs règles
  accessible: (id: string) => boolean // ouvert au public, ou aperçu admin
  apercu: (id: string) => boolean // vrai = admin qui voit un permis pas encore ouvert
}

// Un permis non ouvert au public est visible par l'admin s'il a déjà des thèmes (aperçu)
export function usePermis(): EtatPermis {
  const choix = useSyncExternalStore(sAbonner, lireChoix, () => 'fluvial')
  const base = usePermisBase()
  const admin = useEstAdmin() === true
  const liste = listePermis.map((p) => fusionner(p, base?.get(p.id)))
  const ouvert = (id: string) => liste.find((p) => p.id === id)?.actif === true
  const apercu = (id: string) => admin && !ouvert(id) && themesDe(id).length > 0
  const accessible = (id: string) => ouvert(id) || apercu(id)
  const permis = (accessible(choix) && liste.find((p) => p.id === choix)) || liste[0]
  return { permis, liste, accessible, apercu }
}

// Aperçu pour un permis précis (écrans qui reçoivent le permis dans l'adresse).
// Ouvrir un écran d'un permis (cours, examen…) le sélectionne aussi sur l'Accueil et Progrès.
export function useApercu(permisId: string): { pret: boolean; apercu: boolean; accessible: boolean } {
  const base = usePermisBase()
  const admin = useEstAdmin()
  const statique = trouverPermis(permisId)
  const p = fusionner(statique, base?.get(permisId))
  const apercu = !statique.actif && admin === true && !p.actif && themesDe(permisId).length > 0
  const etat = statique.actif
    ? { pret: true, apercu: false, accessible: true } // fluvial : rien à attendre
    : { pret: (base !== null || !supabase) && admin !== 'inconnu', apercu, accessible: p.actif || apercu }
  useEffect(() => {
    if (etat.pret && etat.accessible) choisirPermis(statique.id)
  }, [etat.pret, etat.accessible, statique.id])
  return etat
}
