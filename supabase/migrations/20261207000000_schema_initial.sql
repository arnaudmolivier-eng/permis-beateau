-- =====================================================================
-- Balisa : création de la base de données (étape 3)
-- =====================================================================
-- À coller tel quel dans Supabase > SQL Editor, puis cliquer sur « Run ».
-- Le script peut être relancé sans risque : il ne supprime aucune donnée
-- et ne crée pas de doublon.
--
-- Contenu :
--   1. Tables du catalogue : permis, themes, fiches, questions
--   2. Tables propres à chaque utilisateur : examens, reponses,
--      themes_revises, acces, signalements
--   3. Liste des administrateurs + fonction est_admin()
--   4. Sécurité par ligne (RLS) : qui peut lire / écrire quoi
--   5. Données de départ : 3 permis et les 6 thèmes du fluvial
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Catalogue (contenu de l'app, géré par l'administrateur)
-- ---------------------------------------------------------------------

-- Les permis préparés dans l'app et leurs règles d'examen
create table if not exists public.permis (
  id                  text primary key,            -- ex. 'fluvial'
  nom                 text not null,               -- ex. 'Fluvial'
  libelle_option      text not null,               -- ex. 'Option fluviale'
  description         text,
  nb_questions_examen integer check (nb_questions_examen > 0), -- vide = à confirmer
  fautes_max          integer check (fautes_max >= 0),         -- vide = à confirmer
  ordre               integer not null default 0,
  actif               boolean not null default false,
  cree_le             timestamptz not null default now()
);

-- Les thèmes d'un permis (Signalisation, Feux…)
create table if not exists public.themes (
  id          uuid primary key default gen_random_uuid(),
  permis_id   text not null references public.permis(id) on delete cascade,
  slug        text not null,                       -- ex. 'signaux-sonores' (utilisé dans l'import CSV)
  nom         text not null,
  abreviation text not null,                       -- pastille affichée dans l'app, ex. 'So'
  ordre       integer not null default 0,
  gratuit     boolean not null default false,      -- accessible sans le Pass
  cree_le     timestamptz not null default now(),
  unique (permis_id, slug)
);

-- Les fiches de cours d'un thème (rédigées par l'administrateur)
create table if not exists public.fiches (
  id          uuid primary key default gen_random_uuid(),
  theme_id    uuid not null references public.themes(id) on delete cascade,
  titre       text not null,
  contenu     text not null default '',            -- texte de la fiche (mise en forme Markdown)
  astuce      text,                                -- encadré « Astuce mémo », facultatif
  ordre       integer not null default 0,
  statut      text not null default 'brouillon'
              check (statut in ('brouillon', 'relu', 'publie')),
  cree_le     timestamptz not null default now(),
  modifie_le  timestamptz not null default now()
);

-- Les questions de QCM
create table if not exists public.questions (
  id            uuid primary key default gen_random_uuid(),
  theme_id      uuid not null references public.themes(id) on delete cascade,
  enonce        text not null,
  image_url     text,
  reponse_a     text not null,
  reponse_b     text not null,
  reponse_c     text,
  reponse_d     text,
  bonne_reponse text not null check (bonne_reponse in ('A', 'B', 'C', 'D')),
  explication   text,
  source        text,                              -- source réglementaire
  statut        text not null default 'brouillon'
                check (statut in ('brouillon', 'relu', 'publie')),
  cree_le       timestamptz not null default now(),
  modifie_le    timestamptz not null default now()
);

create index if not exists questions_theme_statut_idx on public.questions (theme_id, statut);
create index if not exists fiches_theme_idx on public.fiches (theme_id);
create index if not exists themes_permis_idx on public.themes (permis_id);


-- ---------------------------------------------------------------------
-- 2. Données propres à chaque utilisateur
--    (auth.users est la table des comptes gérée par Supabase)
-- ---------------------------------------------------------------------

-- Les examens blancs passés
create table if not exists public.examens (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  permis_id text not null references public.permis(id),
  date      timestamptz not null default now(),
  score     integer not null check (score >= 0),   -- bonnes réponses
  fautes    integer not null check (fautes >= 0),
  reussi    boolean not null
);

-- Chaque réponse donnée (en examen ou en entraînement)
create table if not exists public.reponses (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id    uuid not null references public.questions(id) on delete cascade,
  examen_id      uuid references public.examens(id) on delete cascade, -- vide = entraînement
  reponse_donnee text check (reponse_donnee in ('A', 'B', 'C', 'D')),  -- vide = question passée
  correcte       boolean not null,
  date           timestamptz not null default now()
);

-- Les thèmes « marqués comme révisés » par chaque utilisateur
create table if not exists public.themes_revises (
  user_id  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  theme_id uuid not null references public.themes(id) on delete cascade,
  date     timestamptz not null default now(),
  primary key (user_id, theme_id)
);

-- Les accès payants (Pass) : rempli à partir des paiements Stripe (étape 8)
create table if not exists public.acces (
  user_id   uuid not null references auth.users(id) on delete cascade,
  permis_id text not null references public.permis(id),
  source    text not null default 'stripe',
  date      timestamptz not null default now(),
  primary key (user_id, permis_id)
);

-- Les erreurs signalées par les utilisateurs sur une question
create table if not exists public.signalements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid default auth.uid() references auth.users(id) on delete set null,
  question_id uuid not null references public.questions(id) on delete cascade,
  message     text not null check (char_length(message) between 1 and 2000),
  traite      boolean not null default false,
  date        timestamptz not null default now()
);

create index if not exists examens_user_idx on public.examens (user_id, date desc);
create index if not exists reponses_user_idx on public.reponses (user_id, date desc);
create index if not exists reponses_examen_idx on public.reponses (examen_id);
create index if not exists signalements_question_idx on public.signalements (question_id);


-- ---------------------------------------------------------------------
-- 3. Administrateurs
-- ---------------------------------------------------------------------

-- Liste des comptes administrateurs (le porteur du projet).
-- Personne ne peut la lire ni la modifier depuis l'app : on la remplit
-- uniquement depuis le SQL Editor de Supabase.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  ajoute_le timestamptz not null default now()
);

-- Renvoie vrai si l'utilisateur connecté est administrateur
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.est_admin() from public;
grant execute on function public.est_admin() to anon, authenticated;

-- Met à jour la date « modifie_le » à chaque modification
create or replace function public.maj_modifie_le()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.modifie_le = now();
  return new;
end;
$$;

drop trigger if exists questions_modifie_le on public.questions;
create trigger questions_modifie_le before update on public.questions
  for each row execute function public.maj_modifie_le();

drop trigger if exists fiches_modifie_le on public.fiches;
create trigger fiches_modifie_le before update on public.fiches
  for each row execute function public.maj_modifie_le();


-- ---------------------------------------------------------------------
-- 4. Sécurité par ligne (RLS)
--    anon = visiteur non connecté, authenticated = utilisateur connecté
-- ---------------------------------------------------------------------

alter table public.permis         enable row level security;
alter table public.themes         enable row level security;
alter table public.fiches         enable row level security;
alter table public.questions      enable row level security;
alter table public.examens        enable row level security;
alter table public.reponses       enable row level security;
alter table public.themes_revises enable row level security;
alter table public.acces          enable row level security;
alter table public.signalements   enable row level security;
alter table public.admins         enable row level security;  -- aucune règle : invisible depuis l'app

-- Droits de base (la RLS filtre ensuite ligne par ligne)
grant usage on schema public to anon, authenticated;
grant select on public.permis, public.themes, public.fiches, public.questions to anon, authenticated;
grant insert, update, delete on public.permis, public.themes, public.fiches, public.questions to authenticated;
grant select, insert, update, delete on public.examens, public.reponses, public.themes_revises to authenticated;
grant select on public.acces to authenticated;
grant select, insert, update, delete on public.signalements to authenticated;
revoke all on public.admins from anon, authenticated;

-- Permis et thèmes : lisibles par tous, modifiables par l'admin seulement
drop policy if exists "permis lisibles par tous" on public.permis;
create policy "permis lisibles par tous" on public.permis
  for select to anon, authenticated using (true);

drop policy if exists "permis gérés par l'admin" on public.permis;
create policy "permis gérés par l'admin" on public.permis
  for all to authenticated using (public.est_admin()) with check (public.est_admin());

drop policy if exists "thèmes lisibles par tous" on public.themes;
create policy "thèmes lisibles par tous" on public.themes
  for select to anon, authenticated using (true);

drop policy if exists "thèmes gérés par l'admin" on public.themes;
create policy "thèmes gérés par l'admin" on public.themes
  for all to authenticated using (public.est_admin()) with check (public.est_admin());

-- Fiches et questions : seules celles au statut « publie » sont visibles
-- dans l'app ; l'admin voit et modifie tout
drop policy if exists "fiches publiées lisibles" on public.fiches;
create policy "fiches publiées lisibles" on public.fiches
  for select to anon, authenticated using (statut = 'publie' or public.est_admin());

drop policy if exists "fiches gérées par l'admin" on public.fiches;
create policy "fiches gérées par l'admin" on public.fiches
  for all to authenticated using (public.est_admin()) with check (public.est_admin());

drop policy if exists "questions publiées lisibles" on public.questions;
create policy "questions publiées lisibles" on public.questions
  for select to anon, authenticated using (statut = 'publie' or public.est_admin());

drop policy if exists "questions gérées par l'admin" on public.questions;
create policy "questions gérées par l'admin" on public.questions
  for all to authenticated using (public.est_admin()) with check (public.est_admin());

-- Examens : chacun ne voit et n'enregistre que les siens
drop policy if exists "mes examens" on public.examens;
create policy "mes examens" on public.examens
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Réponses : chacun les siennes, rattachées à un de ses propres examens
drop policy if exists "mes réponses" on public.reponses;
create policy "mes réponses" on public.reponses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      examen_id is null
      or exists (select 1 from public.examens e
                 where e.id = examen_id and e.user_id = (select auth.uid()))
    )
  );

-- Thèmes révisés : chacun les siens
drop policy if exists "mes thèmes révisés" on public.themes_revises;
create policy "mes thèmes révisés" on public.themes_revises
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Accès payants : chacun voit les siens ; personne ne peut s'en donner
-- depuis l'app (ils seront créés à partir des paiements Stripe)
drop policy if exists "mes accès" on public.acces;
create policy "mes accès" on public.acces
  for select to authenticated using (user_id = (select auth.uid()) or public.est_admin());

-- Signalements : un utilisateur connecté peut signaler et revoir les
-- siens ; l'admin voit et traite tous les signalements
drop policy if exists "signaler une erreur" on public.signalements;
create policy "signaler une erreur" on public.signalements
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "mes signalements" on public.signalements;
create policy "mes signalements" on public.signalements
  for select to authenticated using (user_id = (select auth.uid()) or public.est_admin());

drop policy if exists "signalements traités par l'admin" on public.signalements;
create policy "signalements traités par l'admin" on public.signalements
  for update to authenticated using (public.est_admin()) with check (public.est_admin());

drop policy if exists "signalements supprimés par l'admin" on public.signalements;
create policy "signalements supprimés par l'admin" on public.signalements
  for delete to authenticated using (public.est_admin());


-- ---------------------------------------------------------------------
-- 5. Données de départ
-- ---------------------------------------------------------------------

insert into public.permis (id, nom, libelle_option, description, nb_questions_examen, fautes_max, ordre, actif) values
  ('fluvial', 'Fluvial', 'Option fluviale', 'Rivières, canaux et lacs : eaux intérieures', 40, 5, 1, true),
  ('cotier',  'Côtier',  'Option côtière',  'En mer, jusqu’à 6 milles d’un abri',          40, 5, 2, false),
  ('crr',     'CRR',     'CRR',             'Certificat restreint de radiotéléphoniste',  null, null, 3, false)  -- format d'examen à confirmer auprès de l'ANFR
on conflict (id) do nothing;

-- Thèmes gratuits par défaut : Signalisation & panneaux et Signaux sonores
-- (modifiable à tout moment dans la colonne « gratuit »)
insert into public.themes (permis_id, slug, nom, abreviation, ordre, gratuit) values
  ('fluvial', 'signalisation',   'Signalisation & panneaux', 'Si', 1, true),
  ('fluvial', 'feux',            'Feux des bateaux',         'Fe', 2, false),
  ('fluvial', 'signaux-sonores', 'Signaux sonores',          'So', 3, true),
  ('fluvial', 'regles-de-route', 'Règles de route',          'Rr', 4, false),
  ('fluvial', 'ecluses',         'Écluses & ouvrages',       'Éc', 5, false),
  ('fluvial', 'securite',        'Sécurité à bord',          'Sé', 6, false)
on conflict (permis_id, slug) do nothing;
