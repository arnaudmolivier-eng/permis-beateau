# Mettre Balisa en ligne sur balisa.app (étape 7)

> Depuis décembre 2026 : **https://balisa.app** affiche le site vitrine et l'app est sur
> **https://balisa.app/app/** (voir `SITE.md`). Les réglages ci-dessous restent valables :
> `https://balisa.app/**` couvre déjà /app/ dans Supabase.

Objectif : l'app est publiée sur **https://balisa.app** et se republie toute seule
à chaque modification fusionnée dans GitHub (branche `main`).

Analogie : Cloudflare fonctionne comme une **synchronisation native** entre deux
outils. GitHub est la source de vérité ; à chaque mise à jour, Cloudflare récupère le code,
« fabrique » l'app (le build) et la publie. Aucun middleware, aucune clé secrète.

Cloudflare propose désormais de publier ce type d'app comme un **Worker avec ressources
statiques** (c'est ce que fait le bouton « Depuis le dépôt Git » du tableau de bord).
Le fichier `wrangler.jsonc` du dépôt contient déjà tous les réglages. C'est gratuit.

Durée : 15 à 20 minutes. Tout se fait dans le navigateur, depuis l'ordinateur.

---

## 1. Créer l'application reliée à GitHub (5 min)

1. Va sur [dash.cloudflare.com](https://dash.cloudflare.com) et connecte-toi avec le compte
   de la SASU (celui où tu as acheté balisa.app).
2. Menu de gauche : **Calcul** > **Workers et Pages**.
3. **Créer une application** > **Depuis le dépôt Git** > **Connecter GitHub**.
4. Une fenêtre GitHub s'ouvre :
   - Choisis ton compte `arnaudmolivier-eng`.
   - Coche **Only select repositories** et sélectionne **permis-beateau**.
   - **Install & Authorize**.
5. De retour sur Cloudflare, sélectionne le dépôt **permis-beateau** > **Suivant**.

## 2. Réglages du build (2 min)

Remplis exactement :

| Champ | Valeur |
| --- | --- |
| Nom du projet (Project name) | `balisa` (**obligatoire** : identique au nom écrit dans `wrangler.jsonc`) |
| Commande de build (Build command) | `npm run build` |
| Commande de déploiement (Deploy command) | `npx wrangler deploy` (valeur par défaut) |
| Commande pour les autres branches / Preview (si le champ apparaît) | laisser la valeur par défaut (`npx wrangler preview`) |
| Répertoire racine / Chemin (Root directory) | laisser vide ou `/` |
| Branche de production | `main` |
| Jeton d'API (API token) | laisser « créer automatiquement » |
| Variables | **rien à ajouter** (les 2 valeurs publiques Supabase sont déjà dans le code) |

La version de Node.js (22) est indiquée dans le fichier `.node-version` du dépôt :
Cloudflare la lit tout seul.

Clique sur **Déployer**. Le premier build prend 1 à 2 minutes.
Quand c'est vert, ouvre l'adresse de test affichée,
`https://balisa.arnaudmolivier.workers.dev` : l'app doit s'afficher.

## 3. Brancher le domaine balisa.app (3 min)

Comme le domaine est déjà chez Cloudflare sur le même compte, tout est automatique.

1. Dans **Workers et Pages**, ouvre **balisa** > onglet **Paramètres** (Settings) >
   **Domaines et routes** (Domains & Routes) > **Ajouter** > **Domaine personnalisé**.
2. Tape `balisa.app` > **Ajouter un domaine**.
3. Le certificat HTTPS et l'enregistrement DNS sont créés automatiquement ;
   compte quelques minutes (parfois jusqu'à 1 h).

Facultatif mais conseillé, pour que `www.balisa.app` fonctionne aussi :

4. Ajoute `www.balisa.app` de la même façon (Domaine personnalisé).
5. Puis, pour que `www` renvoie vers l'adresse principale : menu de gauche, ouvre le
   domaine **balisa.app** > **Règles** > **Redirect Rules** > **Créer une règle** >
   modèle **Redirect from WWW to root** > **Déployer**.

## 4. Mettre à jour Supabase (3 min)

Le lien de connexion envoyé par email doit maintenant ramener vers balisa.app.

Supabase > projet **permis-bateau** > **Authentication** > **URL Configuration** :

- **Site URL** : remplace `http://localhost:5173` par `https://balisa.app` > **Save**.
- **Redirect URLs** > **Add URL**, ajoute ces lignes (une par une) :
  - `https://balisa.app/**`
  - `https://balisa.arnaudmolivier.workers.dev/**` (adresse de test Cloudflare)
  - `https://*-balisa.arnaudmolivier.workers.dev/**` (versions de test des futures modifications)
- Garde les lignes `localhost` existantes : elles servent encore pour tester sur l'ordinateur.
- **Save**.

## 5. Modèles d'email (si pas encore fait)

Si tu n'as pas encore collé les modèles d'email avec le **code à 6 chiffres**, fais-le
maintenant : suis le § 3 de [supabase/CONNEXION.md](supabase/CONNEXION.md)
(modèles **Magic Link** et **Confirm signup**). Sur téléphone, c'est le code qui rend
la connexion fiable depuis l'app installée.

## 6. Installer l'app sur ton téléphone

### iPhone (Safari obligatoirement)
1. Ouvre **https://balisa.app** dans **Safari**.
2. Bouton **Partager** (carré avec une flèche vers le haut) > **Sur l'écran d'accueil**
   (fais défiler la liste si besoin) > **Ajouter**.
3. L'icône Balisa (fond blanc, logo marine et soleil rouge) apparaît sur l'écran d'accueil.

### Android (Chrome)
1. Ouvre **https://balisa.app** dans **Chrome**.
2. Chrome propose souvent **Installer l'application** en bas de l'écran.
   Sinon : menu **⋮** > **Installer l'application** (ou **Ajouter à l'écran d'accueil**).

Ouvre ensuite Balisa depuis l'icône : elle s'affiche en plein écran, sans barre d'adresse.

## 7. Tester la connexion depuis l'app installée

1. Ouvre Balisa depuis l'icône > touche l'icône de profil en haut à droite.
2. Saisis ton email > **Recevoir mon lien de connexion**.
3. Ouvre l'email reçu (pense aux spams), **recopie le code à 6 chiffres** dans l'app.
   (Le lien de l'email marche aussi, mais il s'ouvre dans le navigateur et non dans
   l'app installée : le code est plus fiable.)
4. L'écran « Mon compte » affiche « Connecté avec ton-adresse ».
5. Supabase > **Authentication** > **Users** : ton compte apparaît.

Rappel : l'envoi d'emails gratuit de Supabase est limité à quelques emails par heure.
Si « Trop de demandes » s'affiche, attends un peu.

## Ensuite : comment se font les mises à jour

Chaque fois qu'une PR est fusionnée dans `main`, Cloudflare republie l'app en 1 à 2 minutes
(onglet **Déploiements** du Worker balisa pour suivre). Les autres branches reçoivent une
adresse de test (`xxxx-balisa.arnaudmolivier.workers.dev`), pratique pour vérifier avant de fusionner.
Sur le téléphone, la nouvelle version s'affiche à la prochaine ouverture de l'app
(parfois il faut la fermer et la rouvrir une fois).

## En cas de souci

| Ce que tu vois | Cause probable | Solution |
| --- | --- | --- |
| Le build est rouge (**Failed**) | Réglage du build erroné | Vérifie le § 2 (nom `balisa`, `npm run build`), puis relance le build ; sinon envoie-moi une capture du journal |
| balisa.app affiche une erreur de certificat ou « site inaccessible » | Le domaine est encore en cours d'activation | Attendre jusqu'à 1 h ; le statut doit être **Active** |
| Le lien de l'email ouvre `localhost` | Site URL ou Redirect URLs pas mis à jour | § 4 |
| Pas de proposition « Installer » sur iPhone | Page ouverte dans Chrome ou dans l'app Gmail | Ouvrir balisa.app dans Safari |
