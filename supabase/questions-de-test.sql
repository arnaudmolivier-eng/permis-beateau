-- =====================================================================
-- Balisa : QUESTIONS DE TEST (factices) pour essayer le moteur d'examen
-- =====================================================================
-- À coller dans Supabase > SQL Editor, puis « Run ».
--
-- Crée 8 questions factices par thème du fluvial (48 au total), au statut
-- « publie » pour qu'elles apparaissent tout de suite dans l'app.
-- Elles ne contiennent AUCUNE règle de navigation : l'énoncé et les
-- réponses disent simplement laquelle est la bonne. Elles servent à
-- vérifier que l'examen, l'entraînement et la progression fonctionnent.
--
-- Toutes portent la source 'TEST-BALISA' : on les supprime d'un coup avec
-- le script en bas de ce fichier, AVANT le lancement.
-- Relancer ce script ne crée pas de doublon.
-- =====================================================================

insert into public.questions
  (theme_id, enonce, reponse_a, reponse_b, reponse_c, reponse_d, bonne_reponse, explication, source, statut)
select
  t.id,
  format('[TEST] %s, question factice n°%s. Choisis la réponse %s.', t.nom, n, l.lettre),
  case when l.lettre = 'A' then 'Bonne réponse' else 'Réponse fausse' end,
  case when l.lettre = 'B' then 'Bonne réponse' else 'Réponse fausse' end,
  case when l.lettre = 'C' then 'Bonne réponse' else 'Réponse fausse' end,
  case when l.lettre = 'D' then 'Bonne réponse' else 'Réponse fausse' end,
  l.lettre,
  'Question factice servant à tester l''app. Elle sera supprimée avant le lancement.',
  'TEST-BALISA',
  'publie'
from public.themes t
cross join generate_series(1, 8) as n
cross join lateral (select (array['A','B','C','D'])[1 + (n + t.ordre) % 4] as lettre) l
where t.permis_id = 'fluvial'
  and not exists (
    select 1 from public.questions q
    where q.theme_id = t.id and q.source = 'TEST-BALISA'
      and q.enonce like format('[TEST] %s, question factice n°%s.%%', t.nom, n)
  );

-- Contrôle : doit afficher 48
select count(*) as questions_de_test from public.questions where source = 'TEST-BALISA';


-- =====================================================================
-- AVANT LE LANCEMENT : supprimer les questions de test
-- =====================================================================
-- Sélectionne les lignes ci-dessous (sans les deux tirets), puis « Run ».
-- Les réponses données à ces questions sont supprimées avec elles.
--
-- delete from public.questions where source = 'TEST-BALISA';
--
-- Facultatif : effacer aussi les examens blancs passés pendant les tests
-- (TOUS les examens de TOUS les comptes : à faire seulement avant le lancement).
--
-- delete from public.examens;
