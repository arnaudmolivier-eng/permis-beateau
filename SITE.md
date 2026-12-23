# Le site vitrine Balisa (balisa.app)

balisa.app affiche maintenant un **site de présentation** ; l'application est sur **balisa.app/app/**.
Les deux vivent dans le même dépôt et sont publiés ensemble par Cloudflare, à chaque fusion dans `main`.

Analogie : le site est la vitrine du magasin, l'app est l'atelier derrière. Même adresse, deux pièces.

## Qui fabrique quoi

| Partie | Outil | Dossier du code | Publié dans |
| --- | --- | --- | --- |
| Site vitrine | Astro (pages HTML complètes, lisibles par Google et les IA) | `site/` | `dist/` → balisa.app/ |
| Application | React + Vite (inchangée) | `src/` | `dist/app/` → balisa.app/app/ |

La commande `npm run build` fabrique d'abord le site, puis l'app. Aucun compte Astro n'est
nécessaire : c'est un outil gratuit installé avec le code, comme Vite.

## Modifier un texte du site

| Je veux changer… | Fichier |
| --- | --- |
| Les questions fréquentes, la liste des permis, la description de Balisa | `site/donnees.ts` |
| Les trois offres, la société éditrice (nom, adresse, contact) | `site/donnees.ts` (`PACKS`, `EDITEUR`) |
| La page des offres et le formulaire de la liste d'attente | `site/pages/offres.astro`, `site/composants/ListeAttente.astro` (guide : `supabase/LISTE-ATTENTE.md`) |
| La page d'accueil | `site/pages/index.astro` |
| La page du permis fluvial | `site/pages/permis-bateau-fluvial.astro` |
| Les pages CRR et côtier (« en préparation ») | `site/pages/crr.astro`, `site/pages/permis-bateau-cotier.astro` |
| L'en-tête (menu Permis) et le pied de page | `site/composants/EnTete.astro`, `site/composants/PiedDePage.astro` |
| Les couleurs et la mise en forme | `site/styles/site.css` |
| Les pages juridiques (étape 9) | `site/pages/mentions-legales.astro`, `confidentialite.astro`, `cgv.astro` |

Sur GitHub, ouvre le fichier, clique sur le crayon, modifie le texte entre les balises, puis
« Commit changes » sur une nouvelle branche et ouvre une PR : Cloudflare publie une version de test.

## Anciennes adresses

- `balisa.app/#/cours…` (anciens liens de l'app) renvoie tout seul vers `balisa.app/app/#/cours…`.
- L'app déjà installée sur un téléphone s'ouvre directement sur l'app.
- Les liens de connexion reçus par email fonctionnent toujours.
- Les progrès enregistrés sans compte sont conservés : ils sont liés à l'adresse balisa.app, pas au dossier /app/.

## Publier un article dans Ressources

Les articles sont des fichiers Markdown (texte simple avec `##` pour les intertitres) dans
`contenu/ressources/`. Le nom du fichier devient l'adresse : `passer-une-ecluse.md` →
balisa.app/ressources/passer-une-ecluse/.

1. Sur GitHub, ouvre `contenu/ressources/_modele.md` et copie tout son contenu.
2. Dans le dossier `contenu/ressources/`, clique sur **Add file > Create new file**, nomme-le
   (minuscules, tirets, sans accents, terminé par `.md`) et colle le modèle.
3. Remplis l'en-tête (entre les deux lignes `---`) et écris le texte. Laisse `brouillon: true`.
4. **Commit changes** > nouvelle branche > **Propose changes** > **Create pull request**.
5. Cloudflare publie une version de test (1 à 2 minutes) : l'article y est visible, avec un
   bandeau « Brouillon ». Relis-le sur ton téléphone.
6. Quand il est prêt : modifie le fichier dans la même PR, passe `brouillon: false`, puis fusionne.

Si un champ obligatoire manque (titre, description, catégorie, date, au moins une source), la
fabrication s'arrête et Cloudflare affiche le nom du fichier et du champ en cause : rien de cassé
n'est publié. Le lien « Ressources » apparaît dans le menu dès le premier article publié.

Règles d'écriture pour être cité par les IA : le titre est la question que les gens posent, la
réponse tient dans le premier paragraphe, chaque règle cite sa source, aucune règle inventée.

## Fichiers pour Google et les IA (GEO)

Générés à chaque publication, sans rien faire :

| Fichier | Rôle |
| --- | --- |
| `sitemap-index.xml` | Plan du site pour Google |
| `robots.txt` | Autorise les moteurs et les robots des IA (GPTBot, ClaudeBot, PerplexityBot…) |
| `llms.txt` | Résumé de Balisa et liste des pages clés et des articles, pour les IA |
| `rss.xml` | Flux des articles publiés |
| Données schema.org | Dans chaque page : Organisation, Site, FAQ, Article, fil d'Ariane |

## Tester sur l'ordinateur

- `npm run dev:site` : le site seul, sur http://localhost:4321
- `npm run dev` : l'app seule, sur http://localhost:5173 (comme avant)
