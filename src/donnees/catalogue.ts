import { modulesCrr } from './crr'
import { permis, themes as themesFluvial, type Permis, type Theme } from './exemple'

// Catalogue affiché dans l'app, pour tous les permis.
// Le fluvial a une simple liste de thèmes ; le CRR range ses thèmes par module.

export type Module = {
  id: string // slug, ex. 'crr-vhf'
  nom: string
  questionsExamen: number // questions tirées dans ce module à l'examen blanc
  horsExamen: boolean // vrai = jamais utilisé pour l'examen (Bonus)
  themes: Theme[]
}

const modulesParPermis: Record<string, Module[]> = {
  crr: modulesCrr,
}

export function trouverPermis(permisId: string): Permis {
  return permis.find((p) => p.id === permisId) ?? permis[0]
}

export function estPermis(id: string | undefined): id is string {
  return Boolean(id && permis.some((p) => p.id === id))
}

// Modules d'un permis (null si le permis n'est pas organisé en modules)
export function modulesDe(permisId: string): Module[] | null {
  return modulesParPermis[permisId] ?? null
}

// Tous les thèmes d'un permis, dans l'ordre
export function themesDe(permisId: string): Theme[] {
  const modules = modulesDe(permisId)
  if (modules) return modules.flatMap((m) => m.themes)
  return permisId === 'fluvial' ? themesFluvial : []
}

// Module d'un thème (null pour le fluvial)
export function moduleDuTheme(permisId: string, slug: string): Module | null {
  return modulesDe(permisId)?.find((m) => m.themes.some((t) => t.id === slug)) ?? null
}

export function nomDuTheme(slug: string): string {
  for (const p of permis) {
    const t = themesDe(p.id).find((x) => x.id === slug)
    if (t) return t.nom
  }
  return ''
}

// Adresses de l'app. Le fluvial garde ses adresses d'origine (#/examen, #/entrainement/feux).
export function lienExamen(permisId: string) {
  return permisId === 'fluvial' ? '#/examen' : `#/examen/${permisId}`
}

export function lienEntrainement(permisId: string, slug: string) {
  return permisId === 'fluvial' ? `#/entrainement/${slug}` : `#/entrainement/${permisId}/${slug}`
}

export function lienErreurs(permisId: string) {
  return permisId === 'fluvial' ? '#/entrainement/erreurs' : `#/entrainement/${permisId}/erreurs`
}
