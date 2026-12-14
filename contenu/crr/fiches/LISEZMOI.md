# Fiches de cours CRR (pour Claude Code)

## Contenu
- `fiches_crr.json` : les 20 fiches (19 au programme + 1 bonus fluvial). Pour chaque fiche :
  - `theme_slug` : identique au champ `theme` des questions (`questions_crr.csv`) ;
  - `titre`, `ordre`, `module` ;
  - `contenu` en Markdown, sans le titre.
- `fiches/*.md` : les mêmes fiches, une par fichier, avec titre et source, faciles à relire ou modifier.
- `relecture_fiches.html` : aperçu mis en forme pour la relecture.

## À faire dans l'app
1. Remplir la table `fiches` (theme_id, titre, contenu, ordre) à partir de `fiches_crr.json`, en reliant chaque fiche à son thème via `theme_slug`. Import idempotent : relancer l'import met à jour sans dupliquer.
2. Créer le module « Bonus (hors examen) » et sa fiche `crr-fluvial-bonus`. Ce module ne doit jamais être utilisé pour tirer des questions d'examen.
3. Afficher `contenu` en Markdown (titres, gras, listes, tableaux), dans le style de la maquette « Fiche de cours ».
4. Encadrés : un titre de niveau 2 nommé « À retenir », « Le piège » ou « Astuce mémo » ouvre un encadré qui va jusqu'au titre suivant.
   - À retenir : fond bleu clair, liseré marine #14295E.
   - Le piège : fond rose clair, liseré rouge cocarde #C8102E.
   - Astuce mémo : fond crème, comme l'encadré de la maquette.
5. Les tableaux doivent défiler horizontalement sur mobile s'ils sont trop larges.
6. Garder les boutons de la maquette en bas de fiche : « S'entraîner sur ce thème » et « Marquer comme révisé ».
