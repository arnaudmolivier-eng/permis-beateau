-- =====================================================================
-- Balisa : ajout du permis CRR (certificat restreint de radiotéléphoniste)
-- =====================================================================
-- À coller tel quel dans Supabase > SQL Editor, puis cliquer sur « Run ».
-- Le script peut être relancé sans risque : il ne supprime aucune donnée
-- et ne crée pas de doublon. Il ne modifie ni le fluvial ni le côtier.
--
-- Contenu :
--   1. Nouvelle table « modules » : regroupe les thèmes d'un permis
--      (le CRR a 3 modules d'examen + 1 module Bonus hors examen)
--   2. Nouvelles colonnes :
--        themes.module_id              (vide pour le fluvial)
--        permis.secondes_par_question  (22 pour le CRR, vide = chrono libre)
--        fiches.cle_import             (rend l'import des fiches idempotent)
--   3. Sécurité par ligne (RLS) de la table modules
--   4. Données : règles d'examen du CRR, 4 modules, 20 thèmes
--
-- Le seuil de réussite du CRR (colonne fautes_max) reste vide : il se règle
-- dans l'app, page Administration > Réglages, dès que l'ANFR l'a confirmé.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Table des modules
-- ---------------------------------------------------------------------

create table if not exists public.modules (
  id               uuid primary key default gen_random_uuid(),
  permis_id        text not null references public.permis(id) on delete cascade,
  slug             text not null,                   -- ex. 'crr-vhf'
  nom              text not null,                   -- ex. 'Radiotéléphonie VHF'
  ordre            integer not null default 0,
  questions_examen integer not null default 0 check (questions_examen >= 0), -- questions tirées à l'examen blanc
  hors_examen      boolean not null default false,  -- vrai = jamais utilisé pour l'examen (Bonus)
  cree_le          timestamptz not null default now(),
  unique (permis_id, slug)
);

create index if not exists modules_permis_idx on public.modules (permis_id);


-- ---------------------------------------------------------------------
-- 2. Nouvelles colonnes
-- ---------------------------------------------------------------------

alter table public.themes add column if not exists module_id uuid references public.modules(id) on delete set null;
create index if not exists themes_module_idx on public.themes (module_id);

alter table public.permis add column if not exists secondes_par_question integer;
alter table public.permis drop constraint if exists permis_secondes_par_question_check;
alter table public.permis add constraint permis_secondes_par_question_check
  check (secondes_par_question is null or secondes_par_question > 0);

-- Une fiche importée porte une « clé » unique (ex. crr/crr-mayday) :
-- relancer l'import met la fiche à jour au lieu d'en créer une deuxième.
-- Les fiches écrites à la main dans l'admin n'en ont pas (vide).
alter table public.fiches add column if not exists cle_import text;
create unique index if not exists fiches_cle_import_idx on public.fiches (cle_import);


-- ---------------------------------------------------------------------
-- 3. Sécurité par ligne (RLS) : comme les thèmes
-- ---------------------------------------------------------------------

alter table public.modules enable row level security;

grant select on public.modules to anon, authenticated;
grant insert, update, delete on public.modules to authenticated;

drop policy if exists "modules lisibles par tous" on public.modules;
create policy "modules lisibles par tous" on public.modules
  for select to anon, authenticated using (true);

drop policy if exists "modules gérés par l'admin" on public.modules;
create policy "modules gérés par l'admin" on public.modules
  for all to authenticated using (public.est_admin()) with check (public.est_admin());


-- ---------------------------------------------------------------------
-- 4. Données du CRR
--    (source : arborescence_cours_crr.json du pack contenu/crr)
-- ---------------------------------------------------------------------

-- Règles d'examen : 24 questions, 22 secondes par question.
-- Le seuil (fautes_max) et la case « actif » ne sont pas touchés :
-- ils se règlent dans l'admin.
insert into public.permis (id, nom, libelle_option, description, nb_questions_examen, fautes_max, ordre, actif, secondes_par_question)
values ('crr', 'CRR', 'CRR', 'Certificat restreint de radiotéléphoniste', 24, null, 3, false, 22)
on conflict (id) do update
  set nb_questions_examen   = 24,
      secondes_par_question = 22;

-- Les 4 modules (le Bonus n'est jamais utilisé pour l'examen)
insert into public.modules (permis_id, slug, nom, ordre, questions_examen, hors_examen) values
  ('crr', 'crr-generalites', 'Généralités du service mobile maritime',   1,  6, false),
  ('crr', 'crr-vhf',         'Radiotéléphonie VHF',                      2,  8, false),
  ('crr', 'crr-asn-smdsm',   'Utilisation pratique de la VHF ASN (SMDSM)', 3, 10, false),
  ('crr', 'crr-bonus',       'Bonus (hors examen)',                      4,  0, true)
on conflict (permis_id, slug) do update
  set nom              = excluded.nom,
      ordre            = excluded.ordre,
      questions_examen = excluded.questions_examen,
      hors_examen      = excluded.hors_examen;

-- Les 20 thèmes (un par fiche de cours). La case « gratuit » n'est pas
-- modifiée si le thème existe déjà.
insert into public.themes (permis_id, slug, nom, abreviation, ordre, gratuit, module_id)
select 'crr', v.slug, v.nom, v.abreviation, v.ordre, false, m.id
from (values
  ('crr-generalites', 'crr-reglementation',           'Cadre réglementaire',              'Rg',  1),
  ('crr-generalites', 'crr-licence-equipements',      'Licence, MMSI et équipements',     'Li',  2),
  ('crr-generalites', 'crr-service-mobile',           'Service mobile maritime et CROSS', 'Sm',  3),
  ('crr-generalites', 'crr-frequences-energie',       'Ondes, voies VHF et batteries',    'On',  4),
  ('crr-generalites', 'crr-smdsm-sar',                'SMDSM, zones et sauvetage',        'Sd',  5),
  ('crr-generalites', 'crr-alphabet',                 'Alphabet phonétique',              'Al',  6),
  ('crr-vhf',         'crr-vhf-commandes',            'Commandes de la VHF',              'Co',  7),
  ('crr-vhf',         'crr-vhf-portative-antenne',    'VHF portative et antenne',         'Po',  8),
  ('crr-vhf',         'crr-priorites',                'Choisir le bon message',           'Pr',  9),
  ('crr-vhf',         'crr-mayday',                   'Détresse en phonie : MAYDAY',      'Ma', 10),
  ('crr-vhf',         'crr-panpan-securite',          'Urgence et sécurité',              'Ur', 11),
  ('crr-vhf',         'crr-routine-meteo',            'Routine, météo et correspondance', 'Ro', 12),
  ('crr-asn-smdsm',   'crr-asn-mmsi',                 'ASN, voie 70 et MMSI',             'As', 13),
  ('crr-asn-smdsm',   'crr-asn-equipements',          'VHF ASN fixes et portatives',      'Éq', 14),
  ('crr-asn-smdsm',   'crr-asn-detresse',             'Alerte de détresse en ASN',        'Dé', 15),
  ('crr-asn-smdsm',   'crr-asn-urgence-routine',      'Urgence, sécurité et routine ASN', 'Ru', 16),
  ('crr-asn-smdsm',   'crr-protection-fausse-alerte', 'Essais et fausses alertes',        'Fa', 17),
  ('crr-asn-smdsm',   'crr-navtex',                   'NAVTEX',                           'Nx', 18),
  ('crr-asn-smdsm',   'crr-balises-ais-sart',         'Balises, AIS et SART',             'Ba', 19),
  ('crr-bonus',       'crr-fluvial-bonus',            'La VHF en fluvial',                'Fl', 20)
) as v(module, slug, nom, abreviation, ordre)
join public.modules m on m.permis_id = 'crr' and m.slug = v.module
on conflict (permis_id, slug) do update
  set nom         = excluded.nom,
      abreviation = excluded.abreviation,
      ordre       = excluded.ordre,
      module_id   = excluded.module_id;


-- ---------------------------------------------------------------------
-- Contrôle : attendu 4 modules, 20 thèmes, 24 questions, 22 secondes
-- ---------------------------------------------------------------------
select
  (select count(*) from public.modules where permis_id = 'crr') as modules_crr,
  (select count(*) from public.themes  where permis_id = 'crr') as themes_crr,
  (select nb_questions_examen   from public.permis where id = 'crr') as questions_examen,
  (select secondes_par_question from public.permis where id = 'crr') as secondes_par_question;
