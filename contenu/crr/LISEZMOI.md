# Pack CRR – cours et questions (pour Claude Code)

## Contenu
- `questions_crr.csv` : 337 questions originales, au même format que les autres banques de questions :
  `permis,theme,enonce,image,reponse_a,reponse_b,reponse_c,reponse_d,bonne_reponse,explication,source,statut`
  - `permis` = `crr`
  - `theme` = slug de la fiche de cours (voir l'arborescence)
  - `image` est vide (aucune question illustrée)
  - `source` = page du manuel officiel du CRR (ANFR, édition juin 2025)
  - `statut` = `brouillon` pour toutes les questions
- `arborescence_cours_crr.json` : modules → fiches (slug, titre, ordre, pages du manuel, nombre de questions). À utiliser pour générer la section « Cours » du CRR.
- `arborescence_cours_crr.md` : la même arborescence, en version lisible.
- `relecture.html` : toutes les questions, avec la bonne réponse surlignée, pour la relecture humaine.

## À faire dans l'app
1. Ajouter `crr` comme valeur de permis s'il n'existe pas encore, puis créer les modules et fiches à partir du JSON.
2. Importer le CSV avec le même import idempotent que les questions de signalisation. Toutes les questions restent en `brouillon` jusqu'à validation dans la page admin.
3. Examen blanc CRR :
   - 24 questions tirées par module : 6 dans `crr-generalites`, 8 dans `crr-vhf` et 10 dans `crr-asn-smdsm` (le module se déduit du slug de la fiche dans le JSON) ;
   - 22 secondes par question ;
   - pas de retour en arrière.
4. Seuil de réussite : il n'est pas indiqué dans le manuel. Le laisser paramétrable tant qu'il n'est pas confirmé auprès de l'ANFR.

## Règles
- Ne jamais publier une question sans relecture humaine.
- Aucune clé secrète dans le code, Git ou le chat.
