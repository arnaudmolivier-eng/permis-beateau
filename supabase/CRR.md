# Ajouter le permis CRR : guide pas à pas

Le CRR (certificat restreint de radiotéléphoniste) arrive dans l'app en **aperçu** :
tant que tu ne l'ouvres pas au public, seul ton compte administrateur le voit,
avec les fiches et les questions en brouillon. Les visiteurs voient toujours « CRR · bientôt ».

Aucune clé secrète n'est nécessaire. Les 3 scripts se lancent comme d'habitude :
Supabase > **SQL Editor** > **+ New query** > coller > **Run**.
Ils peuvent tous être relancés sans risque : ils ne créent pas de doublon.

## 1. Créer le CRR dans la base (1 minute)

Script : [`migrations/20261214000000_crr.sql`](migrations/20261214000000_crr.sql)

Il ajoute la table `modules`, la colonne `module_id` aux thèmes, la colonne
`secondes_par_question` aux permis, la colonne `cle_import` aux fiches, puis crée
les 4 modules et les 20 thèmes du CRR. Le fluvial et le côtier ne sont pas modifiés.

Supabase peut afficher l'alerte « destructive operation » : elle vient des lignes
`drop policy if exists` / `drop constraint if exists`, qui remplacent une règle si on relance.
Aucune donnée n'est supprimée : clique sur **Run this query**.

Résultat attendu : `modules_crr = 4`, `themes_crr = 20`, `questions_examen = 24`, `secondes_par_question = 22`.

## 2. Importer les 20 fiches (1 minute)

Script : [`crr/import-fiches-crr.sql`](crr/import-fiches-crr.sql)

Les fiches arrivent **en brouillon**. Si tu relances le script (par exemple après
une correction du pack), chaque fiche est mise à jour, sans doublon, et garde son statut
(une fiche publiée reste publiée).

Résultat attendu : `fiches_crr = 20`.

## 3. Importer les 337 questions (1 minute)

Script : [`crr/import-questions-crr.sql`](crr/import-questions-crr.sql)

Même principe que l'import des questions de signalisation : toutes les questions
arrivent **en brouillon**, et une question déjà présente (même thème, même énoncé) est ignorée.

Résultat attendu : une ligne `brouillon | 337`.

## 4. Vérifier dans l'app

1. Connecte-toi avec ton compte administrateur.
2. **Accueil** : la pastille **CRR** est cliquable. Un bandeau « Aperçu administrateur » le rappelle.
   Les thèmes sont rangés en 4 modules.
3. **Cours** > CRR > un thème > **Cours** : la fiche s'affiche avec ses tableaux (ils défilent
   sur le côté s'ils sont trop larges) et ses encadrés « À retenir » (bleu), « Le piège » (rouge)
   et « Astuce mémo » (crème). L'étiquette « Brouillon · visible par toi seul » rappelle le statut.
4. **Examen blanc** (bouton de l'Accueil ou onglet Examens) : 24 questions, une barre de temps
   de 22 secondes par question. Quand le temps est écoulé, la question passe toute seule
   (la réponse sélectionnée est gardée ; sans réponse, c'est une faute).
5. **Administration** > **Questions** : filtre sur un thème du CRR, les 337 questions sont en brouillon.
   **Fiches de cours** : les 20 fiches CRR, avec le bouton Publier.

## 5. Régler le seuil de réussite et ouvrir au public

Administration > **Réglages** > carte **CRR** :
- **Seuil de réussite** : nombre de fautes maximum. Tant qu'il est vide, l'examen blanc affiche le score
  sans dire « réussi » ou « échoué », et le résultat n'est pas enregistré dans la progression.
- **Ouvert au public** : à cocher seulement quand les questions et les fiches sont relues et publiées.

## Mettre à jour le contenu plus tard

Le pack source est dans `contenu/crr/`. Après une modification, on régénère les deux scripts
d'import avec la commande `node scripts/generer-imports-crr.mjs`, puis tu relances les étapes 2 et 3.

## Mise à jour de décembre 2026 : textes réécrits (80 questions)

80 questions reprenaient mot pour mot des phrases du manuel officiel de l'ANFR
(surtout dans l'explication). Leurs textes ont été réécrits avec nos propres mots,
sans changer les règles ni les bonnes réponses.

Relancer l'import (étape 3) ne suffit pas : il ignore les questions déjà présentes.
On utilise donc un script de mise à jour, à lancer une seule fois :

Script : [`crr/maj-textes-originaux-crr.sql`](crr/maj-textes-originaux-crr.sql)

- Il ne crée et ne supprime rien : il remplace seulement les textes concernés.
- Il ne touche pas une question que tu as déjà corrigée à la main dans l'admin.
- Le statut (brouillon, relu, publié) ne change pas.
- Il peut être relancé sans risque.

Résultat attendu : une ligne `mise à jour | 80`. Si une ligne
`modifiée à la main : à revoir` apparaît, les numéros indiqués sont les lignes
du fichier `contenu/crr/questions_crr.csv` (1 = première question) : compare-les dans l'admin.
