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
| La page d'accueil | `site/pages/index.astro` |
| La page du permis fluvial | `site/pages/permis-bateau-fluvial.astro` |
| Les pages CRR et côtier (« bientôt ») | `site/pages/crr.astro`, `site/pages/permis-bateau-cotier.astro` |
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

## Fichiers pour Google et les IA (GEO)

Générés à chaque publication : `sitemap-index.xml` (plan du site), `robots.txt` (autorise aussi
les robots des IA), données schema.org dans chaque page (Organisation, Site, FAQ, fil d'Ariane).
À venir à l'étape suivante : rubrique Ressources, `llms.txt` et flux RSS.

## Tester sur l'ordinateur

- `npm run dev:site` : le site seul, sur http://localhost:4321
- `npm run dev` : l'app seule, sur http://localhost:5173 (comme avant)
