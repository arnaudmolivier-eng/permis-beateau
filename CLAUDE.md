# CONTEXTE DU PROJET — Balisa

> Fichier de référence à lire au début de chaque session.
> Maquette : https://claude.ai/artifact/Y5odLN7D8Waz1HRuoxVCZD
> Plan de lancement : https://claude.ai/artifact/GcBdNUWNbjCkJjrBzAsd7F

---

## 0. Identité

| Élément | Valeur |
| --- | --- |
| Nom de l'app | **Balisa** (la balise qui guide jusqu'au permis) |
| Signature | « Balisa — Prépa permis bateau » |
| Domaine | **balisa.app**, acheté sur Cloudflare (Registrar) au nom de la SASU |
| Titulaire de tous les comptes | La SASU du porteur de projet |
| Marque | Libre à l'INPI en classes 9 et 41 (vérifié le 07/12/2026). Dépôt prévu en classes 9, 41 et 42 |

- Utilise « Balisa » partout (titre de l'app, manifest PWA, balise `<title>`, emails, mentions légales).
- balisa.fr est détenu par un tiers (expire le 12/03/2027) : ne pas l'utiliser.

---

## 1. Le porteur du projet et la façon de travailler

- Le porteur du projet **n'est pas développeur**. Il a un profil Revenue Operations : il comprend les stacks d'outils, les process et les intégrations, mais pas le code.
- Explique chaque étape simplement, en français, avec une analogie métier si besoin (CRM, sandbox, pipeline…).
- Avance **une étape testable à la fois**. À la fin de chaque étape, donne : ce qui a été fait (5 lignes max) et comment le tester sur téléphone.
- Avant d'ajouter un service, un outil payant ou une dépendance importante : **demande d'abord**.
- **Pas de middleware** (n8n, Zapier, Make…) : uniquement des intégrations natives entre les outils, ou du code dans l'app.
- **Sécurité** : jamais de clé secrète (`service_role`, `sk_live`, `sk_test`, `whsec_`…) dans le code, dans Git ou dans le chat. Quand une clé secrète est nécessaire, indique au porteur dans quel champ « secrets » (Supabase, Cloudflare) la coller lui-même.
- Messages de commit en français, courts et explicites.

---

## 2. Le produit

Une **web app installable (PWA)**, en français, pensée d'abord pour le téléphone, qui aide à préparer l'examen théorique du permis bateau.

### Périmètre
| Version | Contenu |
| --- | --- |
| **V1** | Permis plaisance **option eaux intérieures (fluvial)** |
| V2 | Permis **option côtière** |
| V3 | **CRR** (Certificat restreint de radiotéléphoniste) — vérifier le format d'examen auprès de l'ANFR avant de coder |
| Plus tard | Publication sur Google Play / App Store via Capacitor |

### Fonctionnalités V1
1. **Examens blancs QCM** : conditions réelles, chronomètre, correction à la fin.
2. **Fiches de cours** par thème.
3. **Entraînement par thème** avec correction immédiate.
4. **Suivi de progression** : historique des examens, points faibles par thème.
5. **Comptes utilisateurs** (connexion par lien magique envoyé par email).
6. **Paiement** : inscription obligatoire, aucune offre gratuite. Trois packs en paiement unique (prix, durées et conditions de la garantie à définir) : **Essentiel** (1 examen), **Duo** (2 examens, mis en avant, moins cher que deux Essentiel), **Intégral** (3 examens, garantie « réussi ou prolongé »). Passage au pack supérieur en payant la différence. Objectif : panier moyen, pas d'abonnement.
   - Ouverture quand le fluvial, le côtier et le CRR sont complets. D'ici là, le site propose « Être prévenu de l'ouverture » (liste d'attente, guide : `supabase/LISTE-ATTENTE.md`).
   - Bateaux-écoles : apporteurs d'affaires, avec un code de réduction pour leurs élèves, sans commission.
7. **Page d'administration** réservée au porteur : ajouter/modifier/publier des questions et des fiches, importer un CSV.

### Règles d'examen (doivent être paramétrables par permis, pas codées en dur)
| Permis | Questions | Fautes max pour réussir |
| --- | --- | --- |
| Fluvial (eaux intérieures) | 40 | 5 |
| Côtier | 40 | 5 |
| CRR | 24 (6 Généralités, 8 Radiotéléphonie VHF, 10 VHF ASN), 22 s par question, sans retour en arrière | à confirmer auprès de l'ANFR : réglable dans l'admin (Réglages) |

### CRR (en cours de relecture)
- Contenu source : `contenu/crr/` (questions, arborescence, fiches). Imports SQL générés par `node scripts/generer-imports-crr.mjs` dans `supabase/crr/`. Guide : `supabase/CRR.md`.
- 4 modules (table `modules`) dont « Bonus (hors examen) », jamais utilisé pour l'examen. 20 thèmes.
- Tant que le CRR n'est pas « ouvert au public » (admin > Réglages), seul l'admin le voit, en aperçu (brouillons compris).

### Site vitrine (balisa.app)
- balisa.app = site vitrine en HTML pré-rendu (Astro, dossier `site/`), l'app est sur **balisa.app/app/** (dossier `src/`, build Vite dans `dist/app/`). Guide : `SITE.md`.
- Textes partagés (FAQ, permis, description) : `site/donnees.ts`. Les anciens liens `balisa.app/#/…`, les retours de lien magique et l'app installée sont redirigés vers /app/ par un script de `site/pages/index.astro`.
- Stratégie GEO : pages HTML complètes, schema.org, sitemap, robots.txt ouvert aux robots des IA, llms.txt, rss.xml. Rubrique Ressources : articles Markdown dans `contenu/ressources/` (format vérifié par `site/content.config.ts`, modèle `_modele.md`). `brouillon: true` = visible seulement dans les versions de test Cloudflare (variable `WORKERS_CI_BRANCH` ≠ main).

### Thèmes du fluvial (V1)
- Signalisation & panneaux
- Feux des bateaux
- Signaux sonores
- Règles de route
- Écluses & ouvrages
- Sécurité à bord

---

## 3. Stack technique (imposée)

| Outil | Rôle | Offre |
| --- | --- | --- |
| **React + Vite + TypeScript** | L'application (PWA) | — |
| **GitHub** | Stockage du code et historique des versions | Gratuit |
| **Supabase** (région Europe) | Base de données Postgres, authentification, stockage des images, Edge Functions | Free |
| **Cloudflare Pages** | Hébergement ; republication automatique à chaque modif sur GitHub ; nom de domaine | Free (+ domaine ~10–15 €/an) |
| **Stripe** | Paiement (Stripe Checkout, paiement unique) | Commission par transaction |

**Ne pas utiliser Vercel** : son offre gratuite interdit l'usage commercial.

### Paiement
- Stripe Checkout pour l'achat d'un pack.
- Synchronisation Stripe → Supabase via l'**intégration officielle « Stripe Sync Engine »** du tableau de bord Supabase (Integrations → Stripe Sync Engine → Install), plutôt qu'un webhook codé à la main, si elle couvre le besoin.
- L'accès payant d'un utilisateur à un permis est déduit des paiements réussis. Les thèmes payants sont verrouillés sans cet accès.
- Tester en mode test Stripe (carte 4242 4242 4242 4242) avant tout passage en réel.

---

## 4. Modèle de données (à affiner)

- `permis` : id, nom, nb_questions_examen, fautes_max, actif
- `themes` : id, permis_id, nom, ordre, gratuit (bool)
- `questions` : id, theme_id, enonce, image_url, reponse_a, reponse_b, reponse_c, reponse_d, bonne_reponse (A/B/C/D), explication, source, statut (brouillon / relu / publie)
- `fiches` : id, theme_id, titre, contenu, ordre
- `examens` : id, user_id, permis_id, date, score, fautes, reussi
- `reponses` : id, user_id, question_id, examen_id (nullable si entraînement), reponse_donnee, correcte, date
- `acces` : user_id, permis_id, source (stripe), date

**Sécurité par ligne (RLS) obligatoire** : un utilisateur ne voit que ses propres examens, réponses et accès. Seules les questions au statut `publie` sont visibles dans l'app. Seul le compte admin peut écrire dans `questions`, `fiches`, `themes`.

### Format CSV d'import des questions
```csv
permis,theme,enonce,image,reponse_a,reponse_b,reponse_c,reponse_d,bonne_reponse,explication,source,statut
fluvial,signaux-sonores,"Un bateau émet trois sons brefs. Que signifie ce signal ?",,Je viens sur tribord,Je viens sur bâbord,Je bats en arrière,Je suis incapable de manœuvrer,C,"Trois sons brefs : le bateau recule.","Règlement général de police, signaux sonores",brouillon
```

---

## 5. Design (issu de la maquette)

> Les fichiers de référence sont dans le dossier `design/` du projet : logo en SVG (`design/logo/`) et code source des 4 écrans de la maquette (`design/ecrans/`). Lis `design/LISEZMOI.md` et reproduis ces écrans fidèlement.

### Principes
- Mobile d'abord : largeur de référence 390 px.
- Fond clair, cartes blanches arrondies, un bleu marine profond et un rouge « cocarde » en accent.
- Zones cliquables d'au moins 44 px. Contraste de texte suffisant (≥ 4.5:1).
- Icônes au trait (style outline), **pas d'emoji**.
- Barre de navigation en bas avec 4 onglets : **Accueil · Cours · Examens · Progrès**.

### Couleurs (palette « marine & cocarde »)
| Usage | Couleur |
| --- | --- |
| Fond de page | `#F3F5F9` |
| Texte principal (encre marine) | `#0B1733` |
| Texte secondaire | `#4A5570` |
| Couleur principale : bleu marine (boutons, carte hero, onglet actif) | `#14295E` |
| Barres de progression | `#2B4C9B` |
| Fond bleu clair (pastilles, illustration) | `#E7ECF6` |
| Bordures | `#C9D5DD` / `#DCE4E9` |
| Fond des pistes de barres | `#E4EAEE` |
| Rouge cocarde (logo, seuil de réussite, points faibles, astuces) | `#C8102E` |
| Fond rouge clair (encadré astuce, mauvaise réponse) | `#FCEDEF` |
| Texte sur fond rouge clair | `#5A1420` / `#8E0B20` |
| Bonne réponse | `#1F8A4C` sur `#E8F6EE` |
| Mauvaise réponse | `#C8102E` sur `#FCEDEF` |
| Bouton désactivé | `#9AA3B8` |

Le rouge reste un accent ponctuel : ne pas reproduire le drapeau bleu-blanc-rouge ni l'identité visuelle de l'État (bloc Marianne), l'app n'est pas un service officiel.

### Logo
- **Logo « Horizon »** : un disque cerclé de marine (`#14295E`), un soleil rouge cocarde (`#C8102E`) qui se lève au-dessus d'une mer marine aux vagues arrondies. Formes rondes uniquement, aucun angle.
- **Nom** : « BALISA » en capitales, Public Sans 800, lettres espacées (environ 0,18 em), en marine. Signature : « PRÉPA NAVIGATION » en petites capitales espacées, gris `#4A5570`.
- **Versions** : sur fond clair (marine et rouge) ; sur fond marine (cercle et mer en blanc, soleil rouge).
- **Icône d'app et favicon : fond blanc**, logo marine et rouge, avec un filet gris clair `#DCE4E9` autour du carré pour qu'il reste visible sur fond clair.
- Le fichier source du logo est dans la maquette (planche « Logo ») : en extraire un SVG pour l'app, le manifest PWA et le favicon.
- Dans les textes (site, stores, référencement), garder l'expression « permis bateau » : c'est ce que les candidats recherchent.

### Typographie (Google Fonts, licence libre)
- Une seule famille : **Public Sans** (400 à 800). Sans empattements, sobre et institutionnelle : elle a été dessinée pour des services publics.
- Titres d'écran : Public Sans 700, 28 px. Corps : Public Sans 400–600, 14–15 px.
- Ne pas utiliser la police **Marianne** : elle est réservée à l'État.

### Formes
- Cartes : rayon 16–20 px. Boutons : rayon 14 px, hauteur 48–52 px. Pastilles de filtre : rayon 22 px.

---

## 6. Les 4 écrans de la maquette

### Accueil
- En haut : logo Horizon + « BALISA » en capitales espacées.
- Salutation + titre « Votre préparation ».
- Pastilles de choix du permis : **Fluvial** (actif, fond encre), **Côtier · bientôt**, **CRR · bientôt**.
- Carte principale (fond bleu marine `#14295E`, texte blanc) : « Option eaux intérieures », jauge de progression globale en %, rappel « QCM de 40 questions, 5 fautes maximum », bouton blanc **Lancer un examen blanc**.
- Section « Entraînement par thème » : une ligne par thème (pastille avec abréviation, nom, % de maîtrise, barre de progression) → ouvre la fiche du thème.
- Barre de navigation.

### Fiche de cours (exemple : Signaux sonores)
- Bouton retour + « Fluvial · Thème 3 sur 6 ».
- Titre + paragraphe d'introduction.
- Tableau des signaux : symbole (— • ••…) / signification / détail.
  - 1 son prolongé : Attention
  - 1 son bref : Je viens sur tribord
  - 2 sons brefs : Je viens sur bâbord
  - 3 sons brefs : Je bats en arrière
  - 4 sons brefs : Je suis incapable de manœuvrer
  - Série de sons très brefs : Danger d'abordage
- Encadré rouge clair « Astuce mémo » (fond `#FCEDEF`, icône rouge cocarde).
- Boutons : **S'entraîner sur ce thème · 10 questions** (principal) et **Marquer comme révisé** (secondaire).

### Examen blanc (écran question)
- En-tête : bouton quitter (×), « Question 12 / 40 », chronomètre.
- Barre d'avancement, thème de la question, compteur « Fautes : 1 / 5 ».
- Carte question : illustration (ici icône haut-parleur + « • • • ») et énoncé.
- 4 réponses A–D en gros boutons. Sélection = bordure et pastille couleur principale.
- Bouton **Valider** (grisé tant qu'aucune réponse) → affiche bonne réponse en vert, erreur en rouge cocarde, encadré d'explication → le bouton devient **Question suivante**. Bouton secondaire **Passer**.
- Note : en examen blanc réel, la correction peut être affichée seulement à la fin ; en entraînement, correction immédiate comme ci-dessus.

### Progression
- Titre « Votre progression ».
- 3 chiffres clés : examens blancs passés, examens réussis, questions vues.
- Graphique en barres des derniers examens (score sur 40), ligne pointillée du seuil de réussite (35/40), barres réussies en couleur principale, échouées en gris-bleu.
- « Points faibles à revoir » : les 3 thèmes avec le plus faible taux de bonnes réponses, barres rouge cocarde → lien vers la fiche.
- Bouton **Réviser mes erreurs** (entraînement sur les questions ratées).

---

## 7. Contenu : règles éditoriales

- **Ton institutionnel, au vouvoiement**, dans tous les textes adressés à l'utilisateur (site, articles, appli, emails). Pas de clin d'œil marin (« matelot », « larguer les amarres »…). Les boutons à la première personne (« Voir ma progression ») restent possibles.

- Toutes les questions, fiches et illustrations sont **originales**. Ne jamais copier des manuels, sites ou applis existants (contenus protégés).
- Chaque question indique sa **source réglementaire** et passe par le circuit brouillon → relu → publié.
- Aucune règle inventée : en cas de doute sur une règle, le signaler plutôt que d'écrire.
- Prévoir un bouton « Signaler une erreur » sur chaque question, visible dans l'admin.

---

## 8. Ordre de construction

1. Initialiser le projet + ce fichier de contexte (renommer ou copier en `CLAUDE.md` à la racine).
2. Reproduire les 4 écrans avec des données d'exemple, app installable.
3. Schéma Supabase + RLS (script SQL à coller dans Supabase, avec guide pas à pas).
4. Authentification par lien magique.
5. Moteur d'examen et d'entraînement + enregistrement des réponses.
6. Page d'administration + import CSV.
7. Mise en ligne Cloudflare + nom de domaine.
8. Paiement Stripe (mode test) + verrouillage des thèmes payants.
9. Mentions légales, CGV, politique de confidentialité (brouillons à faire relire).
10. Passage Stripe en réel et lancement.
