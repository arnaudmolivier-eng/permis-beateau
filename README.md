# Balisa — Prépa permis bateau

Web app (PWA) pour préparer l'examen théorique du permis bateau.
La référence du projet est le fichier [CLAUDE.md](CLAUDE.md).

## Lancer l'app sur son ordinateur

1. Installer [Node.js](https://nodejs.org) (version 22 ou plus).
2. Dans un terminal, à la racine du projet :
   ```
   npm install
   npm run dev
   ```
3. Ouvrir l'adresse affichée (par défaut http://localhost:5173).

## Mise en ligne

L'app est publiée sur https://balisa.app par Cloudflare (Worker avec ressources statiques, réglages dans `wrangler.jsonc`), qui la republie à chaque
fusion dans `main`. Guide pas à pas : [MISE-EN-LIGNE.md](MISE-EN-LIGNE.md).

## Commandes utiles

- `npm run dev` : lance l'app en local, elle se met à jour à chaque modification.
- `npm run build` : prépare la version à mettre en ligne (dossier `dist`).
- `npm run lint` : vérifie la qualité du code.

## Organisation du code

- `src/ecrans/` : les 4 écrans (Accueil, Fiche de cours, Examen, Progression).
- `src/composants/` : éléments réutilisés (logo, icônes, barre de navigation).
- `src/donnees/exemple.ts` : données d'exemple, remplacées par Supabase quand l'app y sera branchée.
- `src/compte/` : connexion par lien magique (Supabase Auth) et réglages publics du projet Supabase (`config.ts`).
- `supabase/` : script de création de la base de données (`LISEZMOI.md`) et guide de la connexion par lien magique (`CONNEXION.md`).
- `public/` : icônes de l'app, `manifest.webmanifest` (installation sur téléphone) et `sw.js` (fonctionnement hors ligne) et `_headers` (règles de cache lues par Cloudflare).
