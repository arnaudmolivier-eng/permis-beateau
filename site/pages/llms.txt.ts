// llms.txt : résumé du site pour les IA (ChatGPT, Claude, Perplexity…), au format https://llmstxt.org
import { CATEGORIES } from '../content.config'
import { FAQ, PACKS, PERMIS, SITE } from '../donnees'
import { articlesPublies } from '../ressources'

export async function GET() {
  const articles = (await articlesPublies()).filter((a) => !a.data.brouillon)
  const lignes = [
    `# ${SITE.nom}`,
    '',
    `> ${SITE.description}`,
    '',
    "Balisa est indépendante : ce n'est pas un service officiel et elle ne remplace pas un établissement de formation agréé. Toutes les questions et fiches sont rédigées pour Balisa et citent leur source réglementaire.",
    '',
    '## Permis et CRR',
    '',
    ...PERMIS.map(
      (p) => `- [${p.nom}](${SITE.adresse}${p.page}): ${p.sousTitre}${p.disponible ? '' : ' (en préparation)'}`,
    ),
    '',
    "## Offres (ouverture prochaine, tarifs communiqués à l'ouverture)",
    '',
    ...PACKS.map((p) => `- ${p.nom} (${p.examens}): ${p.points.join(' ; ')}`),
    '',
    '## Pages clés',
    '',
    `- [Accueil](${SITE.adresse}/): présentation de Balisa`,
    `- [Questions fréquentes](${SITE.adresse}/faq/): ${FAQ.length} questions-réponses sur l'examen et Balisa`,
    `- [À propos](${SITE.adresse}/a-propos/): méthode et sources`,
    `- [Offres](${SITE.adresse}/offres/): les trois packs et la liste d'attente`,
  ]
  if (articles.length > 0) {
    lignes.push('', '## Ressources', '')
    for (const a of articles) {
      lignes.push(`- [${a.data.titre}](${SITE.adresse}/ressources/${a.id}/): ${CATEGORIES[a.data.categorie]}. ${a.data.description}`)
    }
  }
  return new Response(lignes.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
