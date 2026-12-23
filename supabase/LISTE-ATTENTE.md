# Liste d'attente : guide pas à pas

Le formulaire « Être prévenu de l'ouverture » (balisa.app/offres/) enregistre les adresses dans
la table `liste_attente` de Supabase. Analogie : un formulaire web qui crée des leads dans le CRM.

## 1. Avant la mise en ligne

1. **Créer la table** : copie [`migrations/20261223000000_liste_attente.sql`](migrations/20261223000000_liste_attente.sql),
   puis Supabase > **SQL Editor** > **New query** > colle > **Run**.
   Résultat attendu : **Success. No rows returned**.
2. **Renseigner l'éditeur** : dans `site/donnees.ts`, remplis `EDITEUR` (nom et adresse de la
   société, email de contact). La loi impose d'indiquer qui collecte les adresses et comment
   s'en faire retirer. Tant que ces champs sont vides, balisa.app n'affiche pas le formulaire ;
   seules les versions de test Cloudflare le montrent.

## 2. Tester

Sur la version de test, inscris-toi avec ton adresse, puis ouvre Supabase > **Table Editor** >
`liste_attente`. Les versions de test écrivent dans la même base que le site : supprime ta ligne ensuite.

## 3. Au quotidien

- **Voir ou exporter les inscrits** : Table Editor > `liste_attente` > **Export** > CSV.
- **Colonne `pack`** : l'offre envisagée (vide = la personne ne sait pas encore).
- **Demande de désinscription** : supprime la ligne de la personne dans Table Editor.
- **Fin de conservation** : la page Confidentialité annonce une suppression après l'annonce de
  l'ouverture, et au plus tard 12 mois après l'inscription. Pour supprimer les plus anciennes :

```sql
delete from public.liste_attente where cree_le < now() - interval '12 months';
```

L'envoi de l'email d'ouverture n'est pas encore en place : il demandera un service d'envoi d'emails.
