import { supabase } from '../compte/supabase'
import { urlImage } from './images'

// Une question telle que l'app l'utilise (venant de la table « questions »)
export type Lettre = 'A' | 'B' | 'C' | 'D'

export type Question = {
  id: string
  themeSlug: string
  enonce: string
  imageUrl: string | null
  reponses: { lettre: Lettre; texte: string }[] // 2 à 4 réponses
  bonneReponse: Lettre
  explication: string | null
}

type LigneQuestion = {
  id: string
  enonce: string
  image_url: string | null
  reponse_a: string
  reponse_b: string
  reponse_c: string | null
  reponse_d: string | null
  bonne_reponse: Lettre
  explication: string | null
  themes?: { slug: string } | { slug: string }[] | null
}

const COLONNES = 'id, enonce, image_url, reponse_a, reponse_b, reponse_c, reponse_d, bonne_reponse, explication'

function versQuestion(l: LigneQuestion): Question {
  const theme = Array.isArray(l.themes) ? l.themes[0] : l.themes
  const textes: [Lettre, string | null][] = [
    ['A', l.reponse_a],
    ['B', l.reponse_b],
    ['C', l.reponse_c],
    ['D', l.reponse_d],
  ]
  return {
    id: l.id,
    themeSlug: theme?.slug ?? '',
    enonce: l.enonce,
    imageUrl: urlImage(l.image_url),
    reponses: textes
      .filter((r): r is [Lettre, string] => Boolean(r[1]?.trim()))
      .map(([lettre, texte]) => ({ lettre, texte })),
    bonneReponse: l.bonne_reponse,
    explication: l.explication,
  }
}

function exigerSupabase() {
  if (!supabase) throw new Error('Supabase non configuré')
  return supabase
}

// Toutes les questions publiées d'un permis (ou d'un thème).
// La sécurité par ligne ne renvoie que les questions au statut « publie »
// (sauf pour l'admin : on filtre donc aussi ici).
// apercu = vrai : l'admin teste un permis pas encore ouvert, brouillons compris.
export async function chargerQuestions(permisId: string, themeSlug?: string, apercu = false): Promise<Question[]> {
  const sb = exigerSupabase()
  const resultat: Question[] = []
  const PAGE = 1000 // Supabase renvoie au plus 1000 lignes par appel
  for (let debut = 0; ; debut += PAGE) {
    let requete = sb
      .from('questions')
      .select(`${COLONNES}, themes!inner(slug, permis_id)`)
      .eq('themes.permis_id', permisId)
    if (!apercu) requete = requete.eq('statut', 'publie')
    if (themeSlug) requete = requete.eq('themes.slug', themeSlug)
    const { data, error } = await requete.order('id').range(debut, debut + PAGE - 1)
    if (error) throw error
    resultat.push(...((data ?? []) as LigneQuestion[]).map((l) => versQuestion(l)))
    if (!data || data.length < PAGE) break
  }
  return resultat
}

// Questions ratées (dernière réponse fausse) de l'utilisateur connecté
export async function chargerErreurs(permisId: string, themeSlug?: string): Promise<Question[]> {
  const sb = exigerSupabase()
  // La fonction renvoie des lignes de « questions » : on y joint le slug du thème
  const { data, error } = await sb
    .rpc('mes_erreurs', { p_permis: permisId, p_theme: themeSlug ?? null })
    .select(`${COLONNES}, themes(slug)`)
  if (error) throw error
  return ((data ?? []) as LigneQuestion[]).map((l) => versQuestion(l))
}

// Mélange (algorithme de Fisher-Yates)
export function melanger<T>(liste: T[]): T[] {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

// Tirage d'un examen blanc : on pioche à tour de rôle dans chaque thème
// pour que tous les thèmes soient représentés, puis on mélange l'ordre.
export function tirerExamen(questions: Question[], nombre: number): Question[] {
  const parTheme = new Map<string, Question[]>()
  for (const q of melanger(questions)) {
    parTheme.set(q.themeSlug, [...(parTheme.get(q.themeSlug) ?? []), q])
  }
  const files = melanger([...parTheme.values()])
  const tirage: Question[] = []
  while (tirage.length < nombre && files.some((f) => f.length)) {
    for (const f of files) {
      const q = f.shift()
      if (q && tirage.length < nombre) tirage.push(q)
    }
  }
  return melanger(tirage)
}

// Tirage d'un examen blanc par module (CRR : 6 + 8 + 10 questions).
// Dans chaque module, on pioche à tour de rôle dans ses thèmes, puis on mélange.
// Les modules « hors examen » (Bonus) ne sont jamais utilisés.
export type ModuleExamen = { nom: string; questionsExamen: number; horsExamen: boolean; themes: { id: string }[] }

export function manquesParModule(questions: Question[], modules: ModuleExamen[]) {
  return modules
    .filter((m) => !m.horsExamen && m.questionsExamen > 0)
    .map((m) => {
      const slugs = new Set(m.themes.map((t) => t.id))
      const disponibles = questions.filter((q) => slugs.has(q.themeSlug)).length
      return { module: m, disponibles, manque: Math.max(0, m.questionsExamen - disponibles) }
    })
}

export function tirerExamenParModule(questions: Question[], modules: ModuleExamen[]): Question[] {
  const tirage = modules
    .filter((m) => !m.horsExamen && m.questionsExamen > 0)
    .flatMap((m) => {
      const slugs = new Set(m.themes.map((t) => t.id))
      return tirerExamen(
        questions.filter((q) => slugs.has(q.themeSlug)),
        m.questionsExamen,
      )
    })
  return melanger(tirage)
}
