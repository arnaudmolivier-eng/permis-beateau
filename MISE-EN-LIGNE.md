# Mettre Balisa en ligne sur balisa.app (étape 7)

Objectif : l'app est publiée sur **https://balisa.app** et se republie toute seule
à chaque modification fusionnée dans GitHub (branche `main`).

Analogie : Cloudflare Pages fonctionne comme une **synchronisation native** entre deux
outils. GitHub est la source de vérité ; à chaque mise à jour, Cloudflare récupère le code,
« fabrique » l'app (le build) et la publie. Aucun middleware, aucune clé secrète.

Durée : 15 à 20 minutes. Tout se fait dans le navigateur, depuis l'ordinateur.

---

## 1. Créer le projet Cloudflare Pages relié à GitHub (5 min)

1. Va sur [dash.cloudflare.com](https://dash.cloudflare.com) et connecte-toi avec le compte
   de la SASU (celui où tu as acheté balisa.app).
2. Menu de gauche : **Workers & Pages** (parfois rangé sous **Compute**).
3. Bouton **Create application** (ou **Create**).
4. En bas de la page, clique sur le lien **Get started** / **Continue to Pages**
   (on veut bien **Pages**, pas Workers).
5. Choisis **Import an existing Git repository** > **Get started**.
6. **Connect GitHub** (ou **+ Add account**) : une fenêtre GitHub s'ouvre.
   - Choisis ton compte `arnaudmolivier-eng`.
   - Coche **Only select repositories** et sélectionne **permis-beateau**.
   - **Install & Authorize**.
7. De retour sur Cloudflare, sélectionne le dépôt **permis-beateau** > **Begin setup**.

## 2. Réglages du build (2 min)

Sur l'écran **Set up builds and deployments**, remplis exactement :

| Champ | Valeur |
| --- | --- |
| Project name | `balisa` (l'adresse de test sera `balisa.pages.dev` ; si le nom est pris, Cloudflare propose une variante, ce n'est pas grave) |
| Production branch | `main` |
| Framework preset | `Vite` (ou `None` : on remplit les champs nous-mêmes juste en dessous) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | laisser vide |
| Environment variables | **rien à ajouter** (les 2 valeurs publiques Supabase sont déjà dans le code) |

La version de Node.js (22) est indiquée dans le fichier `.node-version` du dépôt :
Cloudflare la lit tout seul.

Clique sur **Save and Deploy**. Le premier build prend 1 à 2 minutes.
Quand c'est vert (**Success**), clique sur le lien `https://balisa.pages.dev` (ou la variante) :
l'app doit s'afficher.

## 3. Brancher le domaine balisa.app (3 min)

Comme le domaine est déjà chez Cloudflare sur le même compte, tout est automatique.

1. Dans le projet Pages **balisa** : onglet **Custom domains** > **Set up a custom domain**.
2. Tape `balisa.app` > **Continue**.
3. Cloudflare propose d'ajouter l'enregistrement DNS : **Activate domain**.
4. Le statut passe de **Initializing** / **Verifying** à **Active** en quelques minutes
   (le certificat HTTPS est fourni automatiquement). Parfois jusqu'à 1 h.

Facultatif mais conseillé, pour que `www.balisa.app` fonctionne aussi :

5. Toujours dans **Custom domains**, ajoute `www.balisa.app` de la même façon.
6. Puis, pour que `www` renvoie vers l'adresse principale : dans le menu de gauche,
   ouvre le domaine **balisa.app** > **Rules** > **Redirect Rules** > **Create rule** >
   modèle **Redirect from WWW to root** > **Deploy**.

## 4. Mettre à jour Supabase (3 min)

Le lien de connexion envoyé par email doit maintenant ramener vers balisa.app.

Supabase > projet **permis-bateau** > **Authentication** > **URL Configuration** :

- **Site URL** : remplace `http://localhost:5173` par `https://balisa.app` > **Save**.
- **Redirect URLs** > **Add URL**, ajoute ces lignes (une par une) :
  - `https://balisa.app/**`
  - `https://balisa.pages.dev/**` (adapte si Cloudflare t'a donné une variante du nom)
  - `https://*.balisa.pages.dev/**` (versions de test des futures modifications)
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
(onglet **Deployments** du projet Pages pour suivre). Chaque PR ouverte reçoit aussi sa propre
adresse de test (`xxxx.balisa.pages.dev`), pratique pour vérifier avant de fusionner.
Sur le téléphone, la nouvelle version s'affiche à la prochaine ouverture de l'app
(parfois il faut la fermer et la rouvrir une fois).

## En cas de souci

| Ce que tu vois | Cause probable | Solution |
| --- | --- | --- |
| Le build est rouge (**Failed**) | Réglage du build erroné | Vérifie le § 2 (`npm run build` et `dist`), puis **Retry deployment** ; sinon envoie-moi une capture du journal |
| balisa.app affiche une erreur de certificat ou « site inaccessible » | Le domaine est encore en cours d'activation | Attendre jusqu'à 1 h ; le statut doit être **Active** |
| Le lien de l'email ouvre `localhost` | Site URL ou Redirect URLs pas mis à jour | § 4 |
| Pas de proposition « Installer » sur iPhone | Page ouverte dans Chrome ou dans l'app Gmail | Ouvrir balisa.app dans Safari |
