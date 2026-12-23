import { useEffect, useState } from 'react'
import { useSession } from '../compte/session'
import { supabase } from '../compte/supabase'

// Chiffres de progression de l'utilisateur connecté, calculés par Supabase
// (fonction ma_progression, voir supabase/migrations/20261208000000_progression.sql)

export type StatsTheme = {
  publiees: number // questions publiées dans le thème
  vues: number // questions déjà rencontrées
  maitrisees: number // questions dont la dernière réponse est juste
  reponses: number
  bonnes: number
  maitrise: number // en %, maîtrisées / publiées
  taux: number // en %, bonnes / réponses
}

export type ExamenPasse = { id: string; date: string; score: number; fautes: number; reussi: boolean }

export type Progression = {
  chargement: boolean
  erreur: string | null
  connecte: boolean
  themes: Map<string, StatsTheme> // clé : slug du thème
  globale: number // en %, sur toutes les questions publiées
  questionsVues: number
  examensPasses: number
  examensReussis: number
  derniersExamens: ExamenPasse[] // du plus ancien au plus récent
}

const vide: Omit<Progression, 'chargement' | 'connecte'> = {
  erreur: null,
  themes: new Map(),
  globale: 0,
  questionsVues: 0,
  examensPasses: 0,
  examensReussis: 0,
  derniersExamens: [],
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0)

type LigneProgression = {
  slug: string
  questions_publiees: number
  questions_vues: number
  questions_maitrisees: number
  nb_reponses: number
  nb_bonnes: number
}

async function charger(permisId: string): Promise<Omit<Progression, 'chargement' | 'connecte'>> {
  if (!supabase) return vide
  const [prog, derniers, passes, reussis] = await Promise.all([
    supabase.rpc('ma_progression', { p_permis: permisId }),
    supabase
      .from('examens')
      .select('id, date, score, fautes, reussi')
      .eq('permis_id', permisId)
      .order('date', { ascending: false })
      .limit(7),
    supabase.from('examens').select('id', { count: 'exact', head: true }).eq('permis_id', permisId),
    supabase
      .from('examens')
      .select('id', { count: 'exact', head: true })
      .eq('permis_id', permisId)
      .eq('reussi', true),
  ])
  const erreur = prog.error ?? derniers.error ?? passes.error ?? reussis.error
  if (erreur) throw erreur

  const themes = new Map<string, StatsTheme>()
  let publiees = 0
  let maitrisees = 0
  let vues = 0
  for (const l of (prog.data ?? []) as LigneProgression[]) {
    themes.set(l.slug, {
      publiees: l.questions_publiees,
      vues: l.questions_vues,
      maitrisees: l.questions_maitrisees,
      reponses: l.nb_reponses,
      bonnes: l.nb_bonnes,
      maitrise: pct(l.questions_maitrisees, l.questions_publiees),
      taux: pct(l.nb_bonnes, l.nb_reponses),
    })
    publiees += l.questions_publiees
    maitrisees += l.questions_maitrisees
    vues += l.questions_vues
  }

  return {
    erreur: null,
    themes,
    globale: pct(maitrisees, publiees),
    questionsVues: vues,
    examensPasses: passes.count ?? 0,
    examensReussis: reussis.count ?? 0,
    derniersExamens: ((derniers.data ?? []) as ExamenPasse[]).reverse(),
  }
}

export function useProgression(permisId: string): Progression {
  const { session, chargement: chargementSession } = useSession()
  const [etat, setEtat] = useState<Omit<Progression, 'connecte'>>({ ...vide, chargement: true })

  useEffect(() => {
    if (chargementSession) return
    if (!session) {
      setEtat({ ...vide, chargement: false })
      return
    }
    let actif = true
    setEtat((e) => ({ ...e, chargement: true }))
    charger(permisId)
      .then((r) => actif && setEtat({ ...r, chargement: false }))
      .catch(
        () =>
          actif &&
          setEtat({ ...vide, chargement: false, erreur: 'Impossible de charger votre progression. Vérifiez votre connexion.' }),
      )
    return () => {
      actif = false
    }
  }, [session, chargementSession, permisId])

  return { ...etat, connecte: Boolean(session), chargement: etat.chargement || chargementSession }
}
