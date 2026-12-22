// Flux RSS des articles : balisa.app/rss.xml
import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { SITE } from '../donnees'
import { articlesPublies } from '../ressources'

export async function GET(context: APIContext) {
  const articles = (await articlesPublies()).filter((a) => !a.data.brouillon)
  return rss({
    title: 'Ressources Balisa — Prépa permis bateau',
    description: SITE.description,
    site: context.site ?? SITE.adresse,
    customData: '<language>fr-FR</language>',
    items: articles.map((a) => ({
      title: a.data.titre,
      description: a.data.description,
      pubDate: a.data.date,
      link: `/ressources/${a.id}/`,
      author: a.data.auteur,
    })),
  })
}
