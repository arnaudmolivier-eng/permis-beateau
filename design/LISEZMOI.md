# Dossier design — Balisa

Références visuelles à suivre pour construire l'app (voir aussi CLAUDE.md, section Design).

## logo/
- `logo-horizon.svg` : logo sur fond clair (marine `#14295E` + rouge cocarde `#C8102E`).
- `logo-horizon-sur-fond-marine.svg` : version blanche pour fond marine.
- `icone-app.svg` : icône d'application (fond blanc, 512 px) → à décliner en PNG 192 et 512 px pour le manifest PWA et en apple-touch-icon 180 px.
- `favicon.svg` : favicon de l'onglet du navigateur.

À côté du logo, le nom s'écrit « BALISA » en capitales, Public Sans 800, espacement des lettres 0,18 em.

## ecrans/
Code source des 4 écrans de la maquette (Accueil, Fiche de cours, Examen blanc, Progression).
Ce sont des fichiers de maquette (format « Design Component » : HTML + mini-templates `{{...}}`, `<sc-for>`, `<sc-if>`), pas du code React.
Les utiliser comme **référence visuelle exacte** : mise en page, tailles, espacements, couleurs, textes, icônes SVG.
Les données affichées (scores, pourcentages) sont fictives.
