# Images des questions : guide pas à pas

Les questions de signalisation montrent un panneau ou un signal. Ces images sont
rangées dans le **stockage de fichiers de Supabase** (Storage), dans un « bucket »
public nommé `questions`. Analogie : c'est la médiathèque du CRM, où chaque fiche
pointe vers une pièce jointe par son chemin.

Dans le CSV, la colonne `image` contient ce chemin, par exemple `signalisation/A1.png`
(dossier `signalisation`, fichier `A1.png`). L'app transforme ce chemin en adresse
d'image toute seule. Une adresse complète `https://…` fonctionne aussi.

Aucune clé secrète n'est nécessaire.

## 1. Créer le stockage des images (une seule fois, 2 minutes)

1. Ouvre le fichier [`migrations/20261208100000_images_questions.sql`](migrations/20261208100000_images_questions.sql)
   sur GitHub et clique sur l'icône **Copier**.
2. Supabase > projet **permis-bateau** > **SQL Editor** > **+ New query**.
3. Colle, puis **Run**. Si Supabase affiche l'alerte « destructive operation », clique
   sur **Run this query** : ce sont les lignes `drop policy if exists`, aucune donnée n'est supprimée.
4. Résultat attendu : **Success. No rows returned**.
5. Vérification : menu de gauche > **Storage**. Un bucket **questions** apparaît avec
   l'étiquette **Public**.

## 2. Déposer les images (depuis l'app, sur ordinateur)

1. Ouvre Balisa, connecte-toi avec le compte admin, va dans **Admin > Import CSV**.
2. Carte **2. Dépose les images** : laisse le dossier `signalisation`.
3. Clique sur **Choisir les images**, ouvre le dossier où sont les 91 PNG,
   sélectionne-les tous (Ctrl+A ou Cmd+A), valide.
4. Clique sur **Déposer 91 images dans « signalisation »**. Résultat attendu :
   « 91 images déposées ».

Une image redéposée avec le même nom remplace l'ancienne : pratique pour corriger un panneau.

## 3. Importer les questions

1. Même page, carte **3. Choisis le fichier** : choisis `questions_signalisation_fluvial.csv`.
2. **Vérifier le fichier**. Résultat attendu : « 124 questions prêtes à importer »,
   aucune image manquante, aucune erreur.
3. **Importer 124 questions**.
4. Les questions arrivent au statut **Brouillon** : elles ne sont pas visibles dans l'app
   tant que tu ne les passes pas en **Publié** (Admin > Questions).

Réimporter le même fichier ne crée pas de doublon : une question déjà présente
(même thème, même énoncé, même image) est ignorée.

## En cas de souci

| Message | Cause | Solution |
| --- | --- | --- |
| « Le stockage d'images n'existe pas encore » | Étape 1 non faite | Lancer le script SQL |
| « ton compte n'est pas reconnu comme administrateur » | Connecté avec un autre compte | Se connecter avec le compte admin |
| « X images pas encore déposées » | Images oubliées ou mal nommées | Refaire l'étape 2 ; le nom doit être identique (majuscules comprises) |
