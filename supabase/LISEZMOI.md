# Base de données Supabase : guide pas à pas

Ce dossier contient le script qui crée la base de données de Balisa dans Supabase.
Analogie : c'est le « paramétrage du CRM » (objets, champs, droits d'accès), fait
une fois pour toutes, avant de brancher l'app dessus.

- Script à coller : [`migrations/20261207000000_schema_initial.sql`](migrations/20261207000000_schema_initial.sql)
- Aucune clé secrète n'est nécessaire pour cette étape.
- Le script peut être relancé sans risque : il ne supprime aucune donnée et ne crée pas de doublon.

## 1. Lancer le script (5 minutes)

1. Ouvre le fichier [`migrations/20261207000000_schema_initial.sql`](migrations/20261207000000_schema_initial.sql)
   sur GitHub, clique sur l'icône **Copier** (deux carrés, en haut à droite du fichier).
2. Va sur [supabase.com/dashboard](https://supabase.com/dashboard) et ouvre le projet **permis-bateau**.
3. Dans le menu de gauche, clique sur **SQL Editor**, puis sur **+ New query** (ou « New SQL snippet »).
4. Colle le script dans la zone de texte (Ctrl+V ou Cmd+V).
5. Clique sur **Run** (en bas à droite), ou Ctrl+Entrée.
6. Supabase peut afficher une alerte « Potential issue detected… destructive operation ».
   C'est normal : le script contient des lignes `drop policy if exists` qui remplacent
   les règles de sécurité si on le relance. Aucune donnée n'est supprimée.
   Clique sur **Run this query**.
7. Résultat attendu en bas de l'écran : **Success. No rows returned**.

## 2. Vérifier le résultat

**Les tables existent**
Menu de gauche > **Table Editor**. Tu dois voir 10 tables :
`acces`, `admins`, `examens`, `fiches`, `permis`, `questions`, `reponses`,
`signalements`, `themes`, `themes_revises`.
Aucune ne doit porter l'étiquette rouge **Unrestricted** (cela voudrait dire que la sécurité par ligne est coupée).

**Les données de départ sont là**
- Table `permis` : 3 lignes (Fluvial actif, Côtier et CRR inactifs).
- Table `themes` : 6 lignes, les thèmes du fluvial.

**Contrôle en une requête** : dans le SQL Editor, nouvelle requête, colle puis **Run** :

```sql
select
  (select count(*) from public.permis) as permis,                 -- attendu : 3
  (select count(*) from public.themes) as themes,                 -- attendu : 6
  (select count(*) from pg_tables
     where schemaname = 'public' and rowsecurity) as tables_protegees;  -- attendu : 10
```

**Le conseiller sécurité est au vert**
Menu de gauche > **Advisors** > **Security Advisor**. Aucune alerte rouge (« Error »)
ne doit concerner ces tables.

## 3. Ce que contient la base

| Table | Rôle | Qui peut lire | Qui peut écrire |
| --- | --- | --- | --- |
| `permis` | Fluvial, Côtier, CRR et leurs règles d'examen (40 questions, 5 fautes max) | Tout le monde | Admin |
| `themes` | Les 6 thèmes, avec la case `gratuit` | Tout le monde | Admin |
| `fiches` | Fiches de cours d'un thème (titre, contenu, astuce mémo) | Fiches publiées : tout le monde | Admin |
| `questions` | QCM, avec source et statut brouillon / relu / publié | Questions publiées : tout le monde | Admin |
| `examens` | Examens blancs passés (score, fautes, réussi) | L'utilisateur lui-même | L'utilisateur lui-même |
| `reponses` | Chaque réponse donnée, en examen ou en entraînement | L'utilisateur lui-même | L'utilisateur lui-même |
| `themes_revises` | Les thèmes « marqués comme révisés » | L'utilisateur lui-même | L'utilisateur lui-même |
| `acces` | Les Pass achetés (rempli à partir de Stripe, étape 8) | L'utilisateur lui-même | Personne depuis l'app |
| `signalements` | Les erreurs signalées sur une question | L'auteur et l'admin | L'auteur crée, l'admin traite |
| `admins` | La liste des comptes administrateurs | Personne depuis l'app | Seulement depuis le SQL Editor |

Remarques :
- Tant qu'une question ou une fiche est en `brouillon` ou `relu`, elle reste invisible dans l'app.
- Thèmes gratuits par défaut : **Signalisation & panneaux** et **Signaux sonores**.
  Pour changer, coche ou décoche la case `gratuit` dans Table Editor > `themes`.
- Toi, depuis le tableau de bord Supabase, tu vois et modifies tout : la sécurité par ligne
  s'applique aux utilisateurs de l'app, pas au propriétaire du projet.
- CRR : voir le guide [`CRR.md`](CRR.md) (24 questions, 22 secondes par question, seuil réglé dans l'admin).

## 4. Te déclarer administrateur

Réglage de la connexion : voir [`CONNEXION.md`](CONNEXION.md).
Une fois la connexion par lien magique en place et ton compte créé dans l'app,
colle ceci dans le SQL Editor en remplaçant l'adresse par la tienne, puis **Run** :

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'ton-adresse@exemple.fr'
on conflict do nothing;
```

## 5. Étape 5 : moteur d'examen et progression (10 minutes)

Deux scripts à lancer, comme au point 1 (SQL Editor > New query > coller > **Run**).

**a) Le calcul de la progression (obligatoire)**
Script : [`migrations/20261208000000_progression.sql`](migrations/20261208000000_progression.sql).
Il ajoute deux « fonctions » que l'app appelle pour remplir les jauges et l'écran Progrès.
Analogie : ce sont des rapports enregistrés dans le CRM, que chaque utilisateur
ne peut lancer que sur ses propres données.
Résultat attendu : **Success. No rows returned**.

**b) Les questions de test (facultatif, pour essayer)**
Script : [`questions-de-test.sql`](questions-de-test.sql).
Il crée 48 questions **factices** (8 par thème), publiées tout de suite, du type
« [TEST] Feux des bateaux, question factice n°3. Choisis la réponse B. ».
Elles ne contiennent aucune règle de navigation : elles servent seulement à tester
l'examen blanc (40 questions), l'entraînement et la progression.
Résultat attendu : un tableau avec **48**.

**Avant le lancement**, supprime-les avec cette requête (les réponses données
pendant les tests partent avec elles) :

```sql
delete from public.questions where source = 'TEST-BALISA';
```

**Règles de calcul**
- Une question est **maîtrisée** quand ta dernière réponse à cette question est juste.
- **% d'un thème** (Accueil) = questions maîtrisées / questions publiées du thème.
- **Points faibles** (Progrès) = les 3 thèmes avec le plus faible taux de bonnes réponses.
- **Réviser mes erreurs** = les questions dont ta dernière réponse est fausse ou passée.
- Examen blanc : une question passée compte comme une faute. Il faut au moins
  40 questions publiées pour pouvoir lancer un examen.

## 6. Étape 6 : page d'administration (aucun script à lancer)

La base contient déjà tout ce qu'il faut (droits admin, statuts, signalements) :
**aucun script SQL n'est nécessaire** pour cette étape.

**Ouvrir l'administration**
1. Dans l'app, connecte-toi avec ton adresse administrateur (icône compte en haut de l'Accueil).
2. L'écran « Mon compte » affiche un bouton **Administration du contenu**.
   Adresse directe : `https://balisa.app/#/admin`.
3. Si le message « Ce compte n'est pas administrateur » s'affiche, lance la requête
   de la partie 4 ci-dessus avec ton adresse.

**Les 4 rubriques**
- **Questions** : créer, modifier, supprimer, publier ou dépublier. Les questions factices
  portent une étiquette rouge **TEST** ; le filtre « Mes vraies questions seulement » les masque.
  Une question ne peut être publiée que si sa source réglementaire est remplie.
- **Fiches de cours** : une ou plusieurs fiches par thème, avec un onglet **Aperçu**.
  Dès qu'une fiche est publiée, elle remplace le texte d'exemple dans l'onglet Cours de l'app.
- **Signalements** : les erreurs signalées par les utilisateurs, avec un lien vers la question
  à corriger et un bouton « Marquer comme traité ».
- **Import CSV** : télécharge le modèle, remplis-le (Excel, Google Sheets…), puis
  « Vérifier le fichier » : l'app liste les lignes en erreur et ignore les doublons avant l'import.

La sécurité ne dépend pas de la page : même en tapant l'adresse `#/admin`, un compte
non administrateur ne peut rien lire ni modifier (règles RLS de la base).
