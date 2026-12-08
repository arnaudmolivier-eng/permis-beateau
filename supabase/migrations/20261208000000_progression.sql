-- =====================================================================
-- Balisa : calcul de la progression (étape 5)
-- =====================================================================
-- À coller tel quel dans Supabase > SQL Editor, puis cliquer sur « Run ».
-- Le script peut être relancé sans risque : il ne supprime aucune donnée.
--
-- Il ajoute deux « fonctions » que l'app appelle pour afficher les jauges
-- et l'écran Progrès. Elles s'exécutent avec les droits de l'utilisateur
-- connecté (security invoker) : la sécurité par ligne (RLS) s'applique,
-- chacun ne calcule donc que sa propre progression.
--
-- Définitions :
--   - question « maîtrisée » : la DERNIÈRE réponse donnée à cette question
--     est juste ;
--   - maîtrise d'un thème : questions maîtrisées / questions publiées ;
--   - taux de bonnes réponses : toutes les réponses données dans le thème.
-- Seules les questions publiées comptent.
-- =====================================================================

-- Accélère la recherche de la dernière réponse à chaque question
create index if not exists reponses_user_question_idx
  on public.reponses (user_id, question_id, date desc);

-- Progression de l'utilisateur connecté, thème par thème
create or replace function public.ma_progression(p_permis text)
returns table (
  theme_id             uuid,
  slug                 text,
  questions_publiees   integer,
  questions_vues       integer,
  questions_maitrisees integer,
  nb_reponses          integer,
  nb_bonnes            integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  with mes_reponses as (
    select r.question_id, r.correcte, r.date, q.theme_id
    from public.reponses r
    join public.questions q on q.id = r.question_id and q.statut = 'publie'
    where r.user_id = (select auth.uid())
  ),
  dernieres as (
    select distinct on (question_id) question_id, theme_id, correcte
    from mes_reponses
    order by question_id, date desc
  )
  select
    t.id,
    t.slug,
    (select count(*) from public.questions q
       where q.theme_id = t.id and q.statut = 'publie')::integer,
    (select count(*) from dernieres d where d.theme_id = t.id)::integer,
    (select count(*) from dernieres d where d.theme_id = t.id and d.correcte)::integer,
    (select count(*) from mes_reponses m where m.theme_id = t.id)::integer,
    (select count(*) from mes_reponses m where m.theme_id = t.id and m.correcte)::integer
  from public.themes t
  where t.permis_id = p_permis
  order by t.ordre;
$$;

-- Questions à revoir : celles dont la dernière réponse est fausse
-- (ou passée). p_theme (facultatif) limite à un thème, par son slug.
create or replace function public.mes_erreurs(p_permis text, p_theme text default null)
returns setof public.questions
language sql
stable
security invoker
set search_path = ''
as $$
  select q.*
  from (
    select distinct on (r.question_id) r.question_id, r.correcte
    from public.reponses r
    where r.user_id = (select auth.uid())
    order by r.question_id, r.date desc
  ) d
  join public.questions q on q.id = d.question_id and q.statut = 'publie'
  join public.themes t on t.id = q.theme_id and t.permis_id = p_permis
  where not d.correcte
    and (p_theme is null or t.slug = p_theme);
$$;

revoke all on function public.ma_progression(text) from public, anon;
revoke all on function public.mes_erreurs(text, text) from public, anon;
grant execute on function public.ma_progression(text) to authenticated;
grant execute on function public.mes_erreurs(text, text) to authenticated;
