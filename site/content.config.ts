// Format des articles de la rubrique Ressources (fichiers Markdown dans contenu/ressources/).
// Si un champ obligatoire manque ou est mal écrit, la fabrication du site s'arrête
// avec un message qui indique le fichier et le champ : rien de cassé n'est publié.
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

export const CATEGORIES = {
  examen: "L'examen",
  reglementation: 'Réglementation',
  'choisir-son-permis': 'Choisir son permis',
  naviguer: 'Naviguer',
} as const

const ressources = defineCollection({
  // Les fichiers dont le nom commence par « _ » (comme _modele.md) sont ignorés
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './contenu/ressources' }),
  schema: z.object({
    titre: z.string().min(10).max(110),
    description: z.string().min(50).max(200),
    categorie: z.enum(Object.keys(CATEGORIES) as [keyof typeof CATEGORIES, ...(keyof typeof CATEGORIES)[]]),
    date: z.coerce.date(),
    miseAJour: z.coerce.date().optional(),
    auteur: z.string().default("L'équipe Balisa"),
    sources: z.array(z.object({ titre: z.string(), lien: z.url().optional() })).min(1),
    // Bouton vers l'app en fin d'article (ex. « /app/#/cours/fluvial/signaux-sonores »)
    lienApp: z.object({ texte: z.string(), adresse: z.string().startsWith('/app/') }).optional(),
    brouillon: z.boolean().default(false),
  }),
})

export const collections = { ressources }
