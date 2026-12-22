// Outils communs aux pages de la rubrique Ressources
import { getCollection, type CollectionEntry } from 'astro:content'

export type Article = CollectionEntry<'ressources'>

// Les brouillons sont visibles sur l'ordinateur (npm run dev:site) et dans les versions
// de test Cloudflare des PR, jamais sur balisa.app.
const branche = process.env.WORKERS_CI_BRANCH
export const AFFICHER_BROUILLONS = import.meta.env.DEV || Boolean(branche && branche !== 'main')

export async function articlesPublies(): Promise<Article[]> {
  const tous = await getCollection('ressources', (a) => AFFICHER_BROUILLONS || !a.data.brouillon)
  return tous.sort((a, b) => dateAffichee(b).getTime() - dateAffichee(a).getTime())
}

export function dateAffichee(a: Article): Date {
  return a.data.miseAJour ?? a.data.date
}

export function formaterDate(d: Date): string {
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' })
}

// Durée de lecture estimée : 200 mots par minute
export function dureeLecture(a: Article): number {
  const mots = (a.body ?? '').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(mots / 200))
}
