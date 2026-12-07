# Connexion par lien magique : guide pas à pas

Objectif : un utilisateur saisit son email, reçoit un email, clique (ou tape le code),
et il est connecté. Pas de mot de passe. Le compte est créé automatiquement la première fois.

Analogie : c'est l'équivalent d'un « lien de connexion » envoyé par un outil SaaS
(Slack, Notion…). Supabase fait office de gestionnaire d'identités : il envoie l'email,
vérifie le lien et garde la liste des comptes (menu **Authentication > Users**).

Aucune clé secrète n'est nécessaire. Ne colle jamais la clé `secret` / `service_role`
dans le chat, dans le code ou dans GitHub.

---

## 1. Les 2 valeurs publiques à transmettre (2 minutes)

Ces 2 valeurs ne sont **pas secrètes** (elles finissent dans l'app de chaque visiteur) :

1. Supabase > projet **permis-bateau** > **Project Settings** (roue crantée en bas à gauche).
2. **Data API** (ou bouton **Connect** en haut) : copie la **Project URL**,
   du type `https://abcdefghijkl.supabase.co`.
3. **API Keys** : copie la clé **Publishable** (commence par `sb_publishable_…`).
   S'il n'y en a pas, prends la clé **anon public** (onglet « Legacy API keys »).
   Ne prends **pas** la clé « Secret » ni « service_role ».

Elles se rangent dans `src/compte/config.ts`. Tant qu'elles sont vides, l'app fonctionne
comme avant et l'écran « Se connecter » affiche « La connexion arrive bientôt ».

## 2. Où l'email renvoie l'utilisateur (URL de redirection)

Le lien de l'email ramène vers l'app. Supabase n'accepte que les adresses que tu as
autorisées (sécurité anti-hameçonnage). Tant que l'app n'est pas en ligne (étape 7),
l'app tourne sur ton ordinateur à l'adresse `http://localhost:5173`.

Supabase > **Authentication** > **URL Configuration** :

- **Site URL** : `http://localhost:5173` (on la remplacera par `https://balisa.app` à l'étape 7).
- **Redirect URLs** > **Add URL**, ajoute :
  - `http://localhost:5173/**`
  - `http://192.168.*.*:5173/**` (pour tester sur ton téléphone, voir § 5)
- **Save**.

À l'étape 7, on ajoute `https://balisa.app/**` et l'adresse de test Cloudflare : voir [MISE-EN-LIGNE.md](../MISE-EN-LIGNE.md) § 4.

## 3. Ajouter le code à 6 chiffres dans l'email (plus tard)

> Supabase ne laisse modifier les modèles d'email qu'une fois un service d'envoi
> d'emails (SMTP personnalisé) branché. En attendant, l'email ne contient que le lien :
> l'app le gère, la saisie du code reste repliée derrière « Mon email contient un code ».

Pourquoi : un lien magique ne marche que dans **le même navigateur** que celui où il a
été demandé. Or sur téléphone, l'email s'ouvre souvent dans l'app Gmail/Mail, et l'app
Balisa installée sur l'écran d'accueil est un navigateur à part. Le code règle ça : on le
recopie dans l'app, où qu'on ait lu l'email.

Supabase > **Authentication** > **Emails** (ou « Email Templates ») :

1. Ouvre le modèle **Magic Link**.
2. **Subject** : `Ta connexion à Balisa`
3. **Body** (remplace tout le contenu) :

```html
<h2>Connexion à Balisa</h2>
<p>Pour te connecter, clique sur ce lien :</p>
<p><a href="{{ .ConfirmationURL }}">Me connecter à Balisa</a></p>
<p>Ou saisis ce code dans l'app : <strong>{{ .Token }}</strong></p>
<p>Le lien et le code ne servent qu'une fois. Si tu n'as rien demandé, ignore cet email.</p>
<p>Balisa — Prépa permis bateau</p>
```

4. **Save**.
5. Fais pareil dans le modèle **Confirm signup** (utilisé pour la toute première
   connexion d'une nouvelle adresse), avec le sujet `Bienvenue sur Balisa`.

Si tu sautes cette étape, le lien fonctionne quand même ; seul le code est absent.

## 4. Vérifier que la connexion par email est active

Supabase > **Authentication** > **Sign In / Providers** > **Email** : doit être **activé**
(c'est le cas par défaut). Laisse « Confirm email » activé.

Limite : l'envoi d'emails intégré à Supabase (offre gratuite) n'envoie que **quelques
emails par heure** pour tout le projet, et impose environ 60 secondes entre deux demandes
pour une même adresse. Suffisant pour tester, pas pour le lancement : il faudra brancher
un service d'envoi d'emails avant d'ouvrir l'app au public (on en reparlera).

## 5. Tester

### Sur ton ordinateur
1. Dans un terminal, à la racine du projet : `npm install` puis `npm run dev`.
2. Ouvre `http://localhost:5173`, clique sur l'icône de profil en haut à droite.
3. Saisis ton email > **Recevoir mon lien de connexion**.
4. Ouvre l'email **dans le même navigateur** et clique sur le lien, ou recopie le code.
5. Tu arrives sur « Mon compte » : « Connecté avec ton-adresse ». L'icône de profil
   de l'accueil devient pleine (fond marine).

### Sur ton téléphone (même Wi-Fi que l'ordinateur)
1. Lance plutôt `npm run dev -- --host`. Le terminal affiche une ligne
   `Network: http://192.168.x.x:5173` : ouvre cette adresse sur le téléphone.
2. Demande le lien, puis **recopie le code** reçu par email (le plus fiable sur téléphone).

### « Marquer comme révisé » rattaché au compte
1. Déconnecté : marque un thème comme révisé (gardé sur le téléphone, comme avant).
2. Connecte-toi : ce thème est transféré sur ton compte.
3. Supabase > **Table Editor** > `themes_revises` : une ligne apparaît avec ton identifiant.
4. Connecte-toi avec le même email sur un autre appareil : le thème est toujours « Révisé ».

## 6. Te déclarer administrateur

Une fois ton compte créé (il apparaît dans **Authentication > Users**), SQL Editor >
nouvelle requête, remplace l'adresse par la tienne, puis **Run** :

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'ton-adresse@exemple.fr'
on conflict do nothing;
```

## En cas de souci

| Ce que tu vois | Cause probable | Solution |
| --- | --- | --- |
| « La connexion arrive bientôt » | Les 2 valeurs publiques ne sont pas encore dans l'app | § 1 |
| « Trop de demandes en peu de temps » | Limite d'envoi de Supabase atteinte | Attendre (jusqu'à 1 h) |
| Pas d'email | Spams, ou limite d'envoi atteinte | Regarder les spams ; Authentication > Users pour voir si le compte existe |
| Le lien ouvre `localhost` introuvable | Site URL / Redirect URLs pas mis à jour | Mettre `https://balisa.app` (§ 2) |
| « La connexion n'a pas abouti avec ce lien » | Lien ouvert sur un autre appareil ou dans un autre navigateur (ex. demandé dans l'app installée, ouvert dans Safari) | Demander et ouvrir le lien dans le même navigateur, ou utiliser le code quand il sera disponible |
| « Ce lien n'est plus valable » | Lien déjà utilisé ou expiré (1 h) | Redemander un lien |
