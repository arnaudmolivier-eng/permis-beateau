import { useEffect, useState } from 'react'
import { useSession } from '../compte/session'
import { supabase } from '../compte/supabase'
import { BUCKET_IMAGES } from '../moteur/images'

// Accès aux données de la page d'administration.
// Les droits sont vérifiés par la base elle-même (RLS + fonction est_admin()) :
// même si quelqu'un ouvrait cette page sans être admin, il ne pourrait rien modifier.

export type Statut = 'brouillon' | 'relu' | 'publie'
export type Lettre = 'A' | 'B' | 'C' | 'D'

export const LIBELLES_STATUT: Record<Statut, string> = {
  brouillon: 'Brouillon',
  relu: 'Relu',
  publie: 'Publié',
}

export type ThemeAdmin = {
  id: string
  permis_id: string
  slug: string
  nom: string
  abreviation: string
  ordre: number
}

export type QuestionAdmin = {
  id: string
  theme_id: string
  enonce: string
  image_url: string | null
  reponse_a: string
  reponse_b: string
  reponse_c: string | null
  reponse_d: string | null
  bonne_reponse: Lettre
  explication: string | null
  source: string | null
  statut: Statut
  cree_le: string
  modifie_le: string
}

export type NouvelleQuestion = Omit<QuestionAdmin, 'id' | 'cree_le' | 'modifie_le'>

export type FicheAdmin = {
  id: string
  theme_id: string
  titre: string
  contenu: string
  astuce: string | null
  ordre: number
  statut: Statut
  cree_le: string
  modifie_le: string
}

export type NouvelleFiche = Omit<FicheAdmin, 'id' | 'cree_le' | 'modifie_le'>

export type SignalementAdmin = {
  id: string
  question_id: string
  message: string
  traite: boolean
  date: string
  question: { enonce: string; theme_id: string; source: string | null; statut: Statut } | null
}

// Les 48 questions factices de l'étape 5 (à supprimer avant le lancement)
export function estQuestionTest(q: { source: string | null; enonce: string }) {
  return q.source === 'TEST-BALISA' || q.enonce.startsWith('[TEST]')
}

function sb() {
  if (!supabase) throw new Error('Supabase non configuré')
  return supabase
}

// ---------- Droits ----------

export async function estAdmin(): Promise<boolean> {
  const { data, error } = await sb().rpc('est_admin')
  if (error) throw error
  return data === true
}

// 'inconnu' pendant la vérification
export function useEstAdmin(): boolean | 'inconnu' {
  const { session, chargement } = useSession()
  const [resultat, setResultat] = useState<{ pour: string; admin: boolean } | null>(null)
  const userId = session?.user.id ?? null
  useEffect(() => {
    if (!userId) return
    let actif = true
    estAdmin()
      .then((admin) => actif && setResultat({ pour: userId, admin }))
      .catch(() => actif && setResultat({ pour: userId, admin: false }))
    return () => {
      actif = false
    }
  }, [userId])
  if (chargement) return 'inconnu'
  if (!userId) return false
  if (resultat?.pour !== userId) return 'inconnu'
  return resultat.admin
}

// ---------- Thèmes ----------

export async function chargerThemes(): Promise<ThemeAdmin[]> {
  const { data, error } = await sb()
    .from('themes')
    .select('id, permis_id, slug, nom, abreviation, ordre')
    .order('permis_id')
    .order('ordre')
  if (error) throw error
  return data ?? []
}

// ---------- Questions ----------

// Supabase renvoie au plus 1000 lignes par appel : on lit page par page
export async function chargerQuestionsAdmin(): Promise<QuestionAdmin[]> {
  const toutes: QuestionAdmin[] = []
  const PAGE = 1000
  for (let debut = 0; ; debut += PAGE) {
    const { data, error } = await sb()
      .from('questions')
      .select('*')
      .order('cree_le', { ascending: false })
      .order('id')
      .range(debut, debut + PAGE - 1)
    if (error) throw error
    toutes.push(...(data ?? []))
    if (!data || data.length < PAGE) break
  }
  return toutes
}

export async function chargerQuestion(id: string): Promise<QuestionAdmin | null> {
  const { data, error } = await sb().from('questions').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

export async function enregistrerQuestion(q: NouvelleQuestion, id?: string): Promise<string> {
  const requete = id
    ? sb().from('questions').update(q).eq('id', id).select('id').single()
    : sb().from('questions').insert(q).select('id').single()
  const { data, error } = await requete
  if (error) throw error
  return data.id
}

export async function changerStatutQuestions(ids: string[], statut: Statut) {
  if (!ids.length) return
  const { error } = await sb().from('questions').update({ statut }).in('id', ids)
  if (error) throw error
}

export async function supprimerQuestion(id: string) {
  const { error } = await sb().from('questions').delete().eq('id', id)
  if (error) throw error
}

// Import CSV : envoi par paquets de 200 lignes
export async function importerQuestions(lignes: NouvelleQuestion[], progression?: (faites: number) => void) {
  const PAQUET = 200
  for (let i = 0; i < lignes.length; i += PAQUET) {
    const { error } = await sb()
      .from('questions')
      .insert(lignes.slice(i, i + PAQUET))
    if (error) throw error
    progression?.(Math.min(i + PAQUET, lignes.length))
  }
}

// ---------- Images des questions (bucket public « questions ») ----------

// Chemins (ex. signalisation/A1.png) de toutes les images déposées dans les dossiers demandés
export async function listerImages(dossiers: string[]): Promise<Set<string>> {
  const chemins = new Set<string>()
  for (const dossier of new Set(dossiers)) {
    for (let page = 0; ; page++) {
      const { data, error } = await sb()
        .storage.from(BUCKET_IMAGES)
        .list(dossier, { limit: 1000, offset: page * 1000 })
      if (error) throw error
      for (const f of data ?? []) if (f.id) chemins.add(dossier ? `${dossier}/${f.name}` : f.name)
      if (!data || data.length < 1000) break
    }
  }
  return chemins
}

// Dépose (ou remplace) une image dans le bucket
export async function deposerImage(chemin: string, fichier: File) {
  const { error } = await sb()
    .storage.from(BUCKET_IMAGES)
    .upload(chemin, fichier, { upsert: true, contentType: fichier.type || undefined, cacheControl: '3600' })
  if (error) throw error
}

// ---------- Fiches ----------

export async function chargerFichesAdmin(): Promise<FicheAdmin[]> {
  const { data, error } = await sb().from('fiches').select('*').order('ordre').order('cree_le')
  if (error) throw error
  return data ?? []
}

export async function chargerFiche(id: string): Promise<FicheAdmin | null> {
  const { data, error } = await sb().from('fiches').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

export async function enregistrerFiche(f: NouvelleFiche, id?: string): Promise<string> {
  const requete = id
    ? sb().from('fiches').update(f).eq('id', id).select('id').single()
    : sb().from('fiches').insert(f).select('id').single()
  const { data, error } = await requete
  if (error) throw error
  return data.id
}

export async function changerStatutFiche(id: string, statut: Statut) {
  const { error } = await sb().from('fiches').update({ statut }).eq('id', id)
  if (error) throw error
}

export async function supprimerFiche(id: string) {
  const { error } = await sb().from('fiches').delete().eq('id', id)
  if (error) throw error
}

// ---------- Signalements ----------

type LigneSignalement = Omit<SignalementAdmin, 'question'> & {
  questions: SignalementAdmin['question'] | SignalementAdmin['question'][]
}

export async function chargerSignalements(questionId?: string): Promise<SignalementAdmin[]> {
  let requete = sb()
    .from('signalements')
    .select('id, question_id, message, traite, date, questions(enonce, theme_id, source, statut)')
    .order('date', { ascending: false })
  if (questionId) requete = requete.eq('question_id', questionId)
  const { data, error } = await requete
  if (error) throw error
  return ((data ?? []) as LigneSignalement[]).map(({ questions, ...s }) => ({
    ...s,
    question: Array.isArray(questions) ? (questions[0] ?? null) : questions,
  }))
}

export async function marquerSignalement(id: string, traite: boolean) {
  const { error } = await sb().from('signalements').update({ traite }).eq('id', id)
  if (error) throw error
}

// Traduit une erreur Supabase en phrase lisible
export function messageErreur(e: unknown): string {
  const m = (e as { message?: string })?.message ?? ''
  if (/bucket not found/i.test(m))
    return "Le stockage d'images n'existe pas encore : lance d'abord le script SQL des images dans Supabase."
  if (/fetch|network/i.test(m)) return 'Pas de connexion internet. Réessaie quand le réseau revient.'
  if (/row-level security|permission denied/i.test(m))
    return "La base a refusé l'opération : ton compte n'est pas reconnu comme administrateur."
  return m ? `La base a renvoyé une erreur : ${m}` : "Une erreur s'est produite. Réessaie."
}
